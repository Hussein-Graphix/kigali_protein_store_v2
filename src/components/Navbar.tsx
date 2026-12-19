import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, Zap, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { totalItems } = useCart();
  const { user } = useAuth();
  const { notifications } = useOrders();
  const unreadNotifications = notifications.filter((notification) => !notification.isRead).length;
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location]);

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Products' },
    { to: '/about', label: 'About' },
    { to: '/team', label: 'Our Team' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-zinc-950/95 backdrop-blur-md border-b border-zinc-800' : 'bg-transparent'
      }`}
    >
      <div className="px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
        <div className="justify-between h-16 flex items-center lg:h-20">
          <Link to="/" className="gap-2 flex items-center group">
            <img
              src="/logo_(2).png"
              alt="Me-Fit Logo"
              className="h-10 w-auto object-contain"
            />
            <span className="text-white font-bold text-xl tracking-wider heading-display">
              KIGALI <span className="text-orange-500">PROTEIN </span><span className="text-white">Store</span>
            </span>
          </Link>

          <nav className="gap-8 hidden lg:flex items-center">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `text-sm font-semibold uppercase tracking-wider transition-colors duration-200 hover:text-orange-500 ${
                    isActive ? 'text-orange-500' : 'text-zinc-300'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="gap-4 flex items-center">
            <Link
              to={user?.role === 'admin' ? '/admin' : '/account'}
              aria-label={`${user?.role === 'admin' ? 'Open admin panel' : 'Open my account'}${unreadNotifications ? `, ${unreadNotifications} unread inbox messages` : ''}`}
              className="relative inline-flex items-center gap-2 p-2 text-zinc-300 transition-colors hover:text-orange-500"
            >
              {user && (
                <span className="max-w-16 truncate text-xs font-bold text-white sm:max-w-28 sm:text-sm">
                  {user.name.trim().split(/\s+/)[0] || user.email.split('@')[0]}
                </span>
              )}
              {user?.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt=""
                  className="h-8 w-8 rounded-full border border-zinc-700 object-cover"
                />
              ) : (
                <User size={21} />
              )}
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-orange-500 px-1 text-[10px] font-bold text-white">
                  {unreadNotifications > 99 ? '99+' : unreadNotifications}
                </span>
              )}
            </Link>
            <Link
              to="/cart"
              className="p-2 text-zinc-300 relative hover:text-orange-500 transition-colors"
            >
              <ShoppingCart size={22} />
              {totalItems > 0 && (
                <span className="bg-orange-500 text-white text-xs w-5 h-5 rounded-full justify-center font-bold absolute -top-1 -right-1 flex items-center">
                  {totalItems > 99 ? '99+' : totalItems}
                </span>
              )}
            </Link>

            <Link to="/products" className="py-2 px-4 btn-primary text-xs hidden lg:flex">
              <Zap size={14} />
              Shop Now
            </Link>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 text-zinc-300 lg:hidden hover:text-orange-500 transition-colors"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <div
        className={`lg:hidden transition-all duration-300 overflow-hidden ${
          menuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-4 py-4 bg-zinc-950/98 border-t border-zinc-800 backdrop-blur-md">
          <nav className="flex-col gap-1 flex">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `px-4 py-3 text-sm font-semibold uppercase tracking-wider transition-colors rounded-sm ${
                    isActive
                      ? 'text-orange-500 bg-orange-500/10'
                      : 'text-zinc-300 hover:text-orange-500 hover:bg-zinc-800/50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
