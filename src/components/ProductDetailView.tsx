import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Truck,
  X,
} from 'lucide-react';
import { Product, SizeOption, formatPkr } from '../data/catalog';
import { ProductCard } from './ProductCard';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (
    product: Product,
    size: SizeOption,
    color: string,
    quantity: number,
  ) => void;
  onBuyNow: (
    product: Product,
    size: SizeOption,
    color: string,
    quantity: number,
  ) => void;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  relatedProducts,
  isWishlisted,
  onToggleWishlist,
  onBack,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
}) => {
  const [selectedSize, setSelectedSize] = useState<SizeOption>('M');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0].name);
  const [quantity, setQuantity] = useState<number>(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const discountPercent =
    product.originalPricePkr && product.originalPricePkr > product.pricePkr
      ? Math.round(
          ((product.originalPricePkr - product.pricePkr) / product.originalPricePkr) *
            100,
        )
      : 0;

  const handleAdd = () => {
    onAddToCart(product, selectedSize, selectedColor, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <div className="flex items-center justify-between gap-4 pb-6 border-b border-zinc-800/80 mb-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Collection
        </button>
        <div className="text-xs text-zinc-500 flex items-center gap-2">
          <span className="capitalize">{product.category}</span>
          <span aria-hidden="true">/</span>
          <span>{product.subcategory}</span>
          <span aria-hidden="true">/</span>
          <span className="font-mono text-zinc-400">{product.sku}</span>
        </div>
      </div>

      {/* Main Split: Gallery Left + Contiguous Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left Column: High-Resolution Studio Image */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[4/3] w-full bg-[#111114] border border-zinc-800 overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className={`w-full h-full object-cover ${product.imageTintClass || ''}`}
            />
            {product.isOnSale && discountPercent > 0 && (
              <span className="absolute top-4 left-4 bg-red-600 text-white text-xs font-bold px-3 py-1 tracking-wider">
                SAVE {discountPercent}%
              </span>
            )}
          </div>

          {/* Fabric & Construction Spec Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="bg-[#111114] border border-zinc-800/80 p-4">
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                Material Spec
              </p>
              <p className="text-xs text-zinc-200 font-medium mt-1">{product.fabricSpec}</p>
            </div>
            <div className="bg-[#111114] border border-zinc-800/80 p-4">
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                Silhouette Fit
              </p>
              <p className="text-xs text-zinc-200 font-medium mt-1">{product.fit}</p>
            </div>
            <div className="bg-[#111114] border border-zinc-800/80 p-4">
              <p className="text-[11px] uppercase tracking-wider text-zinc-500">
                Availability
              </p>
              <p className="text-xs text-emerald-400 font-medium mt-1 tabular-nums">
                In Stock · {product.stock} Units Ready
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#111114] border border-zinc-800 p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="uppercase tracking-widest text-red-500 font-semibold">
                {product.subcategory}
              </span>
              <span className="tabular-nums">
                {product.rating.toFixed(1)} ★ ({product.reviewCount} reviews)
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-2xl font-bold text-white tabular-nums">
                {formatPkr(product.pricePkr)}
              </span>
              {product.originalPricePkr && (
                <span className="text-base text-zinc-500 line-through tabular-nums">
                  {formatPkr(product.originalPricePkr)}
                </span>
              )}
            </div>
          </div>

          <p className="text-sm text-zinc-300 leading-relaxed border-t border-zinc-800 pt-5">
            {product.description}
          </p>

          {/* Color Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-wider text-zinc-400">Color</span>
              <span className="text-white font-medium">{selectedColor}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              {product.colors.map((c) => {
                const active = selectedColor === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`flex items-center gap-2 px-3 py-2 text-xs font-medium border transition-colors ${
                      active
                        ? 'border-red-600 bg-zinc-900 text-white'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-zinc-600"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-wider text-zinc-400">Select Size</span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 text-zinc-300 hover:text-red-500 underline underline-offset-4 transition-colors"
              >
                <Ruler className="w-3.5 h-3.5" />
                Size Guide
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {product.sizes.map((sz) => {
                const active = selectedSize === sz;
                return (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`py-2.5 text-sm font-semibold border transition-colors ${
                      active
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:border-zinc-600'
                    }`}
                  >
                    {sz}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Primary Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              {/* Quantity Stepper */}
              <div className="flex items-center border border-zinc-800 bg-zinc-950 h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="w-11 h-full flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold text-white tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="w-11 h-full flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Add to Cart */}
              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 h-12 bg-white hover:bg-zinc-200 text-zinc-950 font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4 text-red-600" />
                    Added to Bag
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart
                  </>
                )}
              </button>

              {/* Wishlist Toggle */}
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className={`w-12 h-12 border flex items-center justify-center transition-colors ${
                  isWishlisted
                    ? 'bg-red-600 border-red-600 text-white'
                    : 'bg-zinc-950 border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
              </button>
            </div>

            {/* Buy Now CTA */}
            <button
              type="button"
              onClick={() => onBuyNow(product, selectedSize, selectedColor, quantity)}
              className="w-full h-12 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs uppercase tracking-widest transition-colors"
            >
              Buy Now — Express Checkout
            </button>
          </div>

          {/* Trust Guarantees */}
          <div className="pt-4 border-t border-zinc-800 space-y-2.5 text-xs text-zinc-400">
            <div className="flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-red-500 shrink-0" />
              <span>Free nationwide delivery on orders above PKR 8,000 (COD available)</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-red-500 shrink-0" />
              <span>14-day hassle-free size exchange & doorstep quality guarantee</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div className="mt-20 pt-12 border-t border-zinc-800">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-red-500 font-semibold">
                Complete the Look
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                Related Pieces
              </h2>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {relatedProducts.map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                isWishlisted={false}
                onToggleWishlist={onToggleWishlist}
                onSelectProduct={onSelectProduct}
                onQuickAdd={(p, sz, col) => onAddToCart(p, sz, col, 1)}
              />
            ))}
          </div>
        </div>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111114] border border-zinc-800 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="font-display text-lg font-bold text-white">
                White Leopard Size Guide (Inches)
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                className="text-zinc-400 hover:text-white p-1"
                aria-label="Close size guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-300 tabular-nums">
                <thead>
                  <tr className="border-b border-zinc-800 text-zinc-400 uppercase">
                    <th className="py-2 pr-4">Size</th>
                    <th className="py-2 pr-4">Chest (Shirts)</th>
                    <th className="py-2 pr-4">Waist (Pants)</th>
                    <th className="py-2">Length</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  <tr>
                    <td className="py-2.5 font-semibold text-white">S</td>
                    <td className="py-2.5">38"</td>
                    <td className="py-2.5">29" – 30"</td>
                    <td className="py-2.5">27.5" / 39"</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-semibold text-white">M</td>
                    <td className="py-2.5">40"</td>
                    <td className="py-2.5">31" – 32"</td>
                    <td className="py-2.5">28.5" / 40"</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-semibold text-white">L</td>
                    <td className="py-2.5">42"</td>
                    <td className="py-2.5">33" – 34"</td>
                    <td className="py-2.5">29.5" / 41"</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-semibold text-white">XL</td>
                    <td className="py-2.5">44"</td>
                    <td className="py-2.5">35" – 36"</td>
                    <td className="py-2.5">30.5" / 41.5"</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-semibold text-white">XXL</td>
                    <td className="py-2.5">46"</td>
                    <td className="py-2.5">37" – 38"</td>
                    <td className="py-2.5">31" / 42"</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-zinc-500">
              Measurements reflect garment lay-flat dimensions. For Oversized fits, select your
              usual size for an intentional drop-shoulder silhouette.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
