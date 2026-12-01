import React, { useState } from 'react';
import {
  ArrowRight,
  MapPin,
  Send,
  Star,
} from 'lucide-react';
import {
  CUSTOMER_REVIEWS,
  HERO_IMAGE,
  IMG_CARGO,
  IMG_POLO,
  PANT_SUBCATEGORIES,
  Product,
  SHIRT_SUBCATEGORIES,
  SizeOption,
  Subcategory,
} from '../data/catalog';
import { ProductCard } from './ProductCard';
import { WhiteLeopardLogo } from './WhiteLeopardLogo';

interface HomeSectionsProps {
  products: Product[];
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, size: SizeOption, color: string) => void;
  onShopCategory: (category: 'shirts' | 'pants', subcategory?: Subcategory) => void;
  onShopCollection: (collection: 'new' | 'best-sellers' | 'sale' | 'all') => void;
}

export const HomeSections: React.FC<HomeSectionsProps> = ({
  products,
  wishlistIds,
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
  onShopCategory,
  onShopCollection,
}) => {
  const [activeShowcase, setActiveShowcase] = useState<
    'featured' | 'best-sellers' | 'new' | 'sale'
  >('featured');

  const showcaseProducts = (() => {
    if (activeShowcase === 'best-sellers') {
      return products.filter((p) => p.isBestSeller).slice(0, 6);
    }
    if (activeShowcase === 'new') {
      return products.filter((p) => p.isNewArrival).slice(0, 6);
    }
    if (activeShowcase === 'sale') {
      return products.filter((p) => p.isOnSale).slice(0, 6);
    }
    return [
      products.find((p) => p.id === 'wl-polo-01'),
      products.find((p) => p.id === 'wl-cargo-01'),
      products.find((p) => p.id === 'wl-button-01'),
      products.find((p) => p.id === 'wl-printed-01'),
      products.find((p) => p.id === 'wl-trouser-01'),
      products.find((p) => p.id === 'wl-chino-01'),
    ].filter((p): p is Product => Boolean(p));
  })();

  return (
    <div>
      {/* 1. Full-Width Luxury Hero Banner */}
      <section className="relative w-full min-h-[78vh] lg:min-h-[84vh] flex items-center overflow-hidden bg-[#09090B] border-b border-zinc-800/80">
        <img
          src={HERO_IMAGE}
          alt="Male fashion models wearing White Leopard tailored casual shirts and cargo pants"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        {/* Measured Contrast Scrim */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#09090B] via-[#09090B]/75 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#09090B] via-transparent to-[#09090B]/40"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="max-w-2xl space-y-6">
            {/* Prominent White Leopard Crest */}
            <div className="inline-flex items-center gap-3.5">
              <WhiteLeopardLogo className="h-14 sm:h-16 w-auto shrink-0" />
              <div className="h-8 w-px bg-zinc-700" aria-hidden="true" />
              <span className="text-xs uppercase tracking-[0.26em] text-zinc-300 font-semibold">
                White Leopard · Menswear
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[4rem] font-extrabold tracking-tight text-white leading-[1.06] text-balance">
              WEAR YOUR CONFIDENCE.
            </h1>

            <p className="text-lg sm:text-xl text-zinc-300 font-normal max-w-xl leading-relaxed">
              Redefine Your Everyday Style. Heavyweight casual shirts and precision-tapered
              pants engineered in obsidian black, crimson, and bone white.
            </p>

            {/* Primary Dual CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onShopCategory('shirts')}
                className="px-7 py-3.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-[0.2em] transition-colors inline-flex items-center gap-2.5"
              >
                Shop Shirts
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onShopCategory('pants')}
                className="px-7 py-3.5 bg-white hover:bg-zinc-200 text-zinc-950 text-xs font-bold uppercase tracking-[0.2em] transition-colors inline-flex items-center gap-2.5"
              >
                Shop Pants
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Dual Category Gateway: Casual Shirts & Casual Pants */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {/* Casual Shirts Gateway */}
          <div className="group relative bg-[#111114] border border-zinc-800 overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-red-500 font-semibold">
                  Category 01
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
                  Casual Shirts
                </h2>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                  Structured collars, Supima jersey, and relaxed overshirts built for clean daily
                  layering.
                </p>
                <div className="flex flex-wrap gap-2 mt-5">
                  {SHIRT_SUBCATEGORIES.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => onShopCategory('shirts', sub)}
                      className="text-xs text-zinc-300 hover:text-white underline decoration-zinc-700 hover:decoration-red-600 underline-offset-4 transition-colors"
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onShopCategory('shirts')}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white group-hover:text-red-500 transition-colors w-fit"
              >
                Explore All Shirts
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="sm:col-span-6 relative min-h-[240px] bg-zinc-900 overflow-hidden">
              <img
                src={IMG_POLO}
                alt="White Leopard Casual Shirts Collection"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>

          {/* Casual Pants Gateway */}
          <div className="group relative bg-[#111114] border border-zinc-800 overflow-hidden grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-red-500 font-semibold">
                  Category 02
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mt-2">
                  Casual Pants
                </h2>
                <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                  Tapered utility cargos, 4-way stretch chinos, selvedge denim, and tailored
                  pleated trousers.
                </p>
                <div className="flex flex-wrap gap-2 mt-5">
                  {PANT_SUBCATEGORIES.map((sub) => (
                    <button
                      key={sub}
                      type="button"
                      onClick={() => onShopCategory('pants', sub)}
                      className="text-xs text-zinc-300 hover:text-white underline decoration-zinc-700 hover:decoration-red-600 underline-offset-4 transition-colors"
                    >
                      {sub}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onShopCategory('pants')}
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-white group-hover:text-red-500 transition-colors w-fit"
              >
                Explore All Pants
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="sm:col-span-6 relative min-h-[240px] bg-zinc-900 overflow-hidden">
              <img
                src={IMG_CARGO}
                alt="White Leopard Casual Pants Collection"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Curated Collection Grid (Featured / Best Sellers / New Arrivals / Sale) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-zinc-800">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-red-500 font-semibold">
              Curated Edit
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-1.5">
              Signature Releases
            </h2>
          </div>

          {/* Interactive Collection Filter Tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'featured', label: 'Featured' },
                { id: 'best-sellers', label: 'Best Sellers' },
                { id: 'new', label: 'New Arrivals' },
                { id: 'sale', label: 'Sale' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveShowcase(tab.id)}
                className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                  activeShowcase === tab.id
                    ? tab.id === 'sale'
                      ? 'bg-red-600 text-white'
                      : 'bg-white text-zinc-950'
                    : 'bg-[#111114] text-zinc-400 hover:text-white border border-zinc-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mt-8">
          {showcaseProducts.map((product) => (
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

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() =>
              onShopCollection(activeShowcase === 'featured' ? 'all' : activeShowcase)
            }
            className="px-8 py-3.5 border border-zinc-700 hover:border-red-600 text-white text-xs font-bold uppercase tracking-[0.2em] transition-colors inline-flex items-center gap-2"
          >
            View Complete Catalog
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 4. Promotional Sale Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="relative bg-[#111114] border border-zinc-800 p-8 sm:p-12 overflow-hidden flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.22em] text-red-500 font-bold">
              Limited Archive Offer
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white text-balance">
              Save Up to 20% on Seasonal Essentials & Use Code LEOPARD15
            </h2>
            <p className="text-sm text-zinc-400">
              Complimentary nationwide Cash on Delivery on orders over PKR 8,000. Stack seasonal
              markdowns with instant checkout savings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onShopCollection('sale')}
            className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-[0.2em] transition-colors shrink-0"
          >
            Shop Sale Pieces
          </button>
        </div>
      </section>

      {/* 5. Customer Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 border-t border-zinc-800/80 mt-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-red-500 font-semibold">
              Verified Clients
            </p>
            <h2 className="font-display text-3xl font-bold text-white mt-1">
              Worn Across Pakistan
            </h2>
          </div>
          <p className="text-sm text-zinc-400 tabular-nums">
            4.9 / 5.0 average rating across 1,000+ delivered orders
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CUSTOMER_REVIEWS.map((rev) => (
            <article
              key={rev.id}
              className="bg-[#111114] border border-zinc-800/80 p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-1 text-red-500" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: rev.rating }).map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-zinc-300 leading-relaxed">"{rev.comment}"</p>
              </div>
              <div className="pt-4 border-t border-zinc-800/70">
                <p className="font-display text-sm font-semibold text-white">
                  {rev.author}
                </p>
                <p className="text-xs text-zinc-500 mt-0.5">
                  {rev.city} · {rev.purchasedItem}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export const AboutSection: React.FC<{ onShopAll: () => void }> = ({ onShopAll }) => {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-6 space-y-6">
          <div className="inline-flex items-center gap-3">
            <WhiteLeopardLogo className="h-12 w-auto shrink-0" />
            <span className="text-xs uppercase tracking-[0.22em] text-red-500 font-semibold">
              Our Identity
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-tight text-balance">
            Quiet Strength. Uncompromising Tailoring.
          </h1>
          <p className="text-base text-zinc-300 leading-relaxed">
            Born from the intersection of architectural menswear and Pakistani textile heritage,
            White Leopard was established with a singular discipline: eliminate disposable fast
            fashion and replace it with shirts and pants engineered to command every room.
          </p>
          <p className="text-sm text-zinc-400 leading-relaxed">
            The White Leopard emblem represents composure under pressure, precision movement,
            and sharp contrast. Every garment begins with heavyweight 260–320 GSM combed cotton,
            French linen blends, and four-way stretch compact twills milled for humid summers and
            crisp winter nights alike.
          </p>

          <div className="grid grid-cols-3 gap-6 pt-4 border-t border-zinc-800">
            <div>
              <p className="font-display text-2xl font-bold text-white tabular-nums">280+</p>
              <p className="text-xs text-zinc-500 mt-1">GSM Heavyweight Cotton</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-white tabular-nums">10</p>
              <p className="text-xs text-zinc-500 mt-1">Core Shirt & Pant Cuts</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-red-500 tabular-nums">48h</p>
              <p className="text-xs text-zinc-500 mt-1">Major City Dispatch</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onShopAll}
            className="px-7 py-3.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-[0.2em] transition-colors inline-flex items-center gap-2"
          >
            Explore the Collection
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] bg-[#111114] border border-zinc-800 overflow-hidden">
            <img
              src={HERO_IMAGE}
              alt="White Leopard Atelier Editorial"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export const ContactSection: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Sizing & Fit Inquiry');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: data.error || 'Unable to send message.' });
      } else {
        setFeedback({ type: 'ok', text: data.message });
        setName('');
        setEmail('');
        setPhone('');
        setMessage('');
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error. Please try again.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-red-500 font-semibold">
              Concierge & Flagship
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2">
              Contact White Leopard
            </h1>
            <p className="text-sm text-zinc-400 mt-3 leading-relaxed">
              Questions on sizing, bulk studio orders, or Cash on Delivery tracking? Connect with
              our client team directly.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4 p-4 bg-[#111114] border border-zinc-800">
              <MapPin className="w-5 h-5 text-red-500 shrink-0" />
              <div>
                <p className="text-xs uppercase tracking-wider text-zinc-500">
                  Lahore Flagship Studio
                </p>
                <p className="text-sm font-semibold text-white mt-0.5">
                  MM Alam Road, Gulberg III, Lahore · Mon–Sat 11AM–9PM
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="bg-[#111114] border border-zinc-800 p-6 sm:p-8 space-y-5"
          >
            <h2 className="font-display text-xl font-bold text-white">Send a Message</h2>
            {feedback && (
              <div
                className={`p-3.5 border text-xs ${
                  feedback.type === 'ok'
                    ? 'bg-emerald-950/40 border-emerald-600/50 text-emerald-200'
                    : 'bg-red-950/40 border-red-600/50 text-red-200'
                }`}
              >
                {feedback.text}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Your Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Bilal Ahmed"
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
                  placeholder="bilal@example.pk"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Phone / WhatsApp</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+92 300 0000000"
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Topic</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                >
                  <option value="Sizing & Fit Inquiry">Sizing & Fit Inquiry</option>
                  <option value="Order Status & Tracking">Order Status & Tracking</option>
                  <option value="Exchange & Return">Exchange & Return</option>
                  <option value="General Inquiry">General Inquiry</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs text-zinc-400 mb-1.5">Message</label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="How can our concierge assist you?"
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="px-7 py-3.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-[0.2em] inline-flex items-center gap-2 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              {sending ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};
