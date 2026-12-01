import React, { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import { WhiteLeopardLogo } from './WhiteLeopardLogo';
import { NavDestination } from './Navbar';

interface FooterProps {
  onNavigate: (dest: NavDestination) => void;
  onOpenTracking: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onOpenTracking }) => {
  const [email, setEmail] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [subscribing, setSubscribing] = useState(false);
  const [policyModal, setPolicyModal] = useState<'shipping' | 'returns' | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribing(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setStatusMsg(data.message || data.error || 'Subscribed!');
      if (res.ok) setEmail('');
    } catch {
      setStatusMsg('Could not subscribe right now.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="bg-[#050507] border-t border-zinc-800/80 text-zinc-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-3">
              <WhiteLeopardLogo className="h-10 w-auto shrink-0" />
              <span className="font-display text-lg font-bold tracking-[0.14em] text-white">
                WHITE LEOPARD
              </span>
            </div>
            <p className="text-sm leading-relaxed text-zinc-400 max-w-sm">
              Architectural menswear engineered in Pakistan. Tailored casual shirts and
              tactical trousers crafted for confident everyday presence.
            </p>
            {/* Social Media Icons */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="White Leopard Instagram"
                className="w-9 h-9 border border-zinc-800 hover:border-red-600 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="White Leopard Facebook"
                className="w-9 h-9 border border-zinc-800 hover:border-red-600 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noreferrer"
                aria-label="White Leopard TikTok"
                className="w-9 h-9 border border-zinc-800 hover:border-red-600 flex items-center justify-center text-zinc-300 hover:text-white transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
            </div>
          </div>

          {/* Quick Navigation */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-white">
              Shop
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('shirts')}
                  className="hover:text-white transition-colors"
                >
                  Casual Shirts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('pants')}
                  className="hover:text-white transition-colors"
                >
                  Casual Pants
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('new-arrivals')}
                  className="hover:text-white transition-colors"
                >
                  New Arrivals
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('sale')}
                  className="text-red-500 hover:text-red-400 transition-colors"
                >
                  Archive Sale
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Support & Policies */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-white">
              Client Care
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <button
                  type="button"
                  onClick={onOpenTracking}
                  className="hover:text-white transition-colors"
                >
                  Track Your Order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal('shipping')}
                  className="hover:text-white transition-colors"
                >
                  Shipping Policy (Pakistan)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPolicyModal('returns')}
                  className="hover:text-white transition-colors"
                >
                  14-Day Return & Exchange
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="hover:text-white transition-colors"
                >
                  Concierge Support
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-[0.2em] text-white">
              Private Access
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Receive early drop access and unlock{' '}
              <span className="text-white font-semibold">10% off</span> with code WELCOME10.
            </p>
            <form onSubmit={handleSubscribe} className="flex">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 min-w-0 bg-[#111114] border border-zinc-800 focus:border-red-600 px-3 py-2.5 text-xs text-white outline-none"
              />
              <button
                type="submit"
                disabled={subscribing}
                aria-label="Subscribe to newsletter"
                className="px-3.5 bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transition-colors shrink-0"
              >
                {subscribing ? <Check className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
            {statusMsg && <p className="text-xs text-emerald-400">{statusMsg}</p>}
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} White Leopard Menswear. All rights reserved.</p>
          <p>Lahore · Karachi · Islamabad — Cash on Delivery & Online Payments</p>
        </div>
      </div>

      {/* Policy Modal */}
      {policyModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111114] border border-zinc-800 max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="font-display text-lg font-bold text-white">
                {policyModal === 'shipping'
                  ? 'Nationwide Shipping Policy'
                  : '14-Day Exchange & Return Policy'}
              </h3>
              <button
                type="button"
                onClick={() => setPolicyModal(null)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {policyModal === 'shipping' ? (
              <div className="space-y-3 text-sm text-zinc-300 leading-relaxed">
                <p>
                  We dispatch orders within 24 hours from our Lahore fulfillment studio via TCS
                  and Leopards Courier.
                </p>
                <p>
                  Orders above <strong className="text-white">PKR 8,000</strong> qualify for
                  complimentary nationwide delivery. Standard delivery under PKR 8,000 is a flat
                  PKR 350.
                </p>
                <p>
                  Lahore, Islamabad, and Karachi deliveries arrive in 1–3 business days; all
                  other cities in 2–4 business days.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm text-zinc-300 leading-relaxed">
                <p>
                  Unworn, unwashed garments with original White Leopard tags intact can be
                  exchanged or returned within <strong className="text-white">14 days</strong>{' '}
                  of delivery.
                </p>
                <p>
                  Complimentary doorstep size pickup is available in major cities—simply contact
                  our WhatsApp concierge with your Order Number.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </footer>
  );
};
