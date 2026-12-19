import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CheckCircle, Loader2, LogOut, Plus, RotateCcw, Trash2, Upload } from 'lucide-react';
import OrderInbox from '../components/OrderInbox';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { useProducts } from '../context/ProductContext';
import { getProductFlavorOptions } from '../data/products';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const formatPrice = (price: number) =>
  `${new Intl.NumberFormat('en-RW').format(Math.round(price))} RWF`;

const PRODUCTS_PER_PAGE = 10;

const getManagedProductImagePath = (imageUrl: string) => {
  const projectOrigin = new URL(import.meta.env.VITE_SUPABASE_URL).origin;
  const storageUrlPrefix = `${projectOrigin}/storage/v1/object/public/product-assets/`;
  if (!imageUrl.startsWith(storageUrlPrefix)) return null;
  return imageUrl.slice(storageUrlPrefix.length).split(/[?#]/, 1)[0] || null;
};

interface PlatformProfile {
  id: string;
  full_name: string;
  email: string;
  role: 'customer' | 'admin';
  phone_number: string | null;
  email_notifications: boolean;
  location: string | null;
  created_at: string;
}

export default function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { orders, loading: ordersLoading, error: ordersError, approveOrder, deleteApprovedOrder } = useOrders();
  const { products, loading: productsLoading, error: productsError, updateProduct } = useProducts();
  const [actionError, setActionError] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [actionWarning, setActionWarning] = useState('');
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(null);
  const [platformUsers, setPlatformUsers] = useState<PlatformProfile[]>([]);
  const [platformUsersLoading, setPlatformUsersLoading] = useState(true);
  const [platformUsersError, setPlatformUsersError] = useState('');
  const [savingCustomerId, setSavingCustomerId] = useState<string | null>(null);
  const [newVariantDrafts, setNewVariantDrafts] = useState<Record<string, { weight: string; price: string }>>({});
  const [productPage, setProductPage] = useState(1);

  useEffect(() => {
    const client = supabase;
    if (!client || user?.role !== 'admin') {
      setPlatformUsers([]);
      setPlatformUsersLoading(false);
      return;
    }

    let active = true;
    const loadPlatformUsers = async () => {
      const { data, error } = await client
        .from('profiles')
        .select('id, full_name, email, role, phone_number, email_notifications, location, created_at')
        .order('created_at', { ascending: false });
      if (error) throw new Error(`Could not load platform users: ${error.message}`);
      if (active) {
        setPlatformUsers(data as PlatformProfile[]);
        setPlatformUsersError('');
      }
    };

    setPlatformUsersLoading(true);
    void loadPlatformUsers()
      .catch((error: unknown) => {
        if (active) setPlatformUsersError(error instanceof Error ? error.message : 'Could not load platform users.');
      })
      .finally(() => {
        if (active) setPlatformUsersLoading(false);
      });

    const channel = client
      .channel(`admin-platform-profiles-${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'profiles' }, () => {
        void loadPlatformUsers().catch((error: unknown) => {
          if (active) setPlatformUsersError(error instanceof Error ? error.message : 'Could not refresh platform users.');
        });
      })
      .subscribe((status) => {
        if (active && (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')) {
          setPlatformUsersError(`Live user updates are unavailable (${status}).`);
        }
      });

    return () => {
      active = false;
      void client.removeChannel(channel);
    };
  }, [user?.id, user?.role]);

  if (!user) return <Navigate to="/account" replace />;
  if (user.role !== 'admin') return <Navigate to="/account" replace />;

  const handleLogout = async () => {
    setActionError('');
    setActionNotice('');
    const result = await logout();
    if (!result.success) {
      setActionError(result.message || 'Unable to sign out.');
      return;
    }
    navigate('/account', { replace: true });
  };

  const saveCustomer = async (event: React.FormEvent<HTMLFormElement>, profile: PlatformProfile) => {
    event.preventDefault();
    if (!supabase) {
      setActionError('Customer management is unavailable until Supabase is configured.');
      return;
    }

    const formData = new FormData(event.currentTarget);
    const customer = {
      full_name: String(formData.get('full_name') || '').trim(),
      phone_number: String(formData.get('phone_number') || '').trim(),
      email_notifications: formData.get('email_notifications') === 'on',
      location: String(formData.get('location') || '').trim(),
    };
    if (!customer.full_name) {
      setActionError('Customer name is required.');
      setActionNotice('');
      return;
    }

    setSavingCustomerId(profile.id);
    setActionError('');
    setActionNotice('');
    try {
      const { data, error } = await supabase.rpc('admin_update_customer_profile', {
        p_user_id: profile.id,
        p_full_name: customer.full_name,
        p_phone_number: customer.phone_number || null,
        p_email_notifications: customer.email_notifications,
        p_location: customer.location || null,
      });
      if (error) throw new Error(`Could not save customer changes: ${error.message}`);
      if (!data?.length) throw new Error('The server did not return the saved customer profile.');

      setPlatformUsers((current) => current.map((item) =>
        item.id === profile.id ? { ...item, ...customer } : item
      ));
      setActionNotice('Customer changes saved.');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to save customer changes.');
    } finally {
      setSavingCustomerId(null);
    }
  };

  const handleApprove = async (orderId: string) => {
    setActionError('');
    setActionNotice('');
    setActionWarning('');
    try {
      const emailNotice = await approveOrder(orderId);
      setActionNotice('Order confirmed in the app. The customer inbox has been updated.');
      if (emailNotice) setActionWarning(emailNotice);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to approve order.');
    }
  };

  const handleDelete = async (orderId: string) => {
    if (!window.confirm('Permanently delete this approved order and its items?')) return;
    setActionError('');
    setActionNotice('');
    setActionWarning('');
    try {
      await deleteApprovedOrder(orderId);
      setActionNotice('Approved order deleted.');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to delete order.');
    }
  };

  const saveProduct = async (
    productId: string,
    update: Parameters<typeof updateProduct>[1]
  ): Promise<boolean> => {
    setActionError('');
    setActionNotice('');
    setActionWarning('');
    try {
      await updateProduct(productId, update);
      setActionNotice('Product update saved globally.');
      return true;
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to save product update.');
      return false;
    }
  };

  const addProductVariant = async (productId: string, variants: { weight: string; price: number }[]) => {
    const draft = newVariantDrafts[productId] || { weight: '', price: '' };
    const weight = draft.weight.trim();
    const price = Number(draft.price);
    if (!weight || !Number.isSafeInteger(price) || price < 0) {
      setActionError('Enter a package choice and a valid non-negative price.');
      setActionNotice('');
      return;
    }
    if (variants.some((variant) => variant.weight.toLowerCase() === weight.toLowerCase())) {
      setActionError('That package choice already exists.');
      setActionNotice('');
      return;
    }

    if (await saveProduct(productId, { sizeVariants: [...variants, { weight, price }] })) {
      setNewVariantDrafts((current) => ({ ...current, [productId]: { weight: '', price: '' } }));
    }
  };

  const uploadProductImage = async (productId: string, file: File) => {
    const product = products.find((item) => item.id === productId);
    if (!product) {
      setActionError('That product could not be found.');
      return;
    }
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      setActionError('Choose a JPG, PNG, WebP, or GIF image.');
      setActionNotice('');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setActionError('Product images must be 5 MB or smaller.');
      setActionNotice('');
      return;
    }
    if (!supabase) {
      setActionError('Shared product storage is unavailable until Supabase is configured.');
      setActionNotice('');
      return;
    }

    setUploadingProductId(productId);
    setActionError('');
    setActionNotice('');
    setActionWarning('');
    let uploadedPath = '';
    let imageSaved = false;
    try {
      const safeProductId = productId.replace(/[^a-zA-Z0-9_-]/g, '-');
      const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-') || 'product-image';
      const path = `products/${safeProductId}/${crypto.randomUUID()}-${safeFileName}`;
      const { data, error } = await supabase.storage
        .from('product-assets')
        .upload(path, file, { cacheControl: '3600', contentType: file.type, upsert: false });
      if (error) throw new Error(`Could not upload product image: ${error.message}`);
      uploadedPath = data.path;

      const { data: publicUrlData } = supabase.storage.from('product-assets').getPublicUrl(uploadedPath);
      await updateProduct(product.id, {
        price: product.price,
        inStock: product.inStock,
        stockQuantity: product.stockQuantity,
        availableOnRequest: product.availableOnRequest,
        sizeVariants: product.sizeVariants,
        image: publicUrlData.publicUrl,
      });
      imageSaved = true;
      setActionNotice('Product image uploaded and shared globally.');

      const previousPath = getManagedProductImagePath(product.image);
      if (previousPath && previousPath !== uploadedPath) {
        const { error: removeError } = await supabase.storage.from('product-assets').remove([previousPath]);
        if (removeError) {
          setActionError(`The new image is live, but the previous file could not be removed: ${removeError.message}`);
        }
      }
    } catch (error) {
      let cleanupMessage = '';
      if (uploadedPath && !imageSaved) {
        const { error: cleanupError } = await supabase.storage.from('product-assets').remove([uploadedPath]);
        if (cleanupError) cleanupMessage = ` The uploaded file also could not be cleaned up: ${cleanupError.message}`;
      }
      setActionError(`${error instanceof Error ? error.message : 'Unable to upload product image.'}${cleanupMessage}`);
    } finally {
      setUploadingProductId(null);
    }
  };

  const productPageCount = Math.max(1, Math.ceil(products.length / PRODUCTS_PER_PAGE));
  const activeProductPage = Math.min(productPage, productPageCount);
  const firstProductIndex = (activeProductPage - 1) * PRODUCTS_PER_PAGE;
  const visibleProducts = products.slice(firstProductIndex, firstProductIndex + PRODUCTS_PER_PAGE);

  return (
    <div className="min-h-screen bg-zinc-950 pt-28 pb-16">
      <div className="max-w-7xl px-4 mx-auto sm:px-6 lg:px-8">
        <p className="section-subtitle">Administration</p>
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <h1 className="heading-display text-4xl text-white">Store Management</h1>
          <button onClick={() => void handleLogout()} className="btn-outline">
            <LogOut size={16} /> Sign out
          </button>
        </div>

        {!user.profileSettingsAvailable && (
          <div role="alert" className="card border-amber-500/50 p-5 mb-8 text-sm text-amber-200">
            Apply <code>20261217020000_profile_settings_and_admin_directory.sql</code> in the Supabase SQL Editor
            to enable phone settings, email subscriptions, and the complete user directory.
          </div>
        )}
        {!user.locationAvailable && (
          <div role="alert" className="card border-amber-500/50 p-5 mb-8 text-sm text-amber-200">
            Apply <code>20261217030000_profile_location.sql</code> to manage customer delivery locations.
          </div>
        )}
        {!isSupabaseConfigured && (
          <div role="alert" className="card border-orange-500/60 p-5 mb-8 text-sm text-zinc-300">
            <p className="font-bold text-white">Shared admin access is not configured.</p>
            <p className="mt-2">
              Set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>, then run the
              database migration and create/promote an admin account as described in <code>supabase/README.md</code>.
            </p>
          </div>
        )}
        {actionError && <p role="alert" className="mb-4 text-sm text-red-400">{actionError}</p>}
        {actionNotice && <p role="status" className="mb-4 text-sm text-green-400">{actionNotice}</p>}
        {actionWarning && <p role="status" className="mb-4 text-sm text-amber-300">{actionWarning}</p>}
        {(ordersError || productsError || platformUsersError) && (
          <div role="alert" className="card border-red-500/50 p-4 mb-8 text-sm text-red-300">
            {[ordersError, productsError, platformUsersError].filter(Boolean).join(' ')}
          </div>
        )}

        <OrderInbox />

        <section className="mb-12">
          <h2 className="text-xl font-bold text-white mb-4">Customers</h2>
          {platformUsersLoading ? (
            <div className="card p-8 text-center text-zinc-400">Loading platform users…</div>
          ) : platformUsers.filter((profile) => profile.role === 'customer').length === 0 ? (
            <div className="card p-8 text-center text-zinc-400">No customers found.</div>
          ) : (
            <div className="space-y-3">
              {platformUsers.filter((profile) => profile.role === 'customer').map((profile) => {
                const profileOrders = orders.filter((order) => order.userId === profile.id);
                return (
                  <details key={profile.id} className="card p-5">
                    <summary className="flex flex-wrap items-center justify-between gap-4 cursor-pointer">
                      <div>
                        <p className="font-semibold text-white">{profile.full_name || 'Unnamed user'}</p>
                        <p className="mt-1 text-sm text-zinc-400">{profile.email}</p>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span className="px-2 py-1 text-zinc-300 rounded bg-zinc-800">{profile.role}</span>
                        <span className="text-zinc-400">{profile.phone_number || 'No phone number'}</span>
                        <span className="text-orange-400">{profileOrders.length} orders</span>
                      </div>
                    </summary>
                    <div className="grid gap-4 pt-4 mt-4 border-t border-zinc-800 sm:grid-cols-2">
                      <form onSubmit={(event) => void saveCustomer(event, profile)} className="space-y-3">
                        <p className="text-xs text-zinc-500">
                          Customer since {new Date(profile.created_at).toLocaleDateString('en-RW')}
                        </p>
                        <label className="block text-xs text-zinc-400">
                          Name
                          <input
                            name="full_name"
                            required
                            maxLength={120}
                            defaultValue={profile.full_name}
                            className="mt-1 w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-sm text-white"
                          />
                        </label>
                        <label className="block text-xs text-zinc-400">
                          Phone number
                          <input
                            name="phone_number"
                            maxLength={40}
                            defaultValue={profile.phone_number || ''}
                            className="mt-1 w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-sm text-white"
                          />
                        </label>
                        <label className="block text-xs text-zinc-400">
                          Delivery location
                          <input
                            name="location"
                            maxLength={240}
                            defaultValue={profile.location || ''}
                            disabled={!user.locationAvailable}
                            className="mt-1 w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-sm text-white disabled:opacity-50"
                          />
                        </label>
                        <label className="flex items-center gap-2 text-sm text-zinc-300">
                          <input
                            name="email_notifications"
                            type="checkbox"
                            defaultChecked={profile.email_notifications}
                            className="accent-orange-500"
                          />
                          Subscribed to email order updates
                        </label>
                        <div className="flex flex-wrap items-center gap-4">
                          <button
                            type="submit"
                            disabled={savingCustomerId === profile.id || !user.profileSettingsAvailable}
                            className="btn-primary py-2 px-4 disabled:opacity-50"
                          >
                            {savingCustomerId === profile.id ? 'Saving…' : 'Save customer'}
                          </button>
                          <a href={`mailto:${profile.email}`} className="text-sm text-orange-400 hover:text-orange-300">
                            Email customer
                          </a>
                          {profile.phone_number && (
                            <a href={`tel:${profile.phone_number}`} className="text-sm text-orange-400 hover:text-orange-300">
                              Call customer
                            </a>
                          )}
                        </div>
                      </form>
                      <div className="space-y-3">
                        {ordersLoading ? (
                          <p className="text-sm text-zinc-500">Loading user orders…</p>
                        ) : profileOrders.length === 0 ? (
                          <p className="text-sm text-zinc-500">No orders from this user.</p>
                        ) : (
                          profileOrders.map((order) => (
                            <div key={order.id} className="p-3 text-sm rounded bg-zinc-900">
                              <div className="flex flex-wrap justify-between gap-2">
                                <span className="text-zinc-300">{new Date(order.createdAt).toLocaleString('en-RW')}</span>
                                <span className={order.status === 'Approved' ? 'text-green-400' : 'text-orange-400'}>
                                  {order.status}
                                </span>
                              </div>
                              <p className="mt-1 text-xs text-zinc-500">
                                {order.items.map((item) => `${item.product.name} × ${item.quantity}`).join(', ')}
                              </p>
                              <p className="mt-1 font-bold text-orange-400">{formatPrice(order.total)}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </details>
                );
              })}
            </div>
          )}
        </section>

        <section className="mb-12">
          <h2 className="text-xl font-bold text-white mb-4">Orders</h2>
          {ordersLoading ? (
            <div className="card p-8 text-center text-zinc-400">Loading shared orders…</div>
          ) : orders.length === 0 ? (
            <div className="card p-8 text-center text-zinc-400">No orders have been submitted.</div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <article key={order.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-orange-500 text-xs font-bold">{order.id}</p>
                      <p className="text-white font-semibold mt-1">{order.customerName}</p>
                      <p className="text-zinc-400 text-sm">{order.customerPhone}</p>
                      <p className="text-zinc-400 text-sm">{order.deliveryAddress}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {order.status === 'Pending approval' ? (
                        <button onClick={() => void handleApprove(order.id)} className="btn-primary py-2 px-4">
                          <CheckCircle size={16} /> Confirm order
                        </button>
                      ) : (
                        <button
                          onClick={() => void handleDelete(order.id)}
                          className="border border-red-500/40 text-red-400 hover:text-white hover:bg-red-500 px-4 py-2 rounded-sm text-sm"
                        >
                          <span className="inline-flex items-center gap-2"><Trash2 size={16} /> Delete</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-zinc-800 text-sm">
                    <p className="text-zinc-300">{order.items.reduce((sum, item) => sum + item.quantity, 0)} items</p>
                    <p className="text-orange-500 font-bold mt-1">{formatPrice(order.total)}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="text-xl font-bold text-white mb-4">Products</h2>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              {productsLoading ? (
                <p className="p-8 text-center text-zinc-400">Loading shared product updates…</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="text-zinc-500 text-xs uppercase border-b border-zinc-800">
                    <tr>
                      <th className="text-left p-4">Product</th>
                      <th className="text-left p-4">Base price</th>
                      <th className="text-left p-4">Choices and prices</th>
                      <th className="text-left p-4">Available flavors</th>
                      <th className="text-left p-4">Stock</th>
                      <th className="text-left p-4">On request</th>
                      <th className="text-left p-4">Image / actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleProducts.map((product) => (
                      <tr
                        key={product.id}
                        className={`border-b border-zinc-800 last:border-0 ${product.isDeleted ? 'opacity-60' : ''}`}
                      >
                        <td className="p-4 min-w-56">
                          <input
                            type="text"
                            maxLength={160}
                            defaultValue={product.name}
                            aria-label={`${product.name} product name`}
                            onBlur={(event) => {
                              const name = event.target.value.trim();
                              if (!name) {
                                setActionError('Product name is required.');
                                setActionNotice('');
                                return;
                              }
                              if (name !== product.name) void saveProduct(product.id, { name });
                            }}
                            className="w-full px-2 py-2 bg-zinc-800 border border-zinc-700 rounded-sm text-white"
                          />
                          {product.isDeleted && <span className="mt-1 block text-xs text-red-400">Removed from store</span>}
                        </td>
                        <td className="p-4">
                          <input
                            type="number"
                            min="0"
                            defaultValue={product.price}
                            aria-label={`${product.name} base price`}
                            onBlur={(event) => {
                              const price = Number(event.target.value);
                              if (!Number.isSafeInteger(price) || price < 0) {
                                setActionError('Enter a valid non-negative product price.');
                                setActionNotice('');
                                return;
                              }
                              const sizeVariants = product.sizeVariants?.map((variant) =>
                                variant.weight.replace(/\s/g, '').toLowerCase() === String(product.weight).replace(/\s/g, '').toLowerCase()
                                  ? { ...variant, price }
                                  : variant
                              );
                              void saveProduct(product.id, {
                                price,
                                sizeVariants,
                              });
                            }}
                            className="w-28 px-2 py-2 bg-zinc-800 border border-zinc-700 rounded-sm text-white"
                          />
                        </td>
                        <td className="p-4">
                          {product.sizeVariants?.length ? (
                            <div className="space-y-2">
                              {product.sizeVariants.map((variant, index) => (
                                <div key={`${product.id}-${index}`} className="flex items-center gap-2 text-xs text-zinc-400">
                                  <input
                                    type="text"
                                    maxLength={40}
                                    defaultValue={variant.weight}
                                    aria-label={`${product.name} choice ${index + 1}`}
                                    onBlur={(event) => {
                                      const weight = event.target.value.trim();
                                      if (!weight) {
                                        setActionError('Package choices cannot be empty.');
                                        setActionNotice('');
                                        return;
                                      }
                                      const sizeVariants = product.sizeVariants?.map((current, currentIndex) =>
                                        currentIndex === index ? { ...current, weight } : current
                                      );
                                      if (weight !== variant.weight) void saveProduct(product.id, { sizeVariants });
                                    }}
                                    className="w-24 px-2 py-2 bg-zinc-800 border border-zinc-700 rounded-sm text-white"
                                  />
                                  <input
                                    type="number"
                                    min="0"
                                    defaultValue={variant.price}
                                    aria-label={`${product.name} ${variant.weight} price`}
                                    onBlur={(event) => {
                                      const price = Number(event.target.value);
                                      if (!Number.isSafeInteger(price) || price < 0) {
                                        setActionError('Enter a valid non-negative package price.');
                                        setActionNotice('');
                                        return;
                                      }
                                      const sizeVariants = product.sizeVariants?.map((current, currentIndex) =>
                                        currentIndex === index ? { ...current, price } : current
                                      );
                                      void saveProduct(product.id, {
                                        sizeVariants,
                                      });
                                    }}
                                    className="w-28 px-2 py-2 bg-zinc-800 border border-zinc-700 rounded-sm text-white"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const sizeVariants = product.sizeVariants?.filter((_, currentIndex) => currentIndex !== index);
                                      void saveProduct(product.id, { sizeVariants });
                                    }}
                                    aria-label={`Remove ${variant.weight} choice from ${product.name}`}
                                    className="p-2 text-red-400 hover:text-red-300"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="mb-2 text-xs text-zinc-500">No package choices</p>
                          )}
                          <div className="mt-3 flex items-center gap-2">
                            <input
                              type="text"
                              maxLength={40}
                              placeholder="Choice"
                              aria-label={`${product.name} new package choice`}
                              value={newVariantDrafts[product.id]?.weight || ''}
                              onChange={(event) => setNewVariantDrafts((current) => ({
                                ...current,
                                [product.id]: { ...(current[product.id] || { weight: '', price: '' }), weight: event.target.value },
                              }))}
                              className="w-24 px-2 py-2 bg-zinc-800 border border-zinc-700 rounded-sm text-white"
                            />
                            <input
                              type="number"
                              min="0"
                              placeholder="Price"
                              aria-label={`${product.name} new package price`}
                              value={newVariantDrafts[product.id]?.price || ''}
                              onChange={(event) => setNewVariantDrafts((current) => ({
                                ...current,
                                [product.id]: { ...(current[product.id] || { weight: '', price: '' }), price: event.target.value },
                              }))}
                              className="w-24 px-2 py-2 bg-zinc-800 border border-zinc-700 rounded-sm text-white"
                            />
                            <button
                              type="button"
                              onClick={() => void addProductVariant(product.id, product.sizeVariants || [])}
                              aria-label={`Add package choice for ${product.name}`}
                              className="p-2 text-orange-400 hover:text-orange-300"
                            >
                              <Plus size={16} />
                            </button>
                          </div>
                        </td>
                        <td className="p-4 min-w-52">
                          <input
                            type="text"
                            maxLength={500}
                            defaultValue={getProductFlavorOptions(product).join(', ')}
                            aria-label={`${product.name} available flavors`}
                            placeholder="Chocolate, Vanilla, ..."
                            onBlur={(event) => {
                              const flavors = [...new Set(
                                event.target.value.split(',').map((flavor) => flavor.trim()).filter(Boolean)
                              )];
                              if (flavors.length > 20) {
                                setActionError('A product can have up to 20 flavor choices.');
                                setActionNotice('');
                                return;
                              }
                              void saveProduct(product.id, { flavors });
                            }}
                            className="w-full px-2 py-2 bg-zinc-800 border border-zinc-700 rounded-sm text-white"
                          />
                          <p className="mt-1 text-[10px] text-zinc-500">Separate choices with commas</p>
                        </td>
                        <td className="p-4">
                          <input
                            type="number"
                            min="0"
                            placeholder="Set stock"
                            defaultValue={product.stockQuantity ?? ''}
                            aria-label={`${product.name} stock quantity`}
                            onBlur={(event) => {
                              if (!event.target.value.trim()) return;
                              const stockQuantity = Number(event.target.value);
                              if (!Number.isSafeInteger(stockQuantity) || stockQuantity < 0) {
                                setActionError('Enter a valid non-negative stock quantity.');
                                setActionNotice('');
                                return;
                              }
                              void saveProduct(product.id, {
                                inStock: stockQuantity > 0,
                                stockQuantity,
                                availableOnRequest: false,
                              });
                            }}
                            className="w-24 px-2 py-2 bg-zinc-800 border border-zinc-700 rounded-sm text-white"
                          />
                          <button
                            type="button"
                            disabled={!product.inStock && !product.availableOnRequest}
                            onClick={() => void saveProduct(product.id, {
                              inStock: false,
                              stockQuantity: 0,
                              availableOnRequest: false,
                            })}
                            className="mt-2 block text-xs text-red-400 hover:text-red-300 disabled:opacity-40"
                          >
                            Mark out of stock
                          </button>
                        </td>
                        <td className="p-4">
                          <input
                            type="checkbox"
                            checked={Boolean(product.availableOnRequest)}
                            aria-label={`${product.name} available on request`}
                            onChange={(event) => {
                              void saveProduct(product.id, {
                                inStock: event.target.checked || product.inStock,
                                availableOnRequest: event.target.checked,
                              });
                            }}
                            className="accent-orange-500"
                          />
                        </td>
                        <td className="p-4">
                          <div className="flex min-w-32 items-center gap-2">
                            <img
                              src={product.image}
                              alt=""
                              className="h-12 w-12 shrink-0 rounded-sm bg-zinc-800 object-cover"
                            />
                            <div className="flex shrink-0 items-center gap-1">
                              <label
                                title={uploadingProductId === product.id ? 'Uploading image' : 'Upload product image'}
                                className={`inline-flex h-9 w-9 items-center justify-center rounded-sm text-orange-400 hover:bg-zinc-800 hover:text-orange-300 ${
                                  uploadingProductId !== null || !isSupabaseConfigured
                                    ? 'cursor-not-allowed opacity-50'
                                    : 'cursor-pointer'
                                }`}
                              >
                                {uploadingProductId === product.id
                                  ? <Loader2 size={18} className="animate-spin" />
                                  : <Upload size={18} />}
                                <input
                                  type="file"
                                  accept="image/jpeg,image/png,image/webp,image/gif"
                                  disabled={uploadingProductId !== null || !isSupabaseConfigured}
                                  aria-label={`Upload ${product.name} image`}
                                  onChange={(event) => {
                                    const file = event.currentTarget.files?.[0];
                                    event.currentTarget.value = '';
                                    if (file) void uploadProductImage(product.id, file);
                                  }}
                                  className="sr-only"
                                />
                              </label>
                              <button
                                type="button"
                                onClick={() => void saveProduct(product.id, { isDeleted: !product.isDeleted })}
                                aria-label={product.isDeleted ? `Restore ${product.name}` : `Remove ${product.name}`}
                                title={product.isDeleted ? 'Restore product' : 'Remove product'}
                                className={`inline-flex h-9 w-9 items-center justify-center rounded-sm hover:bg-zinc-800 ${
                                  product.isDeleted
                                    ? 'text-green-400 hover:text-green-300'
                                    : 'text-red-400 hover:text-red-300'
                                }`}
                              >
                                {product.isDeleted ? <RotateCcw size={18} /> : <Trash2 size={18} />}
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            {!productsLoading && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 px-4 py-4">
                <p className="text-sm text-zinc-400">
                  Showing {products.length ? firstProductIndex + 1 : 0}–{Math.min(firstProductIndex + PRODUCTS_PER_PAGE, products.length)}
                  {' '}of {products.length} products
                </p>
                <nav aria-label="Product pages" className="flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setProductPage(Math.max(1, activeProductPage - 1))}
                    disabled={activeProductPage === 1}
                    className="rounded-sm border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:border-orange-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {Array.from({ length: productPageCount }, (_, index) => index + 1).map((page) => (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setProductPage(page)}
                      aria-label={`Go to products page ${page}`}
                      aria-current={activeProductPage === page ? 'page' : undefined}
                      className={`min-w-10 rounded-sm border px-3 py-2 text-sm ${
                        activeProductPage === page
                          ? 'border-orange-500 bg-orange-500 text-white'
                          : 'border-zinc-700 text-zinc-300 hover:border-orange-500 hover:text-white'
                      }`}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setProductPage(Math.min(productPageCount, activeProductPage + 1))}
                    disabled={activeProductPage === productPageCount}
                    className="rounded-sm border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:border-orange-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </nav>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
