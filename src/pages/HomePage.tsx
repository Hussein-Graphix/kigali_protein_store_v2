import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Zap, Shield, Award, ChevronRight, Quote, X } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import { testimonials } from '../data/testimonials';
import ProductCard from '../components/ProductCard';
import StarRating from '../components/StarRating';
import { useCart } from '../context/CartContext';

const galleryImages = [
  '/images/APPLIED_BEEF-XP_BLACKCURRANT_MILLIONS_1_8KG_1_1771593757_1.webp',
  '/images/critical oats.webp',
  '/images/gibbons whey.jpg',
  '/images/hydration.jpg',
  '/images/d3k2.jpg',
  '/images/nitrotech-whey-protein.avif',
];

const stats = [
  { value: '100+', label: 'Happy Clients' },
  { value: '10+', label: 'Premium Products' },
  { value: '3+', label: 'Years Experience' },
  { value: '100%', label: 'Authentic Products' },
];

export default function HomePage() {
  const { addItem } = useCart();
  const { products } = useProducts();
  const [showSpecialOrderNotice, setShowSpecialOrderNotice] = useState(true);
  const storeProducts = products.filter((product) => !product.isDeleted);
  const featuredProducts = storeProducts.filter((p) => ['nitrotech-whey', 'mass-tech', 'creatine-monohydrate', 'hyperbolic-mass', 'iso-surge', 'gold-standard', 'creatine-monster', 'lipo-6-black'].includes(p.id)).slice(0, 8);
  const fatBurners = storeProducts.filter((p) => p.category === 'fat-burning');
  const newProducts = storeProducts.filter((p) => p.category === 'new');
  const offerProduct = storeProducts.find((p) => p.id === 'creatine-monster');

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('en-RW').format(price) + ' RWF';

  return (
    <div>
      <section className="min-h-screen overflow-hidden relative flex items-center">
      {showSpecialOrderNotice && (
        <div
          role="dialog"
          aria-label="Special order notice"
          className="absolute z-20 top-24 right-4 left-4 max-w-md ml-auto bg-zinc-900 border border-orange-500/60 shadow-2xl p-5 sm:right-6 sm:left-auto"
        >
          <button
            type="button"
            onClick={() => setShowSpecialOrderNotice(false)}
            aria-label="Close special order notice"
            className="absolute right-3 top-3 p-1 text-zinc-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
          <p className="pr-7 text-xs font-bold uppercase tracking-[0.2em] text-orange-500">Need something else?</p>
          <h2 className="mt-2 text-lg font-bold text-white">We can order it for you.</h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            Looking for a supplement that is not in our product list? Contact us and we will help order it for you.
          </p>
          <Link
            to="/contact"
            className="mt-4 inline-flex text-sm font-bold uppercase tracking-wider text-orange-500 hover:text-orange-400 transition-colors"
          >
            Request a product <ArrowRight size={16} className="ml-2" />
          </Link>
        </div>
      )}
        <div
          className="bg-cover bg-center bg-no-repeat absolute inset-0"
          style={{
            backgroundImage:
              'url(/images/backgr.webp)',
          }}
        />
        <div className="bg-gradient-to-r absolute inset-0 from-black via-black/80 to-transparent" />
        <div className="bg-gradient-to-t absolute inset-0 from-zinc-950 via-transparent to-transparent" />

        <div className="px-4 pt-20 max-w-7xl mx-auto relative sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <div className="gap-2 mb-6 flex items-center">
              <div className="w-8 h-0.5 bg-orange-500" />
              <span className="text-orange-500 text-xs font-bold uppercase tracking-[0.3em]">
                Premium Fitness Supplements
              </span>
            </div>

            <h1 className="mb-6 text-6xl text-white heading-display sm:text-7xl lg:text-8xl leading-[0.9]">
              FIT FOR
              <br />
              <span className="text-orange-500">LIFE,</span>
              <br />
              ELEVATE
              <br />
              YOUR GAME
            </h1>

            <p className="mb-8 text-zinc-300 text-lg max-w-lg leading-relaxed">
              Transform yourself with premium supplements and expert guidance. Stronger we become, every single day.
            </p>

            <div className="flex-wrap gap-4 flex">
              <Link to="/products" className="btn-primary">
                Shop Now
                <ArrowRight size={16} />
              </Link>
              <Link to="/about" className="btn-outline">
                Our Story
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-6 mt-16 pt-10 border-t border-white/10 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl font-black text-orange-500">{stat.value}</div>
                  <div className="mt-1 text-zinc-400 text-xs uppercase tracking-wider">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex-col gap-2 bottom-8 absolute right-8 hidden lg:flex">
          <StarRating rating={5} size={16} />
          <p className="text-zinc-400 text-xs">Trusted by athletes</p>
        </div>
      </section>

      <section className="py-8 bg-orange-500">
        <div className="px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="flex-wrap gap-8 justify-center flex items-center lg:gap-16">
            {[
              { icon: Zap, text: 'Free Delivery in Kigali' },
              { icon: Shield, text: '100% Authentic Products' },
              { icon: Award, text: 'Expert Nutritionist Support' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="gap-3 text-white font-semibold flex items-center">
                <Icon size={20} />
                <span className="text-sm uppercase tracking-wider">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-zinc-950">
        <div className="px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <p className="section-subtitle">Our Gallery</p>
            <h2 className="text-white section-title">Train Hard, <span className="text-orange-500">Live Strong</span></h2>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {galleryImages.map((src, i) => (
              <div key={src} className="relative aspect-square overflow-hidden rounded-sm">
                <img
                  src={src}
                  alt={`Gallery ${i + 1}`}
                  className="block w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
                <div className="bg-black/20 absolute inset-0 hover:bg-black/0 transition-colors duration-300" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-zinc-900/50">
        <div className="px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="mb-12 justify-between flex items-end">
            <div>
              <p className="section-subtitle">Top Picks</p>
              <h2 className="text-white section-title">Featured Products</h2>
            </div>
            <Link
              to="/products"
              className="gap-2 text-orange-500 text-sm font-semibold hidden md:flex items-center hover:text-orange-400 uppercase tracking-wider transition-colors"
            >
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="mt-8 text-center md:hidden">
            <Link to="/products" className="btn-outline">
              View All Products <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="py-24 bg-zinc-950">
        <div className="px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="mb-12 justify-between flex items-end">
            <div>
              <p className="section-subtitle">Get Shredded</p>
              <h2 className="text-white section-title">Fat Burning Products</h2>
            </div>
            <Link
              to="/products?category=fat-burning"
              className="gap-2 text-orange-500 text-sm font-semibold hidden md:flex items-center hover:text-orange-400 uppercase tracking-wider transition-colors"
            >
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {fatBurners.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
            {featuredProducts.slice(0, 6).map((product) => (
              <ProductCard key={product.id + '-fb'} product={product} />
            ))}
          </div>
        </div>
      </section>

      {offerProduct && (
        <section className="py-24 bg-zinc-900/30">
          <div className="px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 items-center">
              <div className="relative">
                <div className="bg-orange-500/10 rounded-sm absolute -inset-4 blur-xl" />
                <img
                  src={offerProduct.image}
                  alt={offerProduct.name}
                  className="w-full max-w-md mx-auto object-cover rounded-sm relative lg:mx-0 aspect-square"
                />
                <div className="px-3 py-1 top-4 bg-orange-500 text-white text-xs font-bold absolute left-4 uppercase tracking-wider">
                  Exclusively Available
                </div>
              </div>
              <div>
                <p className="section-subtitle">Special Offer</p>
                <h2 className="mb-4 text-5xl text-white heading-display lg:text-6xl">
                  {offerProduct.name}
                </h2>
                <StarRating rating={offerProduct.rating} size={18} showCount count={offerProduct.reviewCount} />
                <p className="mt-4 mb-6 text-zinc-400 leading-relaxed">
                  {offerProduct.description}
                </p>
                <div className="gap-4 mb-8 flex items-center">
                  <span className="text-3xl font-black text-orange-500">{formatPrice(offerProduct.price)}</span>
                  {offerProduct.originalPrice && (
                    <span className="text-zinc-500 text-lg line-through">{formatPrice(offerProduct.originalPrice)}</span>
                  )}
                </div>
                <div className="flex-wrap gap-4 flex">
                  <button onClick={() => addItem(offerProduct)} className="btn-primary">
                    <Zap size={16} />
                    Buy Now
                  </button>
                  <Link to={`/products/${offerProduct.id}`} className="btn-outline">
                    Learn More
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="py-24 bg-zinc-950">
        <div className="px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <p className="section-subtitle">Success Stories</p>
            <h2 className="text-white section-title">What Our <span className="text-orange-500">Clients Say</span></h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((t) => (
              <div key={t.id} className="p-6 card hover:border-orange-500/30 transition-all duration-300">
                <Quote size={28} className="mb-4 text-orange-500/40" />
                <p className="mb-6 text-zinc-300 text-sm leading-relaxed">{t.text}</p>
                <div className="justify-between flex items-center">
                  <div className="gap-3 flex items-center">
                    <img
                      src={t.image}
                      alt={t.name}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <div className="text-white font-semibold text-sm">{t.name}</div>
                      <div className="text-zinc-500 text-xs">{t.role}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <StarRating rating={t.rating} size={12} />
                    <div className="mt-1 text-orange-500 text-xs font-bold">{t.result}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-zinc-900/30">
        <div className="px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
          <div className="mb-12 justify-between flex items-end">
            <div>
              <p className="section-subtitle">Just Arrived</p>
              <h2 className="text-white section-title">New Products</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {newProducts.map((product) => (
              <div key={product.id} className="group">
                <div className="mb-4 overflow-hidden rounded-sm bg-zinc-800 relative aspect-square">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {product.badge && (
                    <span className="px-2 py-1 top-3 bg-orange-500 text-white text-xs font-bold absolute left-3 uppercase">
                      {product.badge}
                    </span>
                  )}
                </div>
                <Link to={`/products/${product.id}`}>
                  <h3 className="text-white font-bold text-sm hover:text-orange-500 transition-colors">
                    {product.shortName}
                  </h3>
                </Link>
                <StarRating rating={product.rating} size={12} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-zinc-950">
        <div className="px-4 max-w-4xl mx-auto text-center sm:px-6 lg:px-8">
          <p className="section-subtitle">Join Us</p>
          <h2 className="mb-4 text-white section-title">
            Ready to Start Your <span className="text-orange-500">Transformation?</span>
          </h2>
          <p className="mb-8 text-zinc-400 text-lg">
            Get personalized supplement recommendations from our expert team.
          </p>
          <div className="flex-col gap-4 justify-center flex sm:flex-row">
            <Link to="/products" className="py-4 px-8 btn-primary text-base">
              Browse Products <ArrowRight size={18} />
            </Link>
            <Link to="/contact" className="py-4 px-8 btn-outline text-base">
              Talk to an Expert
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
