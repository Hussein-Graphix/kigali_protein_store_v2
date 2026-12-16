import { FormEvent, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { LogIn, PackageCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';

const formatPrice = (price: number) => `${new Intl.NumberFormat('en-RW').format(Math.round(price))} RWF`;

export default function AccountPage() {
  const { user, login, register, logout } = useAuth();
  const { orders } = useOrders();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  if (user?.role === 'admin') return <Navigate to="/admin" replace />;

  const customerOrders = orders.filter((order) => order.userId === user?.id);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '');
    const password = String(form.get('password') || '');
    const result = mode === 'login'
      ? login(email, password)
      : register(String(form.get('name') || ''), email, password);
    if (!result.success) {
      setError(result.message || 'Please try again.');
      return;
    }
    navigate('/account');
  };

  if (user) {
    return (
      <div className="min-h-screen bg-zinc-950 pt-28 pb-16">
        <div className="max-w-5xl px-4 mx-auto sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="section-subtitle">My account</p>
              <h1 className="text-4xl text-white heading-display">Hello, {user.name}</h1>
              <p className="mt-2 text-zinc-400">Track your order approvals here.</p>
            </div>
            <button onClick={logout} className="btn-outline">Sign out</button>
          </div>

          {customerOrders.length === 0 ? (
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
                  <ul className="mt-5 space-y-2 border-t border-zinc-800 pt-4 text-sm text-zinc-300">
                    {order.items.map((item) => (
                      <li key={item.id} className="flex justify-between gap-4">
                        <span>{item.product.name}{item.selection.size ? ` · ${item.selection.size}` : ''}{item.selection.flavor ? ` · ${item.selection.flavor}` : ''} × {item.quantity}</span>
                        <span>{formatPrice(item.product.price * item.quantity)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex justify-between pt-4 mt-4 font-bold text-white border-t border-zinc-800">
                    <span>Total (delivery included)</span><span className="text-orange-500">{formatPrice(order.total)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 pt-28 pb-16">
      <div className="max-w-md px-4 mx-auto sm:px-6">
        <div className="p-6 card sm:p-8">
          <p className="section-subtitle">Customer account</p>
          <h1 className="mt-2 text-3xl text-white heading-display">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
          <p className="mt-3 text-sm text-zinc-400">Sign in to submit and track your orders.</p>
          <form onSubmit={submit} className="mt-6 space-y-4">
            {mode === 'register' && <label className="block text-sm text-zinc-300">Full name<input required name="name" className="w-full px-3 py-3 mt-1 text-white bg-zinc-800 border border-zinc-700 rounded-sm" /></label>}
            <label className="block text-sm text-zinc-300">Email<input required type="email" name="email" className="w-full px-3 py-3 mt-1 text-white bg-zinc-800 border border-zinc-700 rounded-sm" /></label>
            <label className="block text-sm text-zinc-300">Password<input required minLength={6} type="password" name="password" className="w-full px-3 py-3 mt-1 text-white bg-zinc-800 border border-zinc-700 rounded-sm" /></label>
            {error && <p className="text-sm text-red-400">{error}</p>}
            <button className="w-full btn-primary justify-center">{mode === 'login' ? <LogIn size={17} /> : <UserPlus size={17} />}{mode === 'login' ? 'Sign in' : 'Create account'}</button>
          </form>
          <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} className="w-full mt-5 text-sm text-orange-500 hover:text-orange-400">
            {mode === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}
