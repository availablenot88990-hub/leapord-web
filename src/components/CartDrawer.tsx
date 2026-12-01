import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import {
  COUPONS_INFO,
  CartItem,
  Product,
  SizeOption,
  formatPkr,
} from '../data/catalog';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  products: Product[];
  appliedCoupon: { code: string; discountPkr: number; message: string } | null;
  onApplyCoupon: (code: string) => Promise<{ ok: boolean; message: string }>;
  onClearCoupon: () => void;
  onUpdateQuantity: (
    productId: string,
    size: SizeOption,
    color: string,
    delta: number,
  ) => void;
  onRemoveItem: (productId: string, size: SizeOption, color: string) => void;
  onProceedToCheckout: () => void;
  onBrowseShop: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  items,
  products,
  appliedCoupon,
  onApplyCoupon,
  onClearCoupon,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  onBrowseShop,
}) => {
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [validating, setValidating] = useState(false);

  if (!open) return null;

  const detailedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return { ...item, product };
    })
    .filter((x): x is CartItem & { product: Product } => x !== null);

  const subtotalPkr = detailedItems.reduce(
    (sum, item) => sum + item.product.pricePkr * item.quantity,
    0,
  );
  const discountPkr = appliedCoupon ? appliedCoupon.discountPkr : 0;
  const afterDiscount = Math.max(0, subtotalPkr - discountPkr);
  const freeShippingThreshold = 8000;
  const shippingPkr = detailedItems.length === 0 || afterDiscount >= freeShippingThreshold ? 0 : 350;
  const totalPkr = afterDiscount + shippingPkr;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - afterDiscount);

  const handleCouponSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setValidating(true);
    setCouponFeedback(null);
    const res = await onApplyCoupon(couponInput.trim());
    setValidating(false);
    setCouponFeedback({
      type: res.ok ? 'success' : 'error',
      text: res.message,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over Panel */}
      <aside
        aria-label="Shopping Cart"
        className="relative z-10 w-full max-w-md bg-[#09090B] border-l border-zinc-800 h-full flex flex-col"
      >
        <div className="px-6 py-5 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-red-500" />
            <h2 className="font-display text-lg font-bold text-white">Shopping Bag</h2>
            <span className="text-xs text-zinc-400 tabular-nums">
              ({detailedItems.reduce((sum, i) => sum + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-900 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Shipping Progress */}
        {detailedItems.length > 0 && (
          <div className="px-6 py-3 bg-[#111114] border-b border-zinc-800/80 text-xs">
            {remainingForFreeShipping > 0 ? (
              <p className="text-zinc-300">
                Add{' '}
                <span className="text-white font-semibold tabular-nums">
                  {formatPkr(remainingForFreeShipping)}
                </span>{' '}
                more to unlock Free Nationwide Delivery.
              </p>
            ) : (
              <p className="text-emerald-400 font-medium">
                Free Nationwide Express Delivery unlocked.
              </p>
            )}
            <div className="w-full h-1 bg-zinc-800 mt-2 overflow-hidden">
              <div
                className="h-full bg-red-600 transition-all duration-300"
                style={{
                  width: `${Math.min(100, (afterDiscount / freeShippingThreshold) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {detailedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-zinc-700 mb-3" />
              <p className="font-display text-lg font-semibold text-white">
                Your bag is empty
              </p>
              <p className="text-sm text-zinc-400 mt-1 max-w-xs">
                Explore our tailored shirts, cargo pants, and new arrivals to build your look.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBrowseShop();
                }}
                className="mt-6 px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            detailedItems.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="flex gap-4 pb-5 border-b border-zinc-800/70"
              >
                <img
                  src={item.product.image}
                  alt={item.product.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-24 object-cover bg-zinc-900 border border-zinc-800 shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-sm font-semibold text-white truncate">
                        {item.product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          onRemoveItem(item.productId, item.size, item.color)
                        }
                        aria-label={`Remove ${item.product.name}`}
                        className="text-zinc-500 hover:text-red-500 transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Size {item.size} · {item.color}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center border border-zinc-800 bg-[#111114]">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(item.productId, item.size, item.color, -1)
                        }
                        aria-label="Decrease quantity"
                        className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-white"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-semibold text-white tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(item.productId, item.size, item.color, 1)
                        }
                        aria-label="Increase quantity"
                        className="w-7 h-7 flex items-center justify-center text-zinc-400 hover:text-white"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="text-sm font-semibold text-white tabular-nums">
                      {formatPkr(item.product.pricePkr * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Totals & Coupon */}
        {detailedItems.length > 0 && (
          <div className="p-6 bg-[#111114] border-t border-zinc-800 space-y-4">
            {/* Coupon Box */}
            <form onSubmit={handleCouponSubmit} className="space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code (e.g. LEOPARD15)"
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 text-xs text-white pl-8 pr-3 py-2.5 outline-none uppercase"
                  />
                </div>
                <button
                  type="submit"
                  disabled={validating}
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors disabled:opacity-50"
                >
                  {validating ? '...' : 'Apply'}
                </button>
              </div>
              {appliedCoupon ? (
                <div className="flex items-center justify-between text-xs text-emerald-400">
                  <span>{appliedCoupon.message}</span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearCoupon();
                      setCouponInput('');
                      setCouponFeedback(null);
                    }}
                    className="text-zinc-400 hover:text-white underline ml-2"
                  >
                    Remove
                  </button>
                </div>
              ) : couponFeedback ? (
                <p
                  className={`text-xs ${
                    couponFeedback.type === 'error' ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  {couponFeedback.text}
                </p>
              ) : (
                <p className="text-[11px] text-zinc-500">
                  Active codes: {COUPONS_INFO.map((c) => c.code).join(' · ')}
                </p>
              )}
            </form>

            {/* Totals Breakdown */}
            <div className="space-y-2 text-xs pt-2 border-t border-zinc-800/80">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span className="tabular-nums text-zinc-200">{formatPkr(subtotalPkr)}</span>
              </div>
              {discountPkr > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount ({appliedCoupon?.code})</span>
                  <span className="tabular-nums">-{formatPkr(discountPkr)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400">
                <span>Shipping</span>
                <span className="tabular-nums text-zinc-200">
                  {shippingPkr === 0 ? 'Free' : formatPkr(shippingPkr)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-zinc-800">
                <span>Total</span>
                <span className="tabular-nums">{formatPkr(totalPkr)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full py-3.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-widest transition-colors"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
};
