import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useProducts } from '../context/ProductContext';
import ProductCard from '../components/ProductCard';

const categories = [
  { value: 'all', label: 'All Products' },
  { value: 'whey', label: 'Whey'},
  { value: 'featured', label: 'Featured' },
  { value: 'mass-gainer', label: 'Mass Gainers' },
  { value: 'fat-burning', label: 'Fat Burners' },
  { value: 'wellness', label: 'Wellness' },
  { value: 'new', label: 'New Arrivals' },
];

const sortOptions = [
  { value: 'default', label: 'Default' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'name', label: 'Name A-Z' },
];

const PRODUCTS_PER_PAGE = 12;

export default function ProductsPage() {
  const { products } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('default');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [page, setPage] = useState(1);
  const productGridRef = useRef<HTMLDivElement>(null);

  const categoryParam = searchParams.get('category') || 'all';

  const setCategory = (cat: string) => {
    setPage(1);
    if (cat === 'all') {
      setSearchParams({});
    } else {
      setSearchParams({ category: cat });
    }
  };

  const filtered = products
    .filter((p) => {
      if (p.isDeleted) return false;
      const matchesCategory = categoryParam === 'all' || p.category === categoryParam;
      const matchesSearch =
        !search ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      switch (sort) {
        case 'price-asc':
          return a.price - b.price;
        case 'price-desc':
          return b.price - a.price;
        case 'rating':
          return b.rating - a.rating;
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

  const pageCount = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PER_PAGE));
  const activePage = Math.min(page, pageCount);
  const firstProductIndex = (activePage - 1) * PRODUCTS_PER_PAGE;
  const visibleProducts = filtered.slice(firstProductIndex, firstProductIndex + PRODUCTS_PER_PAGE);
  const goToPage = (nextPage: number) => {
    setPage(Math.max(1, Math.min(pageCount, nextPage)));
    productGridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="pt-20 min-h-screen bg-zinc-950">
      <div className="py-12 bg-zinc-900 border-b border-zinc-800">
        <div className="px-4 max-w-7xl mx-auto sm:px-6 lg:px-8">
          <p className="section-subtitle">Our Store</p>
          <h1 className="text-5xl text-white heading-display">All Products</h1>
          <p className="mt-2 text-zinc-400">
            {filtered.length} products available
          </p>
        </div>
      </div>

      <div className="px-4 py-8 max-w-7xl mx-auto sm:px-6 lg:px-8">
        <div className="flex-col gap-4 mb-8 flex md:flex-row">
          <div className="flex-1 relative">
            <Search size={18} className="top-1/2 text-zinc-500 absolute left-3 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="py-3 w-full bg-zinc-900 border border-zinc-700 text-white rounded-sm text-sm placeholder-zinc-500 pl-10 pr-4 focus:outline-none focus:border-orange-500 transition-colors"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="top-1/2 text-zinc-500 absolute right-3 -translate-y-1/2 hover:text-white transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="gap-3 flex">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="px-4 py-3 bg-zinc-900 border border-zinc-700 text-white rounded-sm text-sm focus:outline-none focus:border-orange-500 transition-colors"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={`flex items-center gap-2 px-4 py-3 rounded-sm border text-sm font-semibold transition-colors md:hidden ${
                filtersOpen ? 'bg-orange-500 border-orange-500 text-white' : 'border-zinc-700 text-zinc-300'
              }`}
            >
              <SlidersHorizontal size={16} />
              Filters
            </button>
          </div>
        </div>

        <div className="flex-wrap gap-2 mb-8 flex">
          {categories.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`px-4 py-2 rounded-sm text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                categoryParam === cat.value
                  ? 'bg-orange-500 text-white'
                  : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="py-24 text-center">
            <div className="mb-4 text-zinc-600 text-5xl">?</div>
            <h3 className="mb-2 text-white text-xl font-bold">No products found</h3>
            <p className="text-zinc-400">Try adjusting your search or filters</p>
            <button
              onClick={() => { setSearch(''); setCategory('all'); }}
              className="mt-4 btn-outline"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div
            ref={productGridRef}
            className="grid scroll-mt-24 grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6"
          >
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
        {filtered.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800 pt-5">
            <p className="text-sm text-zinc-400">
              Showing {firstProductIndex + 1}–{Math.min(firstProductIndex + PRODUCTS_PER_PAGE, filtered.length)}
              {' '}of {filtered.length} products
            </p>
            <nav aria-label="Product pages" className="flex flex-wrap items-center gap-1">
              <button
                type="button"
                onClick={() => goToPage(activePage - 1)}
                disabled={activePage === 1}
                className="rounded-sm border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:border-orange-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                <button
                  key={pageNumber}
                  type="button"
                  onClick={() => goToPage(pageNumber)}
                  aria-label={`Go to products page ${pageNumber}`}
                  aria-current={activePage === pageNumber ? 'page' : undefined}
                  className={`min-w-10 rounded-sm border px-3 py-2 text-sm ${
                    activePage === pageNumber
                      ? 'border-orange-500 bg-orange-500 text-white'
                      : 'border-zinc-700 text-zinc-300 hover:border-orange-500 hover:text-white'
                  }`}
                >
                  {pageNumber}
                </button>
              ))}
              <button
                type="button"
                onClick={() => goToPage(activePage + 1)}
                disabled={activePage === pageCount}
                className="rounded-sm border border-zinc-700 px-3 py-2 text-sm text-zinc-300 hover:border-orange-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
}
