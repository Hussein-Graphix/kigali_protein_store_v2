import { FormEvent, useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bell,
  LayoutDashboard,
  LogIn,
  LogOut,
  MessageCircle,
  Package,
  PackageCheck,
  Save,
  ShieldCheck,
  UserRound,
  UserPlus,
} from 'lucide-react';
import OrderInbox from '../components/OrderInbox';
import OrderItemsReview from '../components/OrderItemsReview';
import PasswordField from '../components/PasswordField';
import PasswordSettings from '../components/PasswordSettings';
import ProfilePictureSettings from '../components/ProfilePictureSettings';
import SupportInbox from '../components/SupportInbox';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { isSupabaseConfigured } from '../lib/supabase';

const formatPrice = (price: number) => `${new Intl.NumberFormat('en-RW').format(Math.round(price))} RWF`;

type CustomerSection = 'overview' | 'orders' | 'inbox' | 'messages' | 'account' | 'security';

const customerSections: { id: CustomerSection; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'orders', label: 'My orders', icon: Package },
  { id: 'inbox', label: 'Inbox', icon: Bell },
  { id: 'messages', label: 'Store messages', icon: MessageCircle },
  { id: 'account', label: 'Account details', icon: UserRound },
  { id: 'security', label: 'Security', icon: ShieldCheck },
];

export default function AccountPage() {
  const {
    user,
    loading: authLoading,
    error: authError,
    login,
    register,
    requestPasswordReset,
    updatePassword,
    updateProfile,
    logout,
  } = useAuth();
  const { orders, notifications, loading: ordersLoading, error: ordersError } = useOrders();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [resetError, setResetError] = useState('');
  const [searchParams, setSearchParams] = useSearchParams();
  const isPasswordRecovery = searchParams.get('resetPassword') === 'true';
  const [settings, setSettings] = useState({ name: '', phoneNumber: '', location: '', emailNotifications: false });
  const [settingsSubmitting, setSettingsSubmitting] = useState(false);
  const [settingsError, setSettingsError] = useState('');
  const [settingsNotice, setSettingsNotice] = useState('');
  const [activeSection, setActiveSection] = useState<CustomerSection>('overview');
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    setSettings({
      name: user.name,
      phoneNumber: user.phoneNumber,
      location: user.location,
      emailNotifications: user.emailNotifications,
    });
  }, [user]);

  if (authLoading) {
    return <div className="min-h-screen bg-zinc-950 pt-32 text-center text-zinc-400">Loading account…</div>;
  }

  if (user?.role === 'admin' && !isPasswordRecovery) return <Navigate to="/admin" replace />;

  const customerOrders = orders.filter((order) => order.userId === user?.id);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '');
    const password = String(form.get('password') || '');
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      const result = mode === 'forgot'
        ? await requestPasswordReset(email)
        : mode === 'login'
          ? await login(email, password)
          : await register(String(form.get('name') || ''), email, password);
      if (!result.success) {
        setError(result.message || 'Please try again.');
      } else if (result.message) {
        setNotice(result.message);
      } else {
        navigate('/account');
      }
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to submit your account request.');
    } finally {
      setSubmitting(false);
    }
  };

  const submitPasswordReset = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get('password') || '');
    const confirmation = String(form.get('confirmation') || '');
    setResetError('');
    setNotice('');
    if (password !== confirmation) {
      setResetError('The new passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await updatePassword(password);
      if (!result.success) {
        setResetError(result.message || 'Unable to reset your password.');
        return;
      }
      setSearchParams({}, { replace: true });
      setMode('login');
      setNotice('Your password has been reset.');
    } catch (resetSubmitError) {
      setResetError(resetSubmitError instanceof Error ? resetSubmitError.message : 'Unable to reset your password.');
    } finally {
      setSubmitting(false);
    }
  };

  if (isPasswordRecovery) {
    return (
      <div className="min-h-screen bg-zinc-950 pt-28 pb-16">
        <div className="max-w-md px-4 mx-auto sm:px-6">
          <div className="p-6 card sm:p-8">
            <p className="section-subtitle">Account recovery</p>
            <h1 className="mt-2 text-3xl text-white heading-display">Choose a new password</h1>
            <p className="mt-3 text-sm text-zinc-400">Set a new password for your customer or admin account.</p>
            <form onSubmit={(event) => void submitPasswordReset(event)} className="mt-6 space-y-4">
              <label className="block text-sm text-zinc-300">
                New password
                <PasswordField required minLength={6} name="password" autoComplete="new-password" className="mt-1" />
              </label>
              <label className="block text-sm text-zinc-300">
                Confirm new password
                <PasswordField required minLength={6} name="confirmation" autoComplete="new-password" className="mt-1" />
              </label>
              {resetError && <p role="alert" className="text-sm text-red-400">{resetError}</p>}
              <button disabled={submitting} className="w-full btn-primary justify-center disabled:opacity-60">
                {submitting ? 'Updating…' : 'Reset password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (user) {
    const saveSettings = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setSettingsSubmitting(true);
      setSettingsError('');
      setSettingsNotice('');
      try {
        const result = await updateProfile(settings);
        if (!result.success) {
          setSettingsError(result.message || 'Unable to save your account settings.');
        } else {
          setSettingsNotice('Your account settings have been updated.');
        }
      } catch (saveError) {
        setSettingsError(saveError instanceof Error ? saveError.message : 'Unable to save your account settings.');
      } finally {
        setSettingsSubmitting(false);
      }
    };

    const handleLogout = async () => {
      const result = await logout();
      if (!result.success) setError(result.message || 'Unable to sign out.');
    };

    const pendingOrderCount = customerOrders.filter((order) => order.status === 'Pending approval').length;
    const unreadCount = notifications.filter((notification) => !notification.isRead).length;

    return (
      <div className="min-h-screen bg-zinc-950 pt-36 pb-16 lg:pt-28">
        <aside className="fixed inset-x-0 top-20 z-30 border-b border-zinc-800 bg-zinc-950/95 p-3 backdrop-blur lg:inset-y-20 lg:right-auto lg:w-64 lg:border-b-0 lg:border-r lg:p-5">
          <div className="mb-8 hidden lg:block">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-400">Customer account</p>
            <p className="mt-2 text-sm text-zinc-500">Your orders and settings</p>
          </div>
          <nav aria-label="Account sections" className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {customerSections.map(({ id, label, icon: Icon }) => (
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
                {id === 'inbox' && unreadCount > 0 && (
                  <span className="ml-auto rounded-full bg-orange-500 px-2 py-0.5 text-[10px] font-bold text-white">
                    {unreadCount}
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
              <p className="section-subtitle">{customerSections.find((section) => section.id === activeSection)?.label || 'My account'}</p>
              <h1 className="text-4xl text-white heading-display">Hello, {user.name}</h1>
              <p className="mt-2 text-zinc-400">Your account, orders, and preferences.</p>
            </div>
            <button onClick={() => void handleLogout()} className="btn-outline lg:hidden">
              <LogOut size={16} /> Sign out
            </button>
          </div>
          {error && <p role="alert" className="mb-5 text-sm text-red-400">{error}</p>}
          {ordersError && <p role="alert" className="mb-5 text-sm text-red-400">{ordersError}</p>}

          {activeSection === 'overview' && (
            <section aria-label="Account overview" className="mb-8 grid gap-4 sm:grid-cols-3">
              {[
                { label: 'Total orders', value: ordersLoading ? '—' : customerOrders.length },
                { label: 'Awaiting approval', value: ordersLoading ? '—' : pendingOrderCount },
                { label: 'Unread order updates', value: ordersLoading ? '—' : unreadCount },
              ].map((stat) => (
                <article key={stat.label} className="card p-5">
                  <p className="text-sm text-zinc-500">{stat.label}</p>
                  <p className="mt-2 text-3xl font-semibold text-white">{stat.value}</p>
                </article>
              ))}
              <div className="card flex flex-wrap items-center justify-between gap-4 p-5 sm:col-span-3">
                <div>
                  <h2 className="font-semibold text-white">Looking for something?</h2>
                  <p className="mt-1 text-sm text-zinc-500">Browse the catalog and place your next order.</p>
                </div>
                <Link to="/products" className="btn-primary">Browse products</Link>
              </div>
            </section>
          )}

          <section className={`p-6 mb-10 card ${activeSection === 'account' ? '' : 'hidden'}`}>
            <h2 className="text-xl font-bold text-white">Account settings</h2>
            <p className="mt-1 mb-5 text-sm text-zinc-400">{user.email}</p>
            {!user.profileSettingsAvailable ? (
              <p role="alert" className="text-sm text-amber-300">
                Your account is signed in, but this Supabase project is missing the database update required for
                phone and email settings. In the Supabase Dashboard, open SQL Editor and run:
                <code className="block mt-2">supabase/migrations/20261217020000_profile_settings_and_admin_directory.sql</code>
                <span className="block mt-2">After it succeeds, reload this page. See <code>supabase/README.md</code> for setup details.</span>
              </p>
            ) : (
              <form onSubmit={(event) => void saveSettings(event)} className="space-y-4">
                <label className="block text-sm text-zinc-300">
                  Full name
                  <input
                    required
                    maxLength={120}
                    value={settings.name}
                    onChange={(event) => setSettings({ ...settings, name: event.target.value })}
                    className="w-full px-3 py-3 mt-1 text-white bg-zinc-800 border border-zinc-700 rounded-sm"
                  />
                </label>
                <label className="block text-sm text-zinc-300">
                  Phone number
                  <input
                    type="tel"
                    maxLength={40}
                    value={settings.phoneNumber}
                    onChange={(event) => setSettings({ ...settings, phoneNumber: event.target.value })}
                    placeholder="Add a contact number"
                    className="w-full px-3 py-3 mt-1 text-white bg-zinc-800 border border-zinc-700 rounded-sm"
                  />
                </label>
                <label className="block text-sm text-zinc-300">
                  Location / delivery address
                  <textarea
                    maxLength={240}
                    rows={2}
                    value={settings.location}
                    disabled={!user.locationAvailable}
                    onChange={(event) => setSettings({ ...settings, location: event.target.value })}
                    placeholder={user.locationAvailable ? 'Add your area or delivery address' : 'Apply the profile location migration to enable this field'}
                    className="w-full px-3 py-3 mt-1 text-white bg-zinc-800 border border-zinc-700 rounded-sm disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </label>
                {!user.locationAvailable && (
                  <p role="status" className="text-sm text-amber-300">
                    Apply <code className="mx-1">20261217030000_profile_location.sql</code> in the Supabase SQL Editor to enable saved delivery locations.
                  </p>
                )}
                <label className="flex items-start gap-3 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={settings.emailNotifications}
                    onChange={(event) => setSettings({ ...settings, emailNotifications: event.target.checked })}
                    className="mt-1 accent-orange-500"
                  />
                  <span>
                    <span className="flex items-center gap-2 font-semibold text-white"><Bell size={15} /> Email me when an administrator updates my order</span>
                    <span className="block mt-1 text-xs text-zinc-500">Order approval emails are optional. In-app inbox updates remain enabled.</span>
                  </span>
                </label>
                {settingsError && <p role="alert" className="text-sm text-red-400">{settingsError}</p>}
                {settingsNotice && <p role="status" className="text-sm text-green-400">{settingsNotice}</p>}
                <button
                  type="submit"
                  disabled={settingsSubmitting}
                  className="btn-primary disabled:opacity-60"
                >
                  <Save size={16} />
                  {settingsSubmitting ? 'Saving…' : 'Save settings'}
                </button>
              </form>
            )}
          </section>

          <div className={`mb-10 ${activeSection === 'account' ? '' : 'hidden'}`}>
            <ProfilePictureSettings />
          </div>

          {activeSection === 'security' && <PasswordSettings />}

          {activeSection === 'inbox' && <OrderInbox />}
          {activeSection === 'messages' && <SupportInbox />}

          <section className={activeSection === 'orders' ? '' : 'hidden'}>
          {ordersLoading ? (
            <div className="p-8 text-center card text-zinc-400">Loading your orders…</div>
          ) : customerOrders.length === 0 ? (
            <div className="p-8 text-center card">
              <PackageCheck className="mx-auto text-zinc-600" size={40} />
              <h2 className="mt-4 text-xl font-bold text-white">No orders yet</h2>
              <p className="mt-2 text-zinc-400">Your submitted orders will appear here.</p>
              <Link to="/products" className="mt-6 btn-primary">Browse products</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {customerOrders.map((order) => (
                <article key={order.id} className="p-5 card">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold tracking-wider text-orange-500 uppercase">Order {order.id}</p>
                      <p className="mt-1 text-sm text-zinc-400">{new Date(order.createdAt).toLocaleString('en-RW')}</p>
                    </div>
                    <span className={`px-3 py-1 text-xs font-bold uppercase ${order.status === 'Approved' ? 'bg-green-500/15 text-green-400' : 'bg-orange-500/15 text-orange-400'}`}>
                      {order.status}
                    </span>
                  </div>
                  <div className="mt-5 border-t border-zinc-800 pt-4">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">Order items</p>
                    <OrderItemsReview items={order.items} />
                  </div>
                  <div className="flex justify-between pt-4 mt-4 font-bold text-white border-t border-zinc-800">
                    <span>Total (delivery included)</span><span className="text-orange-500">{formatPrice(order.total)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
          </section>
        </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 pt-28 pb-16">
      <div className="max-w-md px-4 mx-auto sm:px-6">
        <div className="p-6 card sm:p-8">
          <p className="section-subtitle">Customer account</p>
          <h1 className="mt-2 text-3xl text-white heading-display">
            {mode === 'login' ? 'Welcome back' : mode === 'register' ? 'Create your account' : 'Reset your password'}
          </h1>
          <p className="mt-3 text-sm text-zinc-400">
            {mode === 'forgot' ? 'We will email you a secure password reset link.' : 'Sign in to submit and track your orders.'}
          </p>
          {authError && <p role="alert" className="mt-4 text-sm text-red-400">{authError}</p>}
          {authError && <p role="alert" className="mt-4 text-sm text-red-400">{authError}</p>}
          {!isSupabaseConfigured && (
            <p role="alert" className="mt-4 text-sm text-orange-300">
              Shared sign-in is not configured. Set up Supabase using <code>supabase/README.md</code> before signing in.
            </p>
          )}
          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === 'register' && <label className="block text-sm text-zinc-300">Full name<input required name="name" className="w-full px-3 py-3 mt-1 text-white bg-zinc-800 border border-zinc-700 rounded-sm" /></label>}
            <label className="block text-sm text-zinc-300">Email<input required type="email" name="email" className="w-full px-3 py-3 mt-1 text-white bg-zinc-800 border border-zinc-700 rounded-sm" /></label>
            {mode !== 'forgot' && (
              <label className="block text-sm text-zinc-300">
                Password
                <PasswordField required minLength={6} name="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className="mt-1" />
              </label>
            )}
            {error && <p className="text-sm text-red-400">{error}</p>}
            {notice && <p role="status" className="text-sm text-green-400">{notice}</p>}
            <button disabled={submitting} className="w-full btn-primary justify-center disabled:opacity-60">
              {mode === 'login' ? <LogIn size={17} /> : mode === 'register' ? <UserPlus size={17} /> : null}
              {submitting ? 'Please wait…' : mode === 'login' ? 'Sign in' : mode === 'register' ? 'Create account' : 'Send reset link'}
            </button>
          </form>
          {mode === 'login' && (
            <button onClick={() => { setMode('forgot'); setError(''); setNotice(''); }} className="w-full mt-4 text-sm text-zinc-400 hover:text-white">
              Forgot password?
            </button>
          )}
          <button
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setError('');
              setNotice('');
            }}
            className="w-full mt-5 text-sm text-orange-500 hover:text-orange-400"
          >
            {mode === 'register'
              ? 'Already have an account? Sign in'
              : mode === 'forgot'
                ? 'Back to sign in'
                : 'New here? Create an account'}
          </button>
        </div>
      </div>
    </div>
  );
}
