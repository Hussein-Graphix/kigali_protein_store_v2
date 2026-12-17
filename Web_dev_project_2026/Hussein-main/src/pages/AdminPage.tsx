import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Archive, CheckCircle, Pencil, RotateCcw, Save, X } from 'lucide-react';
import OrderInbox from '../components/OrderInbox';
import OrderMessages from '../components/OrderMessages';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import type { Order } from '../context/OrderContext';
import { useProducts } from '../context/ProductContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const formatPrice = (price: number) =>
  `${new Intl.NumberFormat('en-RW').format(Math.round(price))} RWF`;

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
  created_at: string;
}

export default function AdminPage() {
  const { user } = useAuth();
  const {
    orders,
    loading: ordersLoading,
    error: ordersError,
    messagesError,
    approveOrder,
    updateOrderDetails,
    archiveOrder,
    restoreArchivedOrder,
  } = useOrders();
  const { products, loading: productsLoading, error: productsError, updateProduct } = useProducts();
  const [actionError, setActionError] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [actionWarning, setActionWarning] = useState('');
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [orderDraft, setOrderDraft] = useState({
    customerName: '',
    customerPhone: '',
    deliveryAddress: '',
  });
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(null);
  const [platformUsers, setPlatformUsers] = useState<PlatformProfile[]>([]);
  const [platformUsersLoading, setPlatformUsersLoading] = useState(true);
  const [platformUsersError, setPlatformUsersError] = useState('');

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
        .select('id, full_name, email, role, phone_number, email_notifications, created_at')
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

  const beginOrderEdit = (order: Order) => {
    setEditingOrderId(order.id);
    setOrderDraft({
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      deliveryAddress: order.deliveryAddress,
    });
    setActionError('');
    setActionNotice('');
  };

  const handleUpdateOrder = async (orderId: string) => {
    setActionError('');
    setActionNotice('');
    setActionWarning('');
    try {
      await updateOrderDetails(orderId, orderDraft);
      setEditingOrderId(null);
      setActionNotice('Order customer and delivery details updated.');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to update order details.');
    }
  };

  const handleArchive = async (orderId: string) => {
    if (!window.confirm('Archive this order? The saved copy will remain available in Archived Orders.')) return;
    setActionError('');
    setActionNotice('');
    setActionWarning('');
    try {
      await archiveOrder(orderId);
      setActionNotice('Order archived. Its saved copy remains available in Archived Orders.');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to archive order.');
    }
  };

  const handleRestore = async (orderId: string) => {
    setActionError('');
    setActionNotice('');
    setActionWarning('');
    try {
      await restoreArchivedOrder(orderId);
      setActionNotice('Order restored to the active order list.');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to restore order.');
    }
  };

  const saveProduct = async (
    productId: string,
    update: Parameters<typeof updateProduct>[1]
  ) => {
    setActionError('');
    setActionNotice('');
    setActionWarning('');
    try {
      await updateProduct(productId, update);
      setActionNotice('Product update saved globally.');
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to save product update.');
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

  const activeOrders = orders.filter((order) => !order.archivedAt);
  const archivedOrders = orders.filter((order) => order.archivedAt);

  return (
    <div className="min-h-screen bg-zinc-950 pt-28 pb-16">
      <div className="max-w-7xl px-4 mx-auto sm:px-6 lg:px-8">
        <p className="section-subtitle">Administration</p>
        <h1 className="heading-display text-4xl text-white mb-10">Store Management</h1>

        {!user.profileSettingsAvailable && (
          <div role="alert" className="card border-amber-500/50 p-5 mb-8 text-sm text-amber-200">
            Apply <code>20261217020000_profile_settings_and_admin_directory.sql</code> in the Supabase SQL Editor
            to enable phone settings, email subscriptions, and the complete user directory.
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
        {messagesError && (
          <p role="status" className="mb-4 text-sm text-amber-300">
            {messagesError}
          </p>
        )}
        {(ordersError || productsError || platformUsersError) && (
          <div role="alert" className="card border-red-500/50 p-4 mb-8 text-sm text-red-300">
            {[ordersError, productsError, platformUsersError].filter(Boolean).join(' ')}
          </div>
        )}

        <OrderInbox />

        <section className="mb-12">
          <h2 className="text-xl font-bold text-white mb-4">Platform users</h2>
          {platformUsersLoading ? (
            <div className="card p-8 text-center text-zinc-400">Loading platform users…</div>
          ) : platformUsers.length === 0 ? (
            <div className="card p-8 text-center text-zinc-400">No platform users found.</div>
          ) : (
            <div className="space-y-3">
              {platformUsers.map((profile) => {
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
                      <div className="space-y-2 text-sm text-zinc-300">
                        <p>Joined {new Date(profile.created_at).toLocaleDateString('en-RW')}</p>
                        <p>Email order updates: {profile.email_notifications ? 'Subscribed' : 'Not subscribed'}</p>
                        <div className="flex gap-4">
                          <a href={`mailto:${profile.email}`} className="text-orange-400 hover:text-orange-300">Email user</a>
                          {profile.phone_number && (
                            <a href={`tel:${profile.phone_number}`} className="text-orange-400 hover:text-orange-300">Call user</a>
                          )}
                        </div>
                      </div>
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
          <p className="mb-4 text-sm text-zinc-400">
            Edit customer or delivery details, confirm orders, or archive them. Archived orders remain saved below.
          </p>
          {ordersLoading ? (
            <div className="card p-8 text-center text-zinc-400">Loading shared orders…</div>
          ) : activeOrders.length === 0 ? (
            <div className="card p-8 text-center text-zinc-400">
              {archivedOrders.length > 0
                ? 'No active orders. Archived copies remain available below.'
                : 'No orders have been submitted.'}
            </div>
          ) : (
            <div className="space-y-4">
              {activeOrders.map((order) => (
                <article key={order.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-orange-500 text-xs font-bold">{order.id}</p>
                      {editingOrderId === order.id ? (
                        <div className="grid gap-3 mt-3 sm:grid-cols-2">
                          <label className="text-xs text-zinc-400">
                            Customer name
                            <input
                              value={orderDraft.customerName}
                              maxLength={120}
                              onChange={(event) => setOrderDraft({ ...orderDraft, customerName: event.target.value })}
                              className="w-full px-3 py-2 mt-1 text-sm text-white bg-zinc-800 border border-zinc-700 rounded-sm"
                            />
                          </label>
                          <label className="text-xs text-zinc-400">
                            Phone number
                            <input
                              type="tel"
                              value={orderDraft.customerPhone}
                              maxLength={40}
                              onChange={(event) => setOrderDraft({ ...orderDraft, customerPhone: event.target.value })}
                              className="w-full px-3 py-2 mt-1 text-sm text-white bg-zinc-800 border border-zinc-700 rounded-sm"
                            />
                          </label>
                          <label className="text-xs text-zinc-400 sm:col-span-2">
                            Delivery address
                            <textarea
                              value={orderDraft.deliveryAddress}
                              maxLength={240}
                              rows={2}
                              onChange={(event) => setOrderDraft({ ...orderDraft, deliveryAddress: event.target.value })}
                              className="w-full px-3 py-2 mt-1 text-sm text-white bg-zinc-800 border border-zinc-700 rounded-sm"
                            />
                          </label>
                          <div className="flex gap-2 sm:col-span-2">
                            <button onClick={() => void handleUpdateOrder(order.id)} className="btn-primary py-2 px-4">
                              <Save size={16} /> Save changes
                            </button>
                            <button onClick={() => setEditingOrderId(null)} className="btn-outline py-2 px-4">
                              <X size={16} /> Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-white font-semibold mt-1">{order.customerName}</p>
                          <p className="text-zinc-400 text-sm">{order.customerPhone}</p>
                          <p className="text-zinc-400 text-sm">{order.deliveryAddress}</p>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {editingOrderId !== order.id && (
                        <button
                          onClick={() => beginOrderEdit(order)}
                          className="btn-outline py-2 px-4"
                        >
                          <Pencil size={16} /> Edit
                        </button>
                      )}
                      {order.status === 'Pending approval' ? (
                        <button onClick={() => void handleApprove(order.id)} className="btn-primary py-2 px-4">
                          <CheckCircle size={16} /> Confirm order
                        </button>
                      ) : null}
                      {editingOrderId !== order.id && (
                        <button
                          onClick={() => void handleArchive(order.id)}
                          className="border border-red-500/40 text-red-400 hover:text-white hover:bg-red-500 px-4 py-2 rounded-sm text-sm"
                        >
                          <span className="inline-flex items-center gap-2"><Archive size={16} /> Archive</span>
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-zinc-800 text-sm">
                    <p className="text-zinc-300">{order.items.reduce((sum, item) => sum + item.quantity, 0)} items</p>
                    <p className="text-orange-500 font-bold mt-1">{formatPrice(order.total)}</p>
                  </div>
                  <OrderMessages orderId={order.id} />
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="mb-12">
          <h2 className="text-xl font-bold text-white mb-4">Archived orders</h2>
          {archivedOrders.length === 0 ? (
            <div className="card p-5 text-sm text-zinc-500">Archived order copies will appear here.</div>
          ) : (
            <div className="space-y-3">
              {archivedOrders.map((order) => (
                <article key={order.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-orange-500 text-xs font-bold">{order.id}</p>
                      <p className="mt-1 font-semibold text-white">{order.customerName}</p>
                      <p className="text-sm text-zinc-400">{order.customerPhone} · {order.deliveryAddress}</p>
                      <p className="mt-2 text-sm text-zinc-300">
                        {order.items.map((item) => `${item.product.name} × ${item.quantity}`).join(', ')}
                      </p>
                      <p className="mt-1 text-sm font-bold text-orange-400">{formatPrice(order.total)}</p>
                      <p className="mt-1 text-xs text-zinc-500">Archived {new Date(order.archivedAt!).toLocaleString('en-RW')}</p>
                    </div>
                    <button onClick={() => void handleRestore(order.id)} className="btn-outline py-2 px-4">
                      <RotateCcw size={16} /> Restore order
                    </button>
                  </div>
                  <OrderMessages orderId={order.id} />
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
                      <th className="text-left p-4">Package prices</th>
                      <th className="text-left p-4">Stock</th>
                      <th className="text-left p-4">On request</th>
                      <th className="text-left p-4">Shared image</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr
                        key={`${product.id}:${product.price}:${product.stockQuantity ?? ''}:${product.availableOnRequest ?? false}:${JSON.stringify(product.sizeVariants)}`}
                        className="border-b border-zinc-800 last:border-0"
                      >
                        <td className="p-4 text-white font-semibold">{product.name}</td>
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
                                inStock: product.inStock,
                                stockQuantity: product.stockQuantity,
                                availableOnRequest: product.availableOnRequest,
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
                                <label key={variant.weight} className="flex items-center gap-2 text-xs text-zinc-400">
                                  <span className="w-16 shrink-0">{variant.weight}</span>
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
                                        price: product.price,
                                        inStock: product.inStock,
                                        stockQuantity: product.stockQuantity,
                                        availableOnRequest: product.availableOnRequest,
                                        sizeVariants,
                                      });
                                    }}
                                    className="w-28 px-2 py-2 bg-zinc-800 border border-zinc-700 rounded-sm text-white"
                                  />
                                </label>
                              ))}
                            </div>
                          ) : (
                            <span className="text-zinc-500">—</span>
                          )}
                        </td>
                        <td className="p-4">
                          <input
                            type="number"
                            min="0"
                            defaultValue={product.stockQuantity ?? 0}
                            aria-label={`${product.name} stock quantity`}
                            onBlur={(event) => {
                              const stockQuantity = Number(event.target.value);
                              if (!Number.isSafeInteger(stockQuantity) || stockQuantity < 0) {
                                setActionError('Enter a valid non-negative stock quantity.');
                                setActionNotice('');
                                return;
                              }
                              void saveProduct(product.id, {
                                price: product.price,
                                inStock: stockQuantity > 0,
                                stockQuantity,
                                availableOnRequest: product.availableOnRequest,
                                sizeVariants: product.sizeVariants,
                              });
                            }}
                            className="w-24 px-2 py-2 bg-zinc-800 border border-zinc-700 rounded-sm text-white"
                          />
                        </td>
                        <td className="p-4">
                          <input
                            type="checkbox"
                            checked={Boolean(product.availableOnRequest)}
                            aria-label={`${product.name} available on request`}
                            onChange={(event) => {
                              void saveProduct(product.id, {
                                price: product.price,
                                inStock: event.target.checked || product.inStock,
                                stockQuantity: product.stockQuantity,
                                availableOnRequest: event.target.checked,
                                sizeVariants: product.sizeVariants,
                              });
                            }}
                            className="accent-orange-500"
                          />
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={product.image}
                              alt=""
                              className="w-12 h-12 object-cover rounded-sm bg-zinc-800"
                            />
                            <label className="text-xs font-semibold text-orange-400 cursor-pointer hover:text-orange-300">
                              {uploadingProductId === product.id ? 'Uploading…' : 'Upload image'}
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
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
