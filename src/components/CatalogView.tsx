import React, { useMemo } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  ALL_SIZES,
  MainCategory,
  PANT_SUBCATEGORIES,
  Product,
  SHIRT_SUBCATEGORIES,
  SizeOption,
  Subcategory,
} from '../data/catalog';
import { ProductCard } from './ProductCard';

export type CollectionFilter = 'all' | 'new' | 'best-sellers' | 'sale';
export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export interface CatalogFilters {
  query: string;
  category: 'all' | MainCategory;
  subcategory: 'all' | Subcategory;
  collection: CollectionFilter;
  size: 'all' | SizeOption;
  color: string;
  sort: SortOption;
}

interface CatalogViewProps {
  products: Product[];
  filters: CatalogFilters;
  onChangeFilters: (next: CatalogFilters) => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: SizeOption, color: string) => void;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  products,
  filters,
  onChangeFilters,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
}) => {
  const availableColors = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) => {
      p.colors.forEach((c) => {
        if (!map.has(c.name)) {
          map.set(c.name, c.hex);
        }
      });
    });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const subcategoryOptions: Subcategory[] = useMemo(() => {
    if (filters.category === 'shirts') return SHIRT_SUBCATEGORIES;
    if (filters.category === 'pants') return PANT_SUBCATEGORIES;
    return [...SHIRT_SUBCATEGORIES, ...PANT_SUBCATEGORIES];
  }, [filters.category]);

  const filteredProducts = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = products.filter((p) => {
      if (filters.category !== 'all' && p.category !== filters.category) return false;
      if (filters.subcategory !== 'all' && p.subcategory !== filters.subcategory) return false;
      if (filters.collection === 'new' && !p.isNewArrival) return false;
      if (filters.collection === 'best-sellers' && !p.isBestSeller) return false;
      if (filters.collection === 'sale' && !p.isOnSale) return false;
      if (filters.size !== 'all' && !p.sizes.includes(filters.size)) return false;
      if (
        filters.color !== 'all' &&
        !p.colors.some((c) => c.name.toLowerCase() === filters.color.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.subcategory} ${p.fabricSpec} ${p.description} ${p.colors
          .map((c) => c.name)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filters.sort === 'price-asc') {
      return [...list].sort((a, b) => a.pricePkr - b.pricePkr);
    }
    if (filters.sort === 'price-desc') {
      return [...list].sort((a, b) => b.pricePkr - a.pricePkr);
    }
    if (filters.sort === 'rating') {
      return [...list].sort((a, b) => b.rating - a.rating);
    }
    return list;
  }, [products, filters]);

  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.category !== 'all' ||
    filters.subcategory !== 'all' ||
    filters.collection !== 'all' ||
    filters.size !== 'all' ||
    filters.color !== 'all';

  const resetFilters = () => {
    onChangeFilters({
      query: '',
      category: 'all',
      subcategory: 'all',
      collection: 'all',
      size: 'all',
      color: 'all',
      sort: 'featured',
    });
  };

  const headingTitle =
    filters.collection === 'sale'
      ? 'Seasonal Archive Sale'
      : filters.collection === 'new'
      ? 'New Arrivals'
      : filters.category === 'shirts'
      ? 'Casual Shirts'
      : filters.category === 'pants'
      ? 'Casual Pants'
      : 'Complete Menswear Collection';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-zinc-800">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-red-500 font-semibold">
            White Leopard Atelier
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
            {headingTitle}
          </h1>
          <p className="text-sm text-zinc-400 mt-2 max-w-xl">
            Tailored silhouettes crafted in heavyweight combed cotton, French linen, and compact
            stretch twill. Nationwide shipping across Pakistan.
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.query}
              onChange={(e) => onChangeFilters({ ...filters, query: e.target.value })}
              placeholder="Search shirts, cargo, chinos..."
              className="w-full sm:w-64 bg-[#111114] border border-zinc-800 focus:border-red-600 text-sm text-white pl-9 pr-3 py-2.5 outline-none transition-colors"
            />
          </div>

          <select
            aria-label="Sort products"
            value={filters.sort}
            onChange={(e) =>
              onChangeFilters({ ...filters, sort: e.target.value as SortOption })
            }
            className="bg-[#111114] border border-zinc-800 focus:border-red-600 text-sm text-zinc-200 px-3 py-2.5 outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="py-6 space-y-5 border-b border-zinc-800/80">
        {/* Top Filter Row: Main Category + Collection */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All Pieces' },
                { id: 'shirts', label: 'Casual Shirts' },
                { id: 'pants', label: 'Casual Pants' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  onChangeFilters({
                    ...filters,
                    category: cat.id,
                    subcategory: 'all',
                  })
                }
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                  filters.category === cat.id
                    ? 'bg-white text-zinc-950'
                    : 'bg-[#111114] text-zinc-400 hover:text-white border border-zinc-800'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All Drops' },
                { id: 'new', label: 'New Arrivals' },
                { id: 'best-sellers', label: 'Best Sellers' },
                { id: 'sale', label: 'Sale' },
              ] as const
            ).map((col) => (
              <button
                key={col.id}
                type="button"
                onClick={() => onChangeFilters({ ...filters, collection: col.id })}
                className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  filters.collection === col.id
                    ? col.id === 'sale'
                      ? 'bg-red-600 text-white'
                      : 'bg-zinc-800 text-white border border-zinc-700'
                    : 'text-zinc-400 hover:text-white border border-zinc-800/80 bg-[#111114]'
                }`}
              >
                {col.label}
              </button>
            ))}
          </div>
        </div>

        {/* Subcategories */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <SlidersHorizontal className="w-4 h-4 text-zinc-500 shrink-0 mr-1" />
          <button
            type="button"
            onClick={() => onChangeFilters({ ...filters, subcategory: 'all' })}
            className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              filters.subcategory === 'all'
                ? 'bg-red-600 text-white'
                : 'bg-zinc-900 text-zinc-400 hover:text-white'
            }`}
          >
            All Categories
          </button>
          {subcategoryOptions.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => onChangeFilters({ ...filters, subcategory: sub })}
              className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                filters.subcategory === sub
                  ? 'bg-red-600 text-white'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {/* Size & Color Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <div className="flex flex-wrap items-center gap-4">
            {/* Size Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-xs text-zinc-500 uppercase tracking-wider mr-1">Size:</span>
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, size: 'all' })}
                className={`px-2.5 py-1 text-xs font-medium transition-colors ${
                  filters.size === 'all'
                    ? 'bg-white text-zinc-950'
                    : 'bg-zinc-900 text-zinc-400 hover:text-white'
                }`}
              >
                All
              </button>
              {ALL_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onChangeFilters({ ...filters, size: sz })}
                  className={`px-2.5 py-1 text-xs font-medium transition-colors ${
                    filters.size === sz
                      ? 'bg-white text-zinc-950'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>

            {/* Color Filter */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-500 uppercase tracking-wider">Color:</span>
              <button
                type="button"
                onClick={() => onChangeFilters({ ...filters, color: 'all' })}
                className={`px-2.5 py-1 text-xs font-medium transition-colors ${
                  filters.color === 'all'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                All
              </button>
              {availableColors.map((col) => (
                <button
                  key={col.name}
                  type="button"
                  title={col.name}
                  onClick={() => onChangeFilters({ ...filters, color: col.name })}
                  className={`w-5 h-5 rounded-full border transition-transform ${
                    filters.color === col.name
                      ? 'ring-2 ring-red-600 ring-offset-2 ring-offset-[#09090B] scale-110 border-white'
                      : 'border-zinc-600 hover:scale-110'
                  }`}
                  style={{ backgroundColor: col.hex }}
                  aria-label={`Filter by ${col.name}`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-zinc-400">
            <span className="tabular-nums">
              Showing {filteredProducts.length} of {products.length} items
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-1 text-red-500 hover:text-red-400 font-medium"
              >
                <X className="w-3.5 h-3.5" />
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mt-8">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onSelectProduct={onSelectProduct}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center border border-zinc-800/80 bg-[#111114] mt-8 px-4">
          <p className="font-display text-xl font-semibold text-white">
            No matching pieces found
          </p>
          <p className="text-sm text-zinc-400 mt-2">
            Try clearing one of your active size, color, or category filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-6 px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </section>
  );
};
