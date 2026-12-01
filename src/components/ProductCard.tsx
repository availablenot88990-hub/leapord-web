import React, { useState } from 'react';
import { Heart, ShoppingBag } from 'lucide-react';
import { Product, SizeOption, formatPkr } from '../data/catalog';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: SizeOption, color: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isWishlisted,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [imgError, setImgError] = useState(false);

  const discountPercent =
    product.originalPricePkr && product.originalPricePkr > product.pricePkr
      ? Math.round(
          ((product.originalPricePkr - product.pricePkr) / product.originalPricePkr) *
            100,
        )
      : 0;

  return (
    <article className="group flex flex-col bg-[#111114] border border-zinc-800/80 hover:border-zinc-700 transition-all duration-200 hover:-translate-y-0.5">
      {/* Image Area (4:3 uniform backdrop) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-900">
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          aria-label={`View ${product.name}`}
        >
          {!imgError ? (
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                product.imageTintClass || ''
              }`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 text-center">
              <span className="font-display text-sm font-semibold text-zinc-400">
                {product.name}
              </span>
              <span className="text-xs text-zinc-600 mt-1">{product.subcategory}</span>
            </div>
          )}
        </button>

        {/* Single subtle text status label when on sale or new */}
        {product.isOnSale && discountPercent > 0 ? (
          <span className="absolute top-3 left-3 bg-red-600 text-white text-[11px] font-semibold tracking-wide px-2.5 py-1">
            SALE -{discountPercent}%
          </span>
        ) : product.isNewArrival ? (
          <span className="absolute top-3 left-3 bg-zinc-950/90 text-white text-[11px] font-medium tracking-wide px-2.5 py-1 border border-zinc-800">
            New Arrival
          </span>
        ) : null}

        {/* Wishlist Action */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className={`absolute top-3 right-3 w-9 h-9 flex items-center justify-center rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${
            isWishlisted
              ? 'bg-red-600 text-white'
              : 'bg-zinc-950/80 text-zinc-300 hover:bg-zinc-900 hover:text-white border border-zinc-800'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Add Bar on Desktop Hover / Accessible Tap */}
        <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/90 via-black/60 to-transparent opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            {product.sizes.slice(0, 4).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onQuickAdd(product, sz, product.colors[0].name)}
                title={`Quick add size ${sz}`}
                className="px-2 py-1 text-[11px] font-medium bg-zinc-950/90 hover:bg-red-600 text-zinc-200 hover:text-white border border-zinc-700 hover:border-red-600 transition-colors"
              >
                {sz}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onQuickAdd(product, 'M', product.colors[0].name)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-red-600 text-zinc-950 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>

      {/* Product Metadata */}
      <div className="p-4 flex flex-col flex-1 justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-zinc-400">
            <span className="uppercase tracking-wider truncate">{product.subcategory}</span>
            <span className="tabular-nums text-zinc-500 shrink-0">
              {product.rating.toFixed(1)} ★
            </span>
          </div>

          <button
            type="button"
            onClick={() => onSelectProduct(product)}
            className="mt-1.5 text-left block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded"
          >
            <h3 className="font-display text-base font-semibold text-white group-hover:text-red-500 transition-colors line-clamp-1">
              {product.name}
            </h3>
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-800/70">
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-semibold text-white tabular-nums">
              {formatPkr(product.pricePkr)}
            </span>
            {product.originalPricePkr && (
              <span className="text-xs text-zinc-500 line-through tabular-nums">
                {formatPkr(product.originalPricePkr)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5" aria-label="Available colors">
            {product.colors.map((c) => (
              <span
                key={c.name}
                title={c.name}
                className="w-3 h-3 rounded-full border border-zinc-600"
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
        </div>
      </div>
    </article>
  );
};
