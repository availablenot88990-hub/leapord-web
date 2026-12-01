import React, { useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import {
  CartItem,
  Order,
  PaymentMethod,
  Product,
  UserProfile,
  formatPkr,
} from '../data/catalog';

interface CheckoutViewProps {
  items: CartItem[];
  products: Product[];
  user: UserProfile | null;
  authToken: string | null;
  appliedCoupon: { code: string; discountPkr: number; message: string } | null;
  onApplyCoupon: (code: string) => Promise<{ ok: boolean; message: string }>;
  onBackToShop: () => void;
  onOrderSuccess: (order: Order) => void;
  onTrackOrder: (orderNumber: string) => void;
}

export const CheckoutView: React.FC<CheckoutViewProps> = ({
  items,
  products,
  user,
  authToken,
  appliedCoupon,
  onApplyCoupon,
  onBackToShop,
  onOrderSuccess,
  onTrackOrder,
}) => {
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '+92 ');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState(user?.city || 'Lahore');
  const [postalCode, setPostalCode] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [onlineProvider, setOnlineProvider] = useState<'Card' | 'JazzCash' | 'Easypaisa' | 'Raast'>('Card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [walletAccount, setWalletAccount] = useState('');

  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const detailedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((x): x is CartItem & { product: Product } => x !== null);

  const subtotalPkr = detailedItems.reduce(
    (sum, i) => sum + i.product.pricePkr * i.quantity,
    0,
  );
  const discountPkr = appliedCoupon ? appliedCoupon.discountPkr : 0;
  const afterDiscount = Math.max(0, subtotalPkr - discountPkr);
  const shippingPkr = afterDiscount >= 8000 || detailedItems.length === 0 ? 0 : 350;
  const totalPkr = afterDiscount + shippingPkr;

  if (confirmedOrder) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-[#111114] border border-zinc-800 p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 shrink-0" />
            <div>
              <p className="text-xs uppercase tracking-widest text-emerald-400 font-semibold">
                Order Confirmed
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-white mt-0.5">
                Thank you, {confirmedOrder.customerName}
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-zinc-950 border border-zinc-800 p-4 text-xs">
            <div>
              <p className="text-zinc-500 uppercase tracking-wider">Order Number</p>
              <p className="font-mono text-sm font-bold text-white mt-1">
                {confirmedOrder.orderNumber}
              </p>
            </div>
            <div>
              <p className="text-zinc-500 uppercase tracking-wider">Payment Method</p>
              <p className="text-sm font-semibold text-zinc-200 mt-1">
                {confirmedOrder.paymentLabel}
              </p>
            </div>
            <div>
              <p className="text-zinc-500 uppercase tracking-wider">Estimated Delivery</p>
              <p className="text-sm font-semibold text-red-500 mt-1">
                {confirmedOrder.estimatedDelivery}
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-zinc-800 pt-5">
            <h2 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
              Items Ordered
            </h2>
            {confirmedOrder.items.map((item) => (
              <div
                key={`${item.productId}-${item.size}-${item.color}`}
                className="flex items-center justify-between text-sm py-2 border-b border-zinc-800/60"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-14 object-cover border border-zinc-800"
                  />
                  <div>
                    <p className="font-medium text-white">{item.name}</p>
                    <p className="text-xs text-zinc-400">
                      Size {item.size} · {item.color} · Qty {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-semibold text-white tabular-nums">
                  {formatPkr(item.lineTotalPkr)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-sm pt-2">
            <div className="flex justify-between text-zinc-400">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatPkr(confirmedOrder.subtotalPkr)}</span>
            </div>
            {confirmedOrder.discountPkr > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount ({confirmedOrder.couponCode})</span>
                <span className="tabular-nums">-{formatPkr(confirmedOrder.discountPkr)}</span>
              </div>
            )}
            <div className="flex justify-between text-zinc-400">
              <span>Shipping</span>
              <span className="tabular-nums">
                {confirmedOrder.shippingPkr === 0
                  ? 'Free'
                  : formatPkr(confirmedOrder.shippingPkr)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-white pt-2 border-t border-zinc-800">
              <span>Total {confirmedOrder.paymentMethod === 'cod' ? 'Due on Delivery' : 'Paid'}</span>
              <span className="tabular-nums">{formatPkr(confirmedOrder.totalPkr)}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              type="button"
              onClick={() => onTrackOrder(confirmedOrder.orderNumber)}
              className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-widest transition-colors"
            >
              Track This Order
            </button>
            <button
              type="button"
              onClick={onBackToShop}
              className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white text-xs font-semibold uppercase tracking-widest transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (detailedItems.length === 0) {
      setErrorMsg('Your shopping bag is empty.');
      return;
    }

    let cardLast4: string | undefined;
    if (paymentMethod === 'online') {
      if (onlineProvider === 'Card') {
        const digits = cardNumber.replace(/\D/g, '');
        if (digits.length < 12 || !cardExpiry.trim() || cardCvc.trim().length < 3) {
          setErrorMsg('Please enter valid card number, expiry, and CVC.');
          return;
        }
        cardLast4 = digits.slice(-4);
      } else {
        const digits = walletAccount.replace(/\D/g, '');
        if (digits.length < 7) {
          setErrorMsg(`Please enter your ${onlineProvider} account or mobile number.`);
          return;
        }
        cardLast4 = digits.slice(-4);
      }
    }

    setSubmitting(true);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (authToken) {
        headers.Authorization = `Bearer ${authToken}`;
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          customerName,
          email,
          phone,
          address,
          city,
          postalCode,
          paymentMethod,
          onlineProvider,
          cardLast4,
          couponCode: appliedCoupon?.code,
          items: detailedItems.map((i) => ({
            productId: i.productId,
            size: i.size,
            color: i.color,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not complete your order.');
        setSubmitting(false);
        return;
      }

      setConfirmedOrder(data.order);
      onOrderSuccess(data.order);
    } catch {
      setErrorMsg('Network error while placing order. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button
        type="button"
        onClick={onBackToShop}
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-400 hover:text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Shop
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Checkout Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-red-500 font-semibold">
              Secure Checkout
            </p>
            <h1 className="font-display text-3xl font-bold text-white mt-1">
              Shipping & Payment
            </h1>
          </div>

          {errorMsg && (
            <div className="p-4 bg-red-950/50 border border-red-600/60 text-sm text-red-200">
              {errorMsg}
            </div>
          )}

          {/* Customer & Shipping Fields */}
          <div className="bg-[#111114] border border-zinc-800 p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-white">
              01. Delivery Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ali Raza"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ali@example.pk"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Mobile Number (WhatsApp / SMS Updates)
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 1234567"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">City</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                >
                  <option value="Lahore">Lahore</option>
                  <option value="Karachi">Karachi</option>
                  <option value="Islamabad">Islamabad</option>
                  <option value="Rawalpindi">Rawalpindi</option>
                  <option value="Faisalabad">Faisalabad</option>
                  <option value="Multan">Multan</option>
                  <option value="Peshawar">Peshawar</option>
                  <option value="Sialkot">Sialkot</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Complete Street Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House 14, Street 9, Gulberg III"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Postal Code</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="54660"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Selection */}
          <div className="bg-[#111114] border border-zinc-800 p-6 space-y-5">
            <h2 className="font-display text-lg font-semibold text-white">
              02. Payment Method
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`p-4 border text-left transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-red-600 bg-zinc-900'
                    : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <Banknote className="w-5 h-5 text-red-500" />
                  <span
                    className={`w-4 h-4 rounded-full border ${
                      paymentMethod === 'cod'
                        ? 'border-red-600 bg-red-600'
                        : 'border-zinc-600'
                    }`}
                  />
                </div>
                <p className="font-display text-sm font-bold text-white mt-3">
                  Cash on Delivery (COD)
                </p>
                <p className="text-xs text-zinc-400 mt-1">
                  Pay cash at your doorstep across Pakistan upon parcel inspection.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('online')}
                className={`p-4 border text-left transition-colors ${
                  paymentMethod === 'online'
                    ? 'border-red-600 bg-zinc-900'
                    : 'border-zinc-800 bg-zinc-950 hover:border-zinc-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <CreditCard className="w-5 h-5 text-red-500" />
                  <span
                    className={`w-4 h-4 rounded-full border ${
                      paymentMethod === 'online'
                        ? 'border-red-600 bg-red-600'
                        : 'border-zinc-600'
                    }`}
                  />
                </div>
                <p className="font-display text-sm font-bold text-white mt-3">
                  Online Payment
                </p>
                <p className="text-xs text-zinc-400 mt-1">
                  Visa / Mastercard, Raast ID, JazzCash, or Easypaisa instant checkout.
                </p>
              </button>
            </div>

            {paymentMethod === 'online' && (
              <div className="pt-4 border-t border-zinc-800 space-y-4">
                <div className="flex flex-wrap gap-2">
                  {(['Card', 'JazzCash', 'Easypaisa', 'Raast'] as const).map((prov) => (
                    <button
                      key={prov}
                      type="button"
                      onClick={() => setOnlineProvider(prov)}
                      className={`px-3.5 py-2 text-xs font-semibold border transition-colors ${
                        onlineProvider === prov
                          ? 'bg-white text-zinc-950 border-white'
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                      }`}
                    >
                      {prov}
                    </button>
                  ))}
                </div>

                {onlineProvider === 'Card' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-3">
                      <label className="block text-xs text-zinc-400 mb-1.5">
                        Card Number
                      </label>
                      <input
                        type="text"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        placeholder="4242 4242 4242 4242"
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white font-mono outline-none"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-zinc-400 mb-1.5">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        placeholder="08/29"
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white font-mono outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-zinc-400 mb-1.5">CVC</label>
                      <input
                        type="text"
                        value={cardCvc}
                        onChange={(e) => setCardCvc(e.target.value)}
                        placeholder="842"
                        className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white font-mono outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs text-zinc-400 mb-1.5">
                      {onlineProvider} Mobile / IBAN Account
                    </label>
                    <input
                      type="text"
                      value={walletAccount}
                      onChange={(e) => setWalletAccount(e.target.value)}
                      placeholder="0300 1234567"
                      className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white font-mono outline-none"
                    />
                  </div>
                )}

                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <Lock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Encrypted verification · Card details are never stored on disk.</span>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || detailedItems.length === 0}
            className="w-full py-4 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white text-xs font-bold uppercase tracking-[0.2em] transition-colors"
          >
            {submitting
              ? 'Processing Order...'
              : `Confirm Order — ${formatPkr(totalPkr)}`}
          </button>
        </form>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5">
          <div className="bg-[#111114] border border-zinc-800 p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-bold text-white pb-3 border-b border-zinc-800">
              Order Summary
            </h2>

            <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
              {detailedItems.map((item) => (
                <div
                  key={`${item.productId}-${item.size}-${item.color}`}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-16 object-cover border border-zinc-800 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-white truncate">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {item.size} · {item.color} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-white tabular-nums shrink-0">
                    {formatPkr(item.product.pricePkr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon Apply */}
            <div className="pt-3 border-t border-zinc-800 space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon code (LEOPARD15)"
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 text-xs text-white pl-8 pr-3 py-2.5 outline-none uppercase"
                  />
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!couponInput.trim()) return;
                    const res = await onApplyCoupon(couponInput.trim());
                    setCouponMsg(res.message);
                  }}
                  className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold uppercase"
                >
                  Apply
                </button>
              </div>
              {couponMsg && <p className="text-xs text-zinc-300">{couponMsg}</p>}
            </div>

            <div className="space-y-2 text-sm pt-3 border-t border-zinc-800">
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
                <span>Nationwide Delivery</span>
                <span className="tabular-nums text-zinc-200">
                  {shippingPkr === 0 ? 'Free' : formatPkr(shippingPkr)}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-white pt-3 border-t border-zinc-800">
                <span>Total</span>
                <span className="tabular-nums">{formatPkr(totalPkr)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-zinc-500 pt-2">
              <ShieldCheck className="w-4 h-4 text-red-500 shrink-0" />
              <span>14-day easy size exchange on every White Leopard order.</span>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
