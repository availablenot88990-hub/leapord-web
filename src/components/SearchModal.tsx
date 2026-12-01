import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { Product, formatPkr } from '../data/catalog';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onSearchInCatalog: (query: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  products,
  onSelectProduct,
  onSearchInCatalog,
}) => {
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 6);
    return products
      .filter((p) => {
        const hay = `${p.name} ${p.subcategory} ${p.category} ${p.fabricSpec} ${p.colors
          .map((c) => c.name)
          .join(' ')}`.toLowerCase();
        return hay.includes(q);
      })
      .slice(0, 6);
  }, [query, products]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchInCatalog(query);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative z-10 w-full max-w-2xl bg-[#111114] border border-zinc-800 shadow-2xl">
        <form
          onSubmit={handleSubmit}
          className="flex items-center border-b border-zinc-800 px-4 py-3.5"
        >
          <Search className="w-5 h-5 text-red-500 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search White Leopard — e.g. Polo, Cargo, Linen, Oversized..."
            className="flex-1 bg-transparent text-white text-sm sm:text-base px-3 outline-none placeholder:text-zinc-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-zinc-400 hover:text-white mr-3"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 text-zinc-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </form>

        <div className="p-5 space-y-3 max-h-[65vh] overflow-y-auto">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span className="uppercase tracking-wider">
              {query.trim() ? 'Matching Pieces' : 'Popular Searches'}
            </span>
            <button
              type="button"
              onClick={() => {
                onSearchInCatalog(query);
                onClose();
              }}
              className="inline-flex items-center gap-1 text-red-500 hover:text-red-400 font-medium"
            >
              View All in Shop
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {results.length === 0 ? (
            <p className="text-sm text-zinc-400 py-8 text-center">
              No pieces match "{query}". Try searching "Cargo", "Polo", "Chino", or "Linen".
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {results.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => {
                    onSelectProduct(product);
                    onClose();
                  }}
                  className="flex items-center gap-3 p-2.5 bg-zinc-950 border border-zinc-800/80 hover:border-red-600/70 text-left transition-colors"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-16 object-cover bg-zinc-900 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-zinc-500 truncate">
                      {product.subcategory}
                    </p>
                    <p className="font-display text-sm font-semibold text-white truncate">
                      {product.name}
                    </p>
                    <p className="text-xs font-semibold text-red-500 tabular-nums mt-0.5">
                      {formatPkr(product.pricePkr)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
