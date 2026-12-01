import React from 'react';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { Product, SizeOption, formatPkr } from '../data/catalog';

interface WishlistDrawerProps {
  open: boolean;
  onClose: () => void;
  wishlistIds: string[];
  products: Product[];
  onRemoveWishlist: (productId: string) => void;
  onMoveToCart: (product: Product, size: SizeOption, color: string) => void;
  onSelectProduct: (product: Product) => void;
}

export const WishlistDrawer: React.FC<WishlistDrawerProps> = ({
  open,
  onClose,
  wishlistIds,
  products,
  onRemoveWishlist,
  onMoveToCart,
  onSelectProduct,
}) => {
  if (!open) return null;

  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Wishlist"
        className="relative z-10 w-full max-w-md bg-[#09090B] border-l border-zinc-800 h-full flex flex-col"
      >
        <div className="px-6 py-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-red-500" />
            <h2 className="font-display text-lg font-bold text-white">Saved Wishlist</h2>
            <span className="text-xs text-zinc-400 tabular-nums">({savedProducts.length})</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-9 h-9 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-900 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <Heart className="w-10 h-10 text-zinc-700 mb-3" />
              <p className="font-display text-lg font-semibold text-white">
                No saved items yet
              </p>
              <p className="text-sm text-zinc-400 mt-1 max-w-xs">
                Tap the heart icon on any shirt or pant to keep track of your favorite pieces.
              </p>
            </div>
          ) : (
            savedProducts.map((product) => (
              <div
                key={product.id}
                className="flex gap-4 pb-5 border-b border-zinc-800/70"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectProduct(product);
                  }}
                  className="shrink-0"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-20 h-24 object-cover bg-zinc-900 border border-zinc-800"
                  />
                </button>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectProduct(product);
                        }}
                        className="text-left font-display text-sm font-semibold text-white hover:text-red-500 transition-colors truncate"
                      >
                        {product.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveWishlist(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="text-zinc-500 hover:text-red-500 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">{product.subcategory}</p>
                    <p className="text-sm font-semibold text-white tabular-nums mt-1.5">
                      {formatPkr(product.pricePkr)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onMoveToCart(product, 'M', product.colors[0].name);
                      onRemoveWishlist(product.id);
                    }}
                    className="mt-3 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-white hover:bg-red-600 text-zinc-950 hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Move to Bag (Size M)
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
