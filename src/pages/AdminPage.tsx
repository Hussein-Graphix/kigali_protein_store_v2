import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import OrderInbox from '../components/OrderInbox';
import OrderItemsReview from '../components/OrderItemsReview';
import PasswordSettings from '../components/PasswordSettings';
import ProfilePictureSettings from '../components/ProfilePictureSettings';
import SupportInbox from '../components/SupportInbox';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { useProducts } from '../context/ProductContext';
import { getProductFlavorOptions, type Product } from '../data/products';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

const formatPrice = (price: number) =>
  `${new Intl.NumberFormat('en-RW').format(Math.round(price))} RWF`;

const dateInputValue = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const dateOrdinal = (dateValue: string) => {
  const [year, month, day] = dateValue.split('-').map(Number);
  return Date.UTC(year, month - 1, day) / 86400000;
};

interface SalesPeriod {
  start: Date;
  end: Date;
  sales: number;
  cashflow: number;
  orders: number;
}

const PRODUCTS_PER_PAGE = 10;

type AdminSection = 'overview' | 'orders' | 'customers' | 'products' | 'messages' | 'security';

const adminSections: { id: AdminSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'products', label: 'Products & stock', icon: Package },
  { id: 'messages', label: 'Customer messages', icon: MessageCircle },
  { id: 'security', label: 'Account security', icon: ShieldCheck },
];

const initialProductDraft = {
  name: '',
  category: 'new' as Product['category'],
  description: '',
  price: '',
  weight: 'Standard',
  stockQuantity: '',
  flavors: '',
  image: '',
};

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
  const {
    products,
    categories,
    loading: productsLoading,
    error: productsError,
    updateProduct,
    createProduct,
    createCategory,
  } = useProducts();
  const [actionError, setActionError] = useState('');
  const [actionNotice, setActionNotice] = useState('');
  const [actionWarning, setActionWarning] = useState('');
  const [approvingOrderId, setApprovingOrderId] = useState<string | null>(null);
  const [uploadingProductId, setUploadingProductId] = useState<string | null>(null);
  const [platformUsers, setPlatformUsers] = useState<PlatformProfile[]>([]);
  const [platformUsersLoading, setPlatformUsersLoading] = useState(true);
  const [platformUsersError, setPlatformUsersError] = useState('');
  const [savingCustomerId, setSavingCustomerId] = useState<string | null>(null);
  const [newVariantDrafts, setNewVariantDrafts] = useState<Record<string, { weight: string; price: string }>>({});
  const [productPage, setProductPage] = useState(1);
  const [activeSection, setActiveSection] = useState<AdminSection>('overview');
  const [newProductDraft, setNewProductDraft] = useState(initialProductDraft);
  const [newProductVariants, setNewProductVariants] = useState<{ weight: string; price: string }[]>([]);
  const [creatingProduct, setCreatingProduct] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [insightEndDate, setInsightEndDate] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  });
  const [insightStartDate, setInsightStartDate] = useState(() => {
    const start = new Date();
    start.setDate(start.getDate() - 6);
    return `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, '0')}-${String(start.getDate()).padStart(2, '0')}`;
  });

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
    setApprovingOrderId(orderId);
    try {
      const emailNotice = await approveOrder(orderId);
      setActionNotice('Order confirmed in the app. The customer inbox has been updated.');
      if (emailNotice) setActionWarning(emailNotice);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to approve order.');
    } finally {
      setApprovingOrderId(null);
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

  const handleCreateProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = newProductDraft.name.trim();
    const weight = newProductDraft.weight.trim();
    const price = Number(newProductDraft.price);
    const stockQuantity = Number(newProductDraft.stockQuantity);
    const description = newProductDraft.description.trim();
    const flavors = [...new Set(
      newProductDraft.flavors.split(',').map((flavor) => flavor.trim()).filter(Boolean)
    )];
    const additionalVariants = newProductVariants
      .map((variant) => ({ weight: variant.weight.trim(), price: variant.price.trim() }))
      .filter((variant) => variant.weight || variant.price);

    setActionError('');
    setActionNotice('');
    setActionWarning('');
    if (!name) return setActionError('Product name is required.');
    if (!weight) return setActionError('Enter the default package size.');
    if (!newProductDraft.price.trim() || !Number.isSafeInteger(price) || price < 0) {
      return setActionError('Enter a valid non-negative product price.');
    }
    if (!newProductDraft.stockQuantity.trim() || !Number.isSafeInteger(stockQuantity) || stockQuantity < 0) {
      return setActionError('Enter a valid non-negative stock quantity.');
    }
    if (description.length > 1200) return setActionError('Product description must be 1,200 characters or fewer.');
    if (flavors.length > 20) return setActionError('A product can have up to 20 flavor choices.');
    if (additionalVariants.some((variant) => !variant.weight || !variant.price)) {
      return setActionError('Complete both the package size and price for each additional choice.');
    }
    if (additionalVariants.some((variant) => !Number.isSafeInteger(Number(variant.price)) || Number(variant.price) < 0)) {
      return setActionError('Enter valid non-negative prices for all package choices.');
    }
    const sizeVariants = [
      { weight, price },
      ...additionalVariants.map((variant) => ({ weight: variant.weight, price: Number(variant.price) })),
    ];
    if (sizeVariants.length > 20) return setActionError('A product can have up to 20 package choices.');
    const normalizeWeight = (value: string) => value.toLowerCase().replace(/gr/g, 'g').replace(/\s/g, '');
    if (new Set(sizeVariants.map((variant) => normalizeWeight(variant.weight))).size !== sizeVariants.length) {
      return setActionError('Package sizes must be unique.');
    }

    const image = newProductDraft.image.trim() || '/images/bcaa.jpg';
    try {
      const imageUrl = new URL(image, window.location.origin);
      if (imageUrl.protocol !== 'https:' && imageUrl.protocol !== 'http:') {
        return setActionError('Product images must use an HTTP or HTTPS URL.');
      }
    } catch {
      return setActionError('Enter a valid product image URL.');
    }

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'product';
    const id = `${slug}-${crypto.randomUUID().slice(0, 8)}`;
    setCreatingProduct(true);
    try {
      await createProduct({
        id,
        name,
        category: newProductDraft.category,
        description,
        image,
        price,
        weight,
        stockQuantity,
        sizeVariants,
        flavors,
      });
      setActionNotice('Product created and published to the store.');
      setNewProductDraft(initialProductDraft);
      setNewProductVariants([]);
      setProductPage(Math.ceil((products.length + 1) / PRODUCTS_PER_PAGE));
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to create product.');
    } finally {
      setCreatingProduct(false);
    }
  };

  const handleCreateCategory = async () => {
    setActionError('');
    setActionNotice('');
    setCreatingCategory(true);
    try {
      const category = await createCategory(newCategoryName);
      setNewProductDraft((draft) => ({ ...draft, category: category.id }));
      setNewCategoryName('');
      setActionNotice(`Category "${category.name}" is ready to use.`);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to create product category.');
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleCreateStockCategory = async () => {
    setActionError('');
    setActionNotice('');
    setCreatingCategory(true);
    try {
      const category = await createCategory(newCategoryName);
      setNewCategoryName('');
      setActionNotice(`Category "${category.name}" is ready for stock updates.`);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to create product category.');
    } finally {
      setCreatingCategory(false);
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
  const customerCount = platformUsers.filter((profile) => profile.role === 'customer').length;
  const pendingOrderCount = orders.filter((order) => order.status === 'Pending approval').length;
  const validInsightRange = Boolean(
    insightStartDate
    && insightEndDate
    && dateOrdinal(insightStartDate) <= dateOrdinal(insightEndDate)
  );
  const insightDayCount = validInsightRange
    ? dateOrdinal(insightEndDate) - dateOrdinal(insightStartDate) + 1
    : 0;
  const daysPerInsightPeriod = insightDayCount <= 31 ? 1 : insightDayCount <= 365 ? 7 : 30;
  const salesPeriods: SalesPeriod[] = [];

  if (validInsightRange) {
    const periodCount = Math.ceil(insightDayCount / daysPerInsightPeriod);
    for (let index = 0; index < periodCount; index += 1) {
      const periodStart = new Date(`${insightStartDate}T00:00:00`);
      periodStart.setDate(periodStart.getDate() + index * daysPerInsightPeriod);
      const periodEnd = new Date(periodStart);
      periodEnd.setDate(periodEnd.getDate() + Math.min(daysPerInsightPeriod, insightDayCount - index * daysPerInsightPeriod) - 1);
      salesPeriods.push({ start: periodStart, end: periodEnd, sales: 0, cashflow: 0, orders: 0 });
    }

    orders.forEach((order) => {
      const orderDate = new Date(order.createdAt);
      const orderDateValue = dateInputValue(orderDate);
      if (orderDateValue < insightStartDate || orderDateValue > insightEndDate) return;
      const periodIndex = Math.floor((dateOrdinal(orderDateValue) - dateOrdinal(insightStartDate)) / daysPerInsightPeriod);
      const period = salesPeriods[periodIndex];
      if (!period) return;
      if (order.status === 'Approved') {
        period.sales += order.subtotal;
        period.cashflow += order.total;
        period.orders += 1;
      }
    });
  }

  const approvedSalesInRange = validInsightRange
    ? orders.filter((order) => {
      const orderDate = dateInputValue(new Date(order.createdAt));
      return orderDate >= insightStartDate && orderDate <= insightEndDate && order.status === 'Approved';
    })
    : [];
  const pendingSalesInRange = validInsightRange
    ? orders.filter((order) => {
      const orderDate = dateInputValue(new Date(order.createdAt));
      return orderDate >= insightStartDate && orderDate <= insightEndDate && order.status === 'Pending approval';
    })
    : [];
  const insightSalesTotal = approvedSalesInRange.reduce((sum, order) => sum + order.subtotal, 0);
  const insightCashflowTotal = approvedSalesInRange.reduce((sum, order) => sum + order.total, 0);
  const insightPendingTotal = pendingSalesInRange.reduce((sum, order) => sum + order.total, 0);
  const maxPeriodValue = Math.max(1, ...salesPeriods.flatMap((period) => [period.sales, period.cashflow]));
  const insightGroupingLabel = daysPerInsightPeriod === 1 ? 'Daily' : daysPerInsightPeriod === 7 ? 'Weekly' : '30-day periods';

  return (
    <div className="min-h-screen bg-zinc-950 pt-36 pb-16 lg:pt-28">
      <aside className="fixed inset-x-0 top-20 z-30 border-b border-zinc-800 bg-zinc-950/95 p-3 backdrop-blur lg:inset-y-20 lg:right-auto lg:w-64 lg:border-b-0 lg:border-r lg:p-5">
        <div className="mb-8 hidden lg:block">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-400">Store administration</p>
          <p className="mt-2 text-sm text-zinc-500">Manage your storefront</p>
        </div>
        <nav aria-label="Admin sections" className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
          {adminSections.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveSection(id)}
              aria-current={activeSection === id ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-3 rounded-sm px-3 py-2.5 text-left text-sm transition-colors lg:w-full ${
                activeSection === id
                  ? 'bg-orange-500/10 text-orange-300'
                  : 'text-zinc-400 hover:bg-zinc-900 hover:text-white'
              }`}
            >
              <Icon size={17} />
              <span>{label}</span>
              {id === 'orders' && pendingOrderCount > 0 && (
                <span className="ml-auto rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-bold text-white">
                  {pendingOrderCount}
                </span>
              )}
            </button>
          ))}
        </nav>
        <div className="mt-8 hidden border-t border-zinc-800 pt-5 lg:block">
          <p className="truncate text-sm font-medium text-white">{user.name}</p>
          <p className="mt-1 truncate text-xs text-zinc-500">{user.email}</p>
          <button onClick={() => void handleLogout()} className="mt-5 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>
      <main className="lg:ml-64">
      <div className="max-w-7xl px-4 mx-auto sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-subtitle">Administration</p>
            <h1 className="heading-display text-4xl text-white">
              {adminSections.find((section) => section.id === activeSection)?.label || 'Store Management'}
            </h1>
          </div>
          <button onClick={() => void handleLogout()} className="btn-outline lg:hidden">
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

        {activeSection === 'overview' && (
          <>
            <section aria-label="Store overview" className="mb-8 grid gap-4 sm:grid-cols-3">
              {[
                { label: 'Pending orders', value: ordersLoading ? '—' : pendingOrderCount },
                { label: 'Customers', value: platformUsersLoading ? '—' : customerCount },
                { label: 'Products', value: productsLoading ? '—' : products.length },
              ].map((stat) => (
                <article key={stat.label} className="card p-5">
                  <p className="text-sm text-zinc-500">{stat.label}</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{stat.value}</p>
                </article>
              ))}
            </section>
            <section aria-label="Sales and cashflow insights" className="card mb-8 p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-400">Store performance</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">Sales &amp; cashflow</h2>
                  <p className="mt-1 text-sm text-zinc-500">Approved orders, grouped by the date they were placed.</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <label className="block text-xs text-zinc-500">
                    From
                    <input
                      type="date"
                      value={insightStartDate}
                      max={insightEndDate}
                      onChange={(event) => setInsightStartDate(event.target.value)}
                      aria-label="Insights start date"
                      className="mt-1 block rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
                    />
                  </label>
                  <label className="block text-xs text-zinc-500">
                    To
                    <input
                      type="date"
                      value={insightEndDate}
                      min={insightStartDate}
                      onChange={(event) => setInsightEndDate(event.target.value)}
                      aria-label="Insights end date"
                      className="mt-1 block rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
                    />
                  </label>
                </div>
              </div>

              {!validInsightRange ? (
                <p role="alert" className="mt-6 text-sm text-amber-300">Choose a valid date range to view sales insights.</p>
              ) : (
                <>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      { label: 'Approved sales', value: formatPrice(insightSalesTotal) },
                      { label: 'Cashflow collected', value: formatPrice(insightCashflowTotal) },
                      { label: 'Approved orders', value: String(approvedSalesInRange.length) },
                      { label: 'Pending order value', value: formatPrice(insightPendingTotal) },
                    ].map((stat) => (
                      <article key={stat.label} className="rounded-sm border border-zinc-800 bg-zinc-900/60 p-4">
                        <p className="text-xs text-zinc-500">{stat.label}</p>
                        <p className="mt-2 text-lg font-semibold text-white">{ordersLoading ? '—' : stat.value}</p>
                      </article>
                    ))}
                  </div>

                  <div className="mt-6 border-t border-zinc-800 pt-5">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-white">{insightGroupingLabel} performance</p>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-orange-500" /> Sales</span>
                        <span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Cashflow</span>
                      </div>
                    </div>
                    {ordersLoading ? (
                      <p className="py-8 text-center text-sm text-zinc-500">Loading sales data…</p>
                    ) : salesPeriods.every((period) => period.sales === 0 && period.cashflow === 0) ? (
                      <p className="py-8 text-center text-sm text-zinc-500">No approved sales in this date range.</p>
                    ) : (
                      <div className="max-h-[28rem] space-y-4 overflow-y-auto pr-2">
                        {salesPeriods.map((period) => {
                          const startLabel = period.start.toLocaleDateString('en-RW', { day: 'numeric', month: 'short' });
                          const endLabel = period.end.toLocaleDateString('en-RW', { day: 'numeric', month: 'short' });
                          const periodLabel = startLabel === endLabel ? startLabel : `${startLabel} – ${endLabel}`;
                          const salesWidth = `${Math.max(0, (period.sales / maxPeriodValue) * 100)}%`;
                          const cashflowWidth = `${Math.max(0, (period.cashflow / maxPeriodValue) * 100)}%`;
                          return (
                            <div key={dateInputValue(period.start)} className="grid gap-2 sm:grid-cols-[5.5rem_minmax(0,1fr)_auto] sm:items-center sm:gap-4">
                              <div className="flex items-baseline justify-between gap-2 sm:block">
                                <span className="text-xs font-medium text-zinc-300">{periodLabel}</span>
                                <span className="text-[11px] text-zinc-500">{period.orders} approved</span>
                              </div>
                              <div className="space-y-1.5">
                                <div
                                  role="img"
                                  aria-label={`${periodLabel} approved sales ${formatPrice(period.sales)}`}
                                  className="h-2 overflow-hidden rounded-full bg-zinc-800"
                                >
                                  <div className="h-full rounded-full bg-orange-500" style={{ width: salesWidth }} />
                                </div>
                                <div
                                  role="img"
                                  aria-label={`${periodLabel} cashflow ${formatPrice(period.cashflow)}`}
                                  className="h-2 overflow-hidden rounded-full bg-zinc-800"
                                >
                                  <div className="h-full rounded-full bg-emerald-500" style={{ width: cashflowWidth }} />
                                </div>
                              </div>
                              <div className="flex justify-between gap-4 text-[11px] sm:block sm:text-right">
                                <span className="text-orange-300">{formatPrice(period.sales)}</span>
                                <span className="text-emerald-300">{formatPrice(period.cashflow)}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <p className="mt-4 text-xs text-zinc-600">
                    Sales are approved order subtotals. Cashflow includes delivery fees; pending order value is shown separately.
                    {` ${insightDayCount} ${insightDayCount === 1 ? 'day' : 'days'} selected.`}
                  </p>
                </>
              )}
            </section>
            <OrderInbox
              canApproveOrders
              approvingOrderId={approvingOrderId}
              onApproveOrder={(orderId) => void handleApprove(orderId)}
            />
          </>
        )}

        {activeSection === 'orders' && (
          <OrderInbox
            canApproveOrders
            approvingOrderId={approvingOrderId}
            onApproveOrder={(orderId) => void handleApprove(orderId)}
          />
        )}

        {activeSection === 'messages' && <SupportInbox />}

        <section className={activeSection === 'customers' ? 'mb-12' : 'hidden'}>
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

        <section className={activeSection === 'orders' ? 'mb-12' : 'hidden'}>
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
                        <button
                          onClick={() => void handleApprove(order.id)}
                          disabled={approvingOrderId === order.id}
                          className="btn-primary py-2 px-4 disabled:opacity-50"
                        >
                          <CheckCircle size={16} /> {approvingOrderId === order.id ? 'Approving…' : 'Confirm order'}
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
                  <div className="mt-4 border-t border-zinc-800 pt-4">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      Order items · {order.items.reduce((sum, item) => sum + item.quantity, 0)} total
                    </p>
                    <OrderItemsReview items={order.items} />
                    <p className="mt-4 text-right text-sm font-bold text-orange-400">{formatPrice(order.total)}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className={activeSection === 'products' ? '' : 'hidden'}>
          <div className="mb-8 grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(18rem,0.8fr)]">
            <form onSubmit={(event) => void handleCreateProduct(event)} className="card space-y-5 p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-400">Catalog</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Add a product</h2>
                <p className="mt-1 text-sm text-zinc-500">New products are saved to the shared catalog and available at checkout.</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm text-zinc-300 sm:col-span-2">
                  Product name
                  <input
                    required
                    maxLength={160}
                    value={newProductDraft.name}
                    onChange={(event) => setNewProductDraft((draft) => ({ ...draft, name: event.target.value }))}
                    className="mt-1 w-full rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
                  />
                </label>
                <div className="block text-sm text-zinc-300">
                  <label htmlFor="new-product-category">Category</label>
                  <select
                    id="new-product-category"
                    value={newProductDraft.category}
                    onChange={(event) => setNewProductDraft((draft) => ({ ...draft, category: event.target.value }))}
                    className="mt-1 w-full rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
                  >
                    {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                </div>
                <label className="block text-sm text-zinc-300">
                  Stock quantity
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={newProductDraft.stockQuantity}
                    onChange={(event) => setNewProductDraft((draft) => ({ ...draft, stockQuantity: event.target.value }))}
                    className="mt-1 w-full rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
                  />
                </label>
                <label className="block text-sm text-zinc-300">
                  Default package size
                  <input
                    required
                    maxLength={40}
                    value={newProductDraft.weight}
                    onChange={(event) => setNewProductDraft((draft) => ({ ...draft, weight: event.target.value }))}
                    className="mt-1 w-full rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
                  />
                </label>
                <label className="block text-sm text-zinc-300">
                  Default price (RWF)
                  <input
                    required
                    type="number"
                    min="0"
                    step="1"
                    value={newProductDraft.price}
                    onChange={(event) => setNewProductDraft((draft) => ({ ...draft, price: event.target.value }))}
                    className="mt-1 w-full rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
                  />
                </label>
                <label className="block text-sm text-zinc-300 sm:col-span-2">
                  Available flavors
                  <input
                    maxLength={500}
                    placeholder="Chocolate, Vanilla, ..."
                    value={newProductDraft.flavors}
                    onChange={(event) => setNewProductDraft((draft) => ({ ...draft, flavors: event.target.value }))}
                    className="mt-1 w-full rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
                  />
                </label>
                <label className="block text-sm text-zinc-300 sm:col-span-2">
                  Image URL
                  <input
                    type="url"
                    placeholder="Optional — upload an image after creating"
                    value={newProductDraft.image}
                    onChange={(event) => setNewProductDraft((draft) => ({ ...draft, image: event.target.value }))}
                    className="mt-1 w-full rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
                  />
                </label>
                <label className="block text-sm text-zinc-300 sm:col-span-2">
                  Description
                  <textarea
                    rows={3}
                    maxLength={1200}
                    value={newProductDraft.description}
                    onChange={(event) => setNewProductDraft((draft) => ({ ...draft, description: event.target.value }))}
                    className="mt-1 w-full rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-white"
                  />
                </label>
              </div>

              <div className="rounded-sm border border-zinc-800 bg-zinc-900/50 p-4">
                <label htmlFor="new-category-name" className="block text-xs font-semibold text-zinc-300">
                  Add a category
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="new-category-name"
                    maxLength={60}
                    value={newCategoryName}
                    onChange={(event) => setNewCategoryName(event.target.value)}
                    placeholder="e.g. Vitamins"
                    className="min-w-0 flex-1 rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
                  />
                  <button
                    type="button"
                    disabled={creatingCategory || !newCategoryName.trim() || !isSupabaseConfigured}
                    onClick={() => void handleCreateCategory()}
                    className="btn-outline px-3 py-2 text-xs disabled:opacity-50"
                  >
                    {creatingCategory ? 'Adding…' : 'Add category'}
                  </button>
                </div>
                <p className="mt-2 text-xs text-zinc-500">The new category will be saved and selected for this product.</p>
              </div>

              <div className="border-t border-zinc-800 pt-4">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-white">More package choices</h3>
                    <p className="mt-1 text-xs text-zinc-500">Each size gets its own price.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNewProductVariants((variants) => [...variants, { weight: '', price: '' }])}
                    className="inline-flex items-center gap-1 text-sm text-orange-400 hover:text-orange-300"
                  >
                    <Plus size={16} /> Add choice
                  </button>
                </div>
                {newProductVariants.length > 0 && (
                  <div className="space-y-2">
                    {newProductVariants.map((variant, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <input
                          aria-label={`Additional package size ${index + 1}`}
                          placeholder="e.g. 2 kg"
                          maxLength={40}
                          value={variant.weight}
                          onChange={(event) => setNewProductVariants((variants) =>
                            variants.map((item, itemIndex) => itemIndex === index ? { ...item, weight: event.target.value } : item)
                          )}
                          className="min-w-0 flex-1 rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
                        />
                        <input
                          aria-label={`Additional package price ${index + 1}`}
                          placeholder="Price (RWF)"
                          type="number"
                          min="0"
                          step="1"
                          value={variant.price}
                          onChange={(event) => setNewProductVariants((variants) =>
                            variants.map((item, itemIndex) => itemIndex === index ? { ...item, price: event.target.value } : item)
                          )}
                          className="w-32 rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
                        />
                        <button
                          type="button"
                          aria-label={`Remove additional package choice ${index + 1}`}
                          onClick={() => setNewProductVariants((variants) => variants.filter((_, itemIndex) => itemIndex !== index))}
                          className="rounded-sm p-2 text-red-400 hover:bg-zinc-900"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button type="submit" disabled={creatingProduct || !isSupabaseConfigured} className="btn-primary disabled:opacity-50">
                <Plus size={17} /> {creatingProduct ? 'Saving product…' : 'Create product'}
              </button>
            </form>

            <aside className="card h-fit overflow-hidden xl:sticky xl:top-24">
              <div className="border-b border-zinc-800 px-5 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-500">Live preview</p>
              </div>
              <img
                src={newProductDraft.image.trim() || '/images/product-placeholder.svg'}
                alt={newProductDraft.name.trim() || 'Product preview'}
                className="aspect-square w-full bg-zinc-900 object-cover"
              />
              <div className="p-5">
                <p className="text-xs uppercase tracking-wider text-orange-400">
                  {categories.find((category) => category.id === newProductDraft.category)?.name || newProductDraft.category.replace('-', ' ')}
                </p>
                <h3 className="mt-2 text-xl font-semibold text-white">{newProductDraft.name.trim() || 'Product name'}</h3>
                <p className="mt-2 line-clamp-3 min-h-12 text-sm text-zinc-400">{newProductDraft.description || 'Product details will appear here.'}</p>
                <p className="mt-4 text-lg font-bold text-orange-400">{formatPrice(Number(newProductDraft.price) || 0)}</p>
                <div className="mt-4 space-y-2 border-t border-zinc-800 pt-4 text-sm text-zinc-400">
                  <p>{newProductDraft.stockQuantity || '0'} in stock</p>
                  <ul className="space-y-1">
                    {[
                      { weight: newProductDraft.weight || 'Standard', price: Number(newProductDraft.price) || 0 },
                      ...newProductVariants
                        .filter((variant) => variant.weight.trim())
                        .map((variant) => ({ weight: variant.weight.trim(), price: Number(variant.price) || 0 })),
                    ].map((variant) => (
                      <li key={variant.weight} className="flex justify-between gap-3">
                        <span>{variant.weight}</span>
                        <span>{formatPrice(variant.price)}</span>
                      </li>
                    ))}
                  </ul>
                  <p>{newProductDraft.flavors || 'No flavor choices'}</p>
                </div>
              </div>
            </aside>
          </div>

          <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white">Manage products</h2>
              <p className="mt-1 text-sm text-zinc-500">Update stock, category, price, flavors, and product details.</p>
            </div>
            <div className="flex flex-wrap items-end gap-2">
              <label className="text-xs text-zinc-400">
                Add a category for stock
                <input
                  maxLength={60}
                  value={newCategoryName}
                  onChange={(event) => setNewCategoryName(event.target.value)}
                  placeholder="e.g. Creatine"
                  className="mt-1 block w-48 rounded-sm border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white"
                />
              </label>
              <button
                type="button"
                disabled={creatingCategory || !newCategoryName.trim() || !isSupabaseConfigured}
                onClick={() => void handleCreateStockCategory()}
                className="btn-outline px-3 py-2 text-xs disabled:opacity-50"
              >
                {creatingCategory ? 'Adding…' : 'Add category'}
              </button>
            </div>
          </div>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              {productsLoading ? (
                <p className="p-8 text-center text-zinc-400">Loading shared product updates…</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="text-zinc-500 text-xs uppercase border-b border-zinc-800">
                    <tr>
                      <th className="text-left p-4">Product</th>
                      <th className="text-left p-4">Category</th>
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
                        <td className="p-4 min-w-40">
                          <select
                            value={product.category}
                            aria-label={`${product.name} category`}
                            onChange={(event) => void saveProduct(product.id, { category: event.target.value })}
                            className="w-full rounded-sm border border-zinc-700 bg-zinc-800 px-2 py-2 text-white"
                          >
                            {!categories.some((category) => category.id === product.category) && (
                              <option value={product.category}>{product.category}</option>
                            )}
                            {categories.map((category) => (
                              <option key={category.id} value={category.id}>{category.name}</option>
                            ))}
                          </select>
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
        {activeSection === 'security' && (
          <div className="space-y-6">
            <ProfilePictureSettings />
            <PasswordSettings />
          </div>
        )}
      </div>
      </main>
    </div>
  );
}
