import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, ArrowLeft } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { DEFAULT_PAYMENT_DETAILS } from '../data/payment';
import { isSupabaseConfigured } from '../lib/supabase';

const DELIVERY_FEE = 3000;
const WHATSAPP_NUMBER = '250788293009';

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, subtotal, totalItems } = useCart();
  const { user } = useAuth();
  const { createOrder } = useOrders();
  const [deliveryDetails, setDeliveryDetails] = useState({ name: user?.name || '', phone: '', address: '' });
  const [checkoutError, setCheckoutError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [emailWarning, setEmailWarning] = useState('');
  const [savedOrderReference, setSavedOrderReference] = useState('');
  const [savedOrderWhatsAppUrl, setSavedOrderWhatsAppUrl] = useState('');

  useEffect(() => {
    if (user) {
      setDeliveryDetails((current) => ({
        ...current,
        name: current.name || user.name,
        phone: current.phone || user.phoneNumber,
        address: current.address || user.location,
      }));
    }
  }, [user]);

  const total = subtotal + DELIVERY_FEE;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-RW').format(Math.round(price)) + ' RWF';

  if (savedOrderWhatsAppUrl) {
    return (
      <div className="pt-28 min-h-screen bg-zinc-950">
        <div className="max-w-xl px-4 mx-auto sm:px-6">
          <div className="p-8 text-center card">
            <h1 className="text-3xl text-white heading-display">Order submitted</h1>
            <p className="mt-3 text-sm text-zinc-400">Order reference: {savedOrderReference}</p>
            <p role="alert" className="mt-5 text-sm text-amber-300">{emailWarning}</p>
            <p className="mt-3 text-sm text-zinc-400">
              Your order is saved in your account and visible to the store administrator.
            </p>
            <button
              type="button"
              onClick={() => window.location.assign(savedOrderWhatsAppUrl)}
              className="justify-center w-full mt-6 btn-primary"
            >
              Continue to WhatsApp
              <ArrowRight size={18} />
            </button>
            <Link to="/account" className="inline-block mt-4 text-sm text-orange-400 hover:text-orange-300">
              View your order inbox
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleCheckout = async () => {
    const name = deliveryDetails.name.trim();
    const phone = deliveryDetails.phone.trim();
    const address = deliveryDetails.address.trim();
    if (!name || !phone || !address) {
      setCheckoutError('Enter your name, phone number, and delivery address to continue.');
      return;
    }
    if (user && !isSupabaseConfigured) {
      setCheckoutError('Order saving is unavailable until Supabase is configured.');
      return;
    }

    setSubmitting(true);
    setCheckoutError('');
    try {
      let orderReference = '';
      let orderEmailWarning: string | null = null;
      if (user) {
        const result = await createOrder({
          userId: user.id,
          customerName: name,
          customerPhone: phone,
          deliveryAddress: address,
          paymentDetails: DEFAULT_PAYMENT_DETAILS,
          items,
          subtotal,
          deliveryFee: DELIVERY_FEE,
          total,
        });
        orderReference = result.order.id;
        orderEmailWarning = result.emailWarning;
      }

      const orderLines = items.map((item) => {
        const options = [item.selection.flavor, item.selection.size].filter(Boolean).join(', ');
        const itemTotal = formatPrice(item.product.price * item.quantity);

        return `• ${item.product.name}${options ? ` (${options})` : ''}\n  Qty: ${item.quantity} × ${formatPrice(item.product.price)} = ${itemTotal}`;
      });

      const message = [
        'Hello Kigali Protein Store, I would like to place this order:',
        ...(orderReference ? [`Order reference: ${orderReference}`] : []),
        `Customer: ${name}`,
        `Phone: ${phone}`,
        `Delivery address: ${address}`,
        '',
        ...orderLines,
        '',
        `Total items: ${totalItems}`,
        `Subtotal: ${formatPrice(subtotal)}`,
        `Delivery: ${formatPrice(DELIVERY_FEE)}`,
        `Order total: ${formatPrice(total)}`,
        '',
        'Please confirm availability and delivery details.',
      ].join('\n');

      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      clearCart();
      if (orderEmailWarning) {
        setEmailWarning(orderEmailWarning);
        setSavedOrderReference(orderReference);
        setSavedOrderWhatsAppUrl(whatsappUrl);
        return;
      }
      window.location.assign(whatsappUrl);
    } catch (error) {
      setCheckoutError(error instanceof Error ? error.message : 'Unable to save this order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="pt-20 min-h-screen bg-zinc-950 justify-center flex items-center">
        <div className="text-center max-w-md">
          <ShoppingBag size={64} className="mb-6 text-zinc-700 mx-auto" />
          <h2 className="mb-3 text-white text-2xl font-bold">Your cart is empty</h2>
          <p className="mb-8 text-zinc-400">
            Looks like you haven't added any products yet. Browse our collection to get started.
          </p>
          <Link to="/products" className="btn-primary">
            <ArrowLeft size={16} />
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-zinc-950">
      <div className="bg-zinc-900 border-b border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="section-subtitle">Your Selection</p>
          <h1 className="heading-display text-5xl text-white">
            Shopping Cart ({totalItems})
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="hidden md:grid grid-cols-12 gap-4 px-4 text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">
              <div className="col-span-6">Product</div>
              <div className="col-span-2 text-center">Price</div>
              <div className="col-span-2 text-center">Quantity</div>
              <div className="col-span-2 text-center">Subtotal</div>
            </div>

            {items.map((item) => {
              const sameProductQuantity = items
                .filter((cartItem) => cartItem.product.id === item.product.id)
                .reduce((sum, cartItem) => sum + cartItem.quantity, 0);
              const hasStockForMore = item.product.availableOnRequest
                || item.product.stockQuantity === undefined
                || sameProductQuantity < item.product.stockQuantity;
              return (
              <div key={item.id} className="card p-4 md:p-5">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-6 flex items-center gap-4">
                    <div className="w-20 h-20 rounded-sm overflow-hidden bg-zinc-800 shrink-0">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <Link
                        to={`/products/${item.product.id}`}
                        className="text-white font-bold text-sm hover:text-orange-500 transition-colors"
                      >
                        {item.product.name}
                      </Link>
                      {item.product.badge && (
                        <span className="block text-xs text-orange-500 font-semibold mt-1">
                          {item.product.badge}
                        </span>
                      )}
                      {(item.selection.flavor || item.selection.size) && (
                        <p className="mt-1 text-xs text-zinc-400">
                          {[item.selection.flavor, item.selection.size].filter(Boolean).join(' · ')}
                        </p>
                      )}
                      {!item.product.availableOnRequest && item.product.stockQuantity !== undefined && (
                        <p className="mt-1 text-xs text-zinc-500">
                          {item.product.stockQuantity} available
                        </p>
                      )}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition-colors mt-2"
                        aria-label={`Remove ${item.product.name} from cart`}
                      >
                        <Trash2 size={12} />
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="md:col-span-2 flex items-center justify-between md:justify-center">
                    <span className="md:hidden text-xs text-zinc-500 uppercase tracking-wider">Price</span>
                    <span className="text-zinc-300 text-sm font-semibold">
                      {formatPrice(item.product.price)}
                    </span>
                  </div>

                  <div className="md:col-span-2 flex items-center justify-between md:justify-center gap-3">
                    <span className="md:hidden text-xs text-zinc-500 uppercase tracking-wider">Qty</span>
                    <div className="flex items-center border border-zinc-700 rounded-sm">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="px-3 py-2 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        aria-label={`Decrease ${item.product.name} quantity`}
                      >
                        <Minus size={14} />
                      </button>
                      <span className="px-4 py-2 text-white text-sm font-bold min-w-[40px] text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        disabled={!hasStockForMore}
                        className="px-3 py-2 text-zinc-400 hover:text-white hover:bg-zinc-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        aria-label={`Increase ${item.product.name} quantity`}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  <div className="md:col-span-2 flex items-center justify-between md:justify-center">
                    <span className="md:hidden text-xs text-zinc-500 uppercase tracking-wider">Subtotal</span>
                    <span className="text-orange-500 font-bold text-sm">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
              );
            })}

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Link to="/products" className="btn-outline">
                <ArrowLeft size={16} />
                Continue Shopping
              </Link>
              <button
                onClick={clearCart}
                className="flex items-center justify-center gap-2 text-red-400 hover:text-red-300 border border-red-500/30 hover:border-red-400 px-4 py-3 rounded-sm text-sm font-semibold uppercase tracking-wider transition-all duration-200"
              >
                <Trash2 size={16} />
                Clear Cart
              </button>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h2 className="text-white font-bold text-lg uppercase tracking-wider mb-6 border-b border-zinc-800 pb-4">
                Order Summary
              </h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Subtotal ({totalItems} items)</span>
                  <span className="text-white font-semibold">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-zinc-400">Delivery</span>
                  <span className="text-white font-semibold">{formatPrice(DELIVERY_FEE)}</span>
                </div>
              </div>

              <div className="border-t border-zinc-800 pt-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-white font-bold uppercase tracking-wider">Total</span>
                  <span className="text-orange-500 font-black text-xl">{formatPrice(total)}</span>
                </div>
              </div>

              <div className="mb-5 space-y-3 border-t border-zinc-800 pt-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-white">Delivery details</h3>
                {!user && (
                  <div className="p-3 text-sm text-orange-200 border border-orange-500/30 rounded-sm bg-orange-500/5">
                    <p>You can order as a guest. Your details and cart will be sent to the store in WhatsApp; guest orders are not saved to an account.</p>
                    <Link to="/account" className="inline-block mt-2 font-semibold text-orange-400 hover:text-orange-300">
                      Sign in or create an account to track orders
                    </Link>
                  </div>
                )}
                <label className="block text-xs text-zinc-400">Full name
                  <input required value={deliveryDetails.name} onChange={(event) => setDeliveryDetails({ ...deliveryDetails, name: event.target.value })} className="w-full px-3 py-2 mt-1 text-sm text-white bg-zinc-800 border border-zinc-700 rounded-sm" placeholder="Your full name" />
                </label>
                <label className="block text-xs text-zinc-400">Phone number
                  <input required type="tel" value={deliveryDetails.phone} onChange={(event) => setDeliveryDetails({ ...deliveryDetails, phone: event.target.value })} className="w-full px-3 py-2 mt-1 text-sm text-white bg-zinc-800 border border-zinc-700 rounded-sm" placeholder="e.g. 0788 000 000" />
                </label>
                <label className="block text-xs text-zinc-400">Delivery address
                  <textarea required value={deliveryDetails.address} onChange={(event) => setDeliveryDetails({ ...deliveryDetails, address: event.target.value })} className="w-full px-3 py-2 mt-1 text-sm text-white bg-zinc-800 border border-zinc-700 rounded-sm resize-y" rows={3} placeholder="Sector, street, landmark or full address" />
                </label>
              </div>

              {checkoutError && <p role="alert" className="mb-3 text-sm text-red-400">{checkoutError}</p>}
              {user && !isSupabaseConfigured && (
                <p className="mb-3 text-xs text-orange-300">
                  Saved order checkout is unavailable until Supabase is configured. You can still place an order as a guest.
                </p>
              )}
              <button
                onClick={() => void handleCheckout()}
                className="btn-primary w-full justify-center py-4 text-base"
                disabled={(Boolean(user) && !isSupabaseConfigured) || submitting || !deliveryDetails.name.trim() || !deliveryDetails.phone.trim() || !deliveryDetails.address.trim()}
              >
                {submitting ? user ? 'Saving order…' : 'Opening WhatsApp…' : 'Order on WhatsApp'}
                <ArrowRight size={18} />
              </button>

              <div className="mt-4 text-center text-xs text-zinc-500">
                {user
                  ? 'Your order will be saved and a prepared message with your cart will open in WhatsApp.'
                  : 'A prepared message with your cart will open in WhatsApp. Review and send it to place your order.'}
                {' '}All prices are in RWF.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
