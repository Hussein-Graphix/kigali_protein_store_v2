import { Link } from 'react-router-dom';
import { ShoppingCart, Eye } from 'lucide-react';
import { getProductFlavorOptions, type Product } from '../data/products';
import { useCart } from '../context/CartContext';
import StarRating from './StarRating';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-RW').format(price) + ' RWF';

  const addProductToCart = () => {
    const flavor = getProductFlavorOptions(product)[0];
    const selection = flavor ? { flavor } : {};
    const normalizeSize = (size: string | number) =>
      String(size).toLowerCase().replace(/\s/g, '').replace('gr', 'g');
    const selectedVariant = product.sizeVariants?.find(
      (variant) => normalizeSize(variant.weight) === normalizeSize(product.weight)
    ) || product.sizeVariants?.[0];

    if (!selectedVariant) {
      addItem(product, selection);
      return;
    }

    addItem(
      { ...product, price: selectedVariant.price, weight: selectedVariant.weight },
      { ...selection, size: selectedVariant.weight }
    );
  };

  return (
    <div className="card group overflow-hidden hover:border-orange-500/30 transition-all duration-300">
      <div className="relative overflow-hidden aspect-square bg-zinc-800">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {product.badge && (
          <span className="absolute top-3 left-3 bg-orange-500 text-white text-xs font-bold uppercase tracking-wider px-2 py-1">
            {product.badge}
          </span>
        )}
        {product.availableOnRequest && (
          <span className="absolute top-3 right-3 bg-orange-500/90 text-white text-[10px] font-bold uppercase tracking-wider px-2 py-1">
            On Request
          </span>
        )}
        {!product.inStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="text-white font-bold uppercase tracking-wider">Out of Stock</span>
          </div>
        )}

        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <Link
            to={`/products/${product.id}`}
            className="w-10 h-10 bg-white text-zinc-900 rounded-sm flex items-center justify-center hover:bg-orange-500 hover:text-white transition-colors"
            title="View details"
          >
            <Eye size={18} />
          </Link>
          {product.inStock && (
            <button
              onClick={addProductToCart}
              className="w-10 h-10 bg-orange-500 text-white rounded-sm flex items-center justify-center hover:bg-orange-400 transition-colors"
              title="Add to cart"
            >
              <ShoppingCart size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="p-4">
        <Link to={`/products/${product.id}`}>
          <h3 className="font-bold text-white text-sm mb-1 hover:text-orange-500 transition-colors line-clamp-2 leading-snug">
            {product.name}
          </h3>
        </Link>

        <StarRating rating={product.rating} size={12} showCount count={product.reviewCount} />

        <div className="flex items-center justify-between mt-3">
          <div>
            <span className="text-orange-500 font-bold">{formatPrice(product.price)}</span>
            {product.originalPrice && (
              <span className="text-zinc-500 text-xs line-through ml-2">
                {formatPrice(product.originalPrice)}
              </span>
            )}

            {product.weight && product.weight !== 0 && product.weight !== '0' && product.weight !== 'N/A' && (
              <div className="text-zinc-500 text-xs mt-1">
                Weight: <span className="text-zinc-400">{product.weight}</span>
              </div>
            )}
            {product.availableOnRequest ? (
              <div className="text-orange-400 text-xs mt-1">Available on request</div>
            ) : product.stockQuantity !== undefined && (
              <div className={`text-xs mt-1 ${product.stockQuantity > 0 ? 'text-green-400' : 'text-red-400'}`}>
                Available: {product.stockQuantity}
              </div>
            )}
          </div>

          {product.inStock && (
            <button
              onClick={addProductToCart}
              className="text-xs bg-zinc-800 hover:bg-orange-500 text-zinc-300 hover:text-white px-3 py-1.5 rounded-sm uppercase tracking-wider font-semibold transition-all duration-200"
            >
              Add
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
