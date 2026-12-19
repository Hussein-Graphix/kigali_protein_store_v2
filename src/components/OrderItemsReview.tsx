import type { Order } from '../context/OrderContext';

const formatPrice = (price: number) =>
  `${new Intl.NumberFormat('en-RW').format(Math.round(price))} RWF`;

export default function OrderItemsReview({ items }: { items: Order['items'] }) {
  if (items.length === 0) {
    return <p className="text-sm text-zinc-500">This order has no item details.</p>;
  }

  return (
    <ul className="space-y-3">
      {items.map((item) => {
        const selectedWeight = item.selection.size || String(item.product.weight || '');
        const options = [selectedWeight, item.selection.flavor].filter(Boolean);

        return (
          <li key={item.id} className="flex items-center gap-3 rounded-sm bg-zinc-900/70 p-3">
            <img
              src={item.product.image}
              alt={item.product.name}
              className="h-16 w-16 shrink-0 rounded-sm bg-zinc-800 object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-white">{item.product.name}</p>
              {options.length > 0 && <p className="mt-1 text-xs text-zinc-400">{options.join(' · ')}</p>}
              <p className="mt-1 text-xs text-zinc-300">
                Quantity: <span className="font-semibold text-white">{item.quantity}</span>
                {' · '}{formatPrice(item.product.price)} each
              </p>
            </div>
            <p className="shrink-0 text-right text-sm font-semibold text-orange-400">
              {formatPrice(item.product.price * item.quantity)}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
