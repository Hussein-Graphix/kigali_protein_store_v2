import { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, CheckCircle, Package, Plus, Minus } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { useCart } from '../context/CartContext';
import { getProductFlavorOptions } from '../data/products';
import StarRating from '../components/StarRating';
import ProductCard from '../components/ProductCard';

const normalizeSize = (size: number | string) =>
  String(size).toLowerCase().replace(/\s/g, '').replace('gr', 'g');

export default function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { products } = useProducts();
  const product = id ? products.find((item) => item.id === id && !item.isDeleted) : undefined;
  const flavorOptions = useMemo(
    () => (product ? getProductFlavorOptions(product) : []),
    [product]
  );
  const supportsProductOptions = Boolean(product && (
    flavorOptions.length > 0
    || product.sizeVariants?.length
    || product.category === 'mass-gainer'
    || product.category === 'whey'
  ));
  const [selectedFlavor, setSelectedFlavor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!product) return;

    const variants = product.sizeVariants || [];
    const matchingVariant = variants.find(
      (variant) => normalizeSize(variant.weight) === normalizeSize(product.weight)
    ) || variants[0];

    setSelectedFlavor(flavorOptions[0] || '');
    setSelectedSize(matchingVariant?.weight || '');
    setQuantity(1);
  }, [product, flavorOptions]);

  if (!product) {
    return (
      <div className="pt-32 min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-white text-2xl font-bold mb-4">Product not found</h2>
          <Link to="/products" className="btn-primary">
            <ArrowLeft size={16} />
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const related = products
    .filter((p) => !p.isDeleted && p.id !== product.id && (p.category === product.category || p.rating >= 4.5))
    .slice(0, 4);

  const sizeVariants = product.sizeVariants || [];
  const selectedWeight = selectedSize || String(product.weight);
  const selectedVariant = sizeVariants.find(
    (variant) => normalizeSize(variant.weight) === normalizeSize(selectedWeight)
  );
  const unitPrice = selectedVariant?.price ?? product.price;
  const totalPrice = unitPrice * quantity;
  const maxQuantity = product.availableOnRequest ? undefined : product.stockQuantity;

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-RW').format(price) + ' RWF';

  return (
    <div className="pt-20 min-h-screen bg-zinc-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-zinc-400 hover:text-orange-500 transition-colors mb-8 text-sm"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          <div className="relative">
            <div className="absolute -inset-2 bg-orange-500/5 rounded-sm blur-xl" />
            <div className="relative aspect-square rounded-sm overflow-hidden bg-zinc-900 border border-zinc-800">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {product.badge && (
                <span className="absolute top-4 left-4 bg-orange-500 text-white text-sm font-bold uppercase tracking-wider px-3 py-1">
                  {product.badge}
                </span>
              )}
            </div>
          </div>

          <div>
            <p className="section-subtitle">{product.category.replace('-', ' ')}</p>
            <h1 className="heading-display text-4xl lg:text-5xl text-white mb-3">{product.name}</h1>

            <div className="flex items-center gap-4 mb-6">
              <StarRating rating={product.rating} size={18} showCount count={product.reviewCount} />
              <span className={`text-xs font-bold uppercase px-2 py-1 rounded-sm ${product.inStock ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                {product.availableOnRequest ? 'Available on Request' : product.inStock ? 'In Stock' : 'Out of Stock'}
              </span>
              {product.stockQuantity !== undefined && !product.availableOnRequest && (
                <span className="text-xs text-zinc-400">{product.stockQuantity} available</span>
              )}
            </div>

            <div className="flex items-center gap-4 mb-6">
              <span className="text-4xl font-black text-orange-500">{formatPrice(totalPrice)}</span>
              {quantity > 1 && <span className="text-sm text-zinc-400">{formatPrice(unitPrice)} each</span>}
              {product.originalPrice && (
                <span className="text-zinc-500 line-through text-xl">
                  {formatPrice(product.originalPrice * quantity)}
                </span>
              )}
            </div>

            {sizeVariants.length <= 1 && product.weight && product.weight !== 0 && product.weight !== '0' && product.weight !== 'N/A' && (
              <p className="text-zinc-300 mb-6 flex items-center gap-2 text-sm">
                <span className="text-zinc-500">Package size:</span>
                <span className="font-semibold text-white">{sizeVariants[0]?.weight || product.weight}</span>
              </p>
            )}

            {supportsProductOptions && (
              <div className="border-y border-zinc-800 py-6 mb-8 space-y-6">
                <div>
                  <div className="flex items-center justify-between gap-4 mb-3">
                    <span className="text-sm font-bold text-white uppercase tracking-wider">Select Flavor</span>
                    <span className="text-xs text-orange-500 font-semibold">{selectedFlavor}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {flavorOptions.map((flavor) => (
                      <button
                        key={flavor}
                        type="button"
                        onClick={() => setSelectedFlavor(flavor)}
                        aria-pressed={selectedFlavor === flavor}
                        className={`px-3 py-2 border text-xs font-semibold transition-colors ${
                          selectedFlavor === flavor
                            ? 'bg-orange-500 border-orange-500 text-white'
                            : 'border-zinc-700 text-zinc-300 hover:border-orange-500 hover:text-white'
                        }`}
                      >
                        {flavor}
                      </button>
                    ))}
                  </div>
                </div>

                {sizeVariants.length > 1 && (
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-3">
                      <span className="text-sm font-bold text-white uppercase tracking-wider">Select Size</span>
                      <span className="text-xs text-orange-500 font-semibold">{selectedWeight}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {sizeVariants.map((variant) => (
                        <button
                          key={variant.weight}
                          type="button"
                          onClick={() => setSelectedSize(variant.weight)}
                          aria-pressed={normalizeSize(selectedWeight) === normalizeSize(variant.weight)}
                          className={`px-3 py-2 border text-xs font-semibold transition-colors ${
                            normalizeSize(selectedWeight) === normalizeSize(variant.weight)
                              ? 'bg-orange-500 border-orange-500 text-white'
                              : 'border-zinc-700 text-zinc-300 hover:border-orange-500 hover:text-white'
                          }`}
                        >
                          {variant.weight}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <p className="text-zinc-300 leading-relaxed mb-8">{product.description}</p>

            <div className="flex items-center justify-between sm:justify-start gap-5 mb-6">
              <span className="text-sm font-bold text-white uppercase tracking-wider">Quantity</span>
              <div className="flex items-center border border-zinc-700 rounded-sm">
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  disabled={quantity <= 1}
                  className="px-3 py-2 text-zinc-400 hover:text-white hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>
                <span className="px-4 py-2 text-white text-sm font-bold min-w-[44px] text-center" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((current) => Math.min(maxQuantity ?? current + 1, current + 1))}
                  disabled={maxQuantity !== undefined && quantity >= maxQuantity}
                  className="px-3 py-2 text-zinc-400 hover:text-white hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed"
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>
              </div>
              <span className="text-sm text-zinc-400">Total: {formatPrice(totalPrice)}</span>
            </div>

            {product.inStock && (
              <div className="flex flex-wrap gap-4 mb-10">
                <button
                  onClick={() => addItem(
                    { ...product, price: unitPrice, weight: selectedWeight || product.weight },
                    {
                      ...(selectedFlavor ? { flavor: selectedFlavor } : {}),
                      ...(sizeVariants.length ? { size: selectedWeight || undefined } : {}),
                    },
                    quantity
                  )}
                  className="btn-primary flex-1 sm:flex-none py-4 px-8 text-base justify-center"
                >
                  <ShoppingCart size={18} />
                  Add to Cart
                </button>
                <Link to="/cart" className="btn-outline flex-1 sm:flex-none py-4 px-8 text-base justify-center">
                  <Package size={18} />
                  View Cart
                </Link>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="card p-5">
                <h3 className="text-white font-bold uppercase tracking-wider text-sm mb-4 flex items-center gap-2">
                  <CheckCircle size={16} className="text-orange-500" />
                  Health Benefits
                </h3>
                <ul className="space-y-2">
                  {product.benefits.slice(0, 6).map((benefit, i) => (
                    <li key={i} className="flex items-start gap-2 text-zinc-400 text-sm">
                      <span className="w-1.5 h-1.5 bg-orange-500 rounded-full mt-1.5 shrink-0" />
                      {benefit}
                    </li>
                  ))}
                  {product.benefits.length > 6 && (
                    <li className="text-orange-500 text-xs font-semibold">
                      +{product.benefits.length - 6} more benefits
                    </li>
                  )}
                </ul>
              </div>

              <div className="card p-5">
                <h3 className="text-white font-bold uppercase tracking-wider text-sm mb-4 flex items-center gap-2">
                  <Package size={16} className="text-orange-500" />
                  Key Ingredients
                </h3>
                <ul className="space-y-2">
                  {product.ingredients.map((ingredient, i) => (
                    <li key={i} className="flex items-start gap-2 text-zinc-400 text-sm">
                      <span className="w-1.5 h-1.5 bg-orange-500/60 rounded-full mt-1.5 shrink-0" />
                      {ingredient}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {product.benefits.length > 6 && (
          <div className="mt-16 card p-8">
            <h2 className="text-white font-bold text-xl uppercase tracking-wider mb-6">
              All Health Benefits
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {product.benefits.map((benefit, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle size={16} className="text-orange-500 mt-0.5 shrink-0" />
                  <span className="text-zinc-300 text-sm">{benefit}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {related.length > 0 && (
          <div className="mt-24">
            <div className="mb-8">
              <p className="section-subtitle">You May Also Like</p>
              <h2 className="section-title text-white">Related Products</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
