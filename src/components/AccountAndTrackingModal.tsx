import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  LogOut,
  Package,
  Search,
  Truck,
  UserCheck,
  X,
} from 'lucide-react';
import { Order, OrderStatus, UserProfile, formatPkr } from '../data/catalog';

interface AccountAndTrackingModalProps {
  open: boolean;
  initialTab: 'track' | 'login' | 'register' | 'profile';
  initialOrderNumber?: string;
  onClose: () => void;
  user: UserProfile | null;
  authToken: string | null;
  onAuthSuccess: (user: UserProfile, token: string) => void;
  onLogout: () => void;
}

const ORDER_STAGES: OrderStatus[] = [
  'Confirmed',
  'Quality Check',
  'Dispatched',
  'Out for Delivery',
  'Delivered',
];

export const AccountAndTrackingModal: React.FC<AccountAndTrackingModalProps> = ({
  open,
  initialTab,
  initialOrderNumber,
  onClose,
  user,
  authToken,
  onAuthSuccess,
  onLogout,
}) => {
  const [tab, setTab] = useState<'track' | 'login' | 'register' | 'profile'>(initialTab);

  // Tracking State
  const [trackInput, setTrackInput] = useState(initialOrderNumber || 'WL-2026-1042');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);
  const [trackLoading, setTrackLoading] = useState(false);

  // Auth Forms
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('+92 ');
  const [regCity, setRegCity] = useState('Lahore');
  const [regPassword, setRegPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Signed-in User Orders
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [loadingMyOrders, setLoadingMyOrders] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTab(initialTab);
    setAuthError(null);
    if (initialOrderNumber) {
      setTrackInput(initialOrderNumber);
      lookupOrder(initialOrderNumber);
    } else if (initialTab === 'track' && !trackedOrder) {
      lookupOrder('WL-2026-1042');
    }
  }, [open, initialTab, initialOrderNumber]);

  useEffect(() => {
    if (open && user && authToken && tab === 'profile') {
      setLoadingMyOrders(true);
      fetch('/api/orders/mine', {
        headers: { Authorization: `Bearer ${authToken}` },
      })
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data.orders)) {
            setMyOrders(data.orders);
          }
        })
        .catch(() => {})
        .finally(() => setLoadingMyOrders(false));
    }
  }, [open, user, authToken, tab]);

  const lookupOrder = async (orderNum: string) => {
    const clean = orderNum.trim().toUpperCase();
    if (!clean) return;
    setTrackLoading(true);
    setTrackError(null);
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(clean)}`);
      const data = await res.json();
      if (!res.ok) {
        setTrackedOrder(null);
        setTrackError(data.error || 'Order not found.');
      } else {
        setTrackedOrder(data.order);
      }
    } catch {
      setTrackError('Unable to reach order tracking service.');
    } finally {
      setTrackLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Sign in failed.');
        setAuthLoading(false);
        return;
      }
      onAuthSuccess(data.user, data.token);
      setTab('profile');
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          phone: regPhone,
          city: regCity,
          password: regPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Registration failed.');
        setAuthLoading(false);
        return;
      }
      onAuthSuccess(data.user, data.token);
      setTab('profile');
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  if (!open) return null;

  const activeStageIndex = trackedOrder
    ? ORDER_STAGES.indexOf(trackedOrder.status)
    : -1;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl bg-[#111114] border border-zinc-800 max-h-[90vh] flex flex-col">
        {/* Header & Tabs */}
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto">
            {user ? (
              <button
                type="button"
                onClick={() => setTab('profile')}
                className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider whitespace-nowrap shrink-0 ${
                  tab === 'profile'
                    ? 'bg-red-600 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                My Account
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setTab('login');
                  }}
                  className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider whitespace-nowrap shrink-0 ${
                    tab === 'login'
                      ? 'bg-red-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setTab('register');
                  }}
                  className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider whitespace-nowrap shrink-0 ${
                    tab === 'register'
                      ? 'bg-red-600 text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  Create Account
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setTab('track')}
              className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider whitespace-nowrap shrink-0 ${
                tab === 'track'
                  ? 'bg-red-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Track Order
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close account and order tracking modal"
            className="text-zinc-400 hover:text-white p-1.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {tab === 'track' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Track Your Shipment
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Enter your White Leopard order number to check live dispatch status.
                </p>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  lookupOrder(trackInput);
                }}
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={trackInput}
                    onChange={(e) => setTrackInput(e.target.value)}
                    placeholder="WL-2026-1042"
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 pl-9 pr-3 py-2.5 text-sm font-mono text-white uppercase outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={trackLoading}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider"
                >
                  {trackLoading ? '...' : 'Track'}
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                <span>Sample orders:</span>
                <button
                  type="button"
                  onClick={() => {
                    setTrackInput('WL-2026-1042');
                    lookupOrder('WL-2026-1042');
                  }}
                  className="font-mono text-zinc-300 hover:text-red-500 underline"
                >
                  WL-2026-1042
                </button>
                <span>·</span>
                <button
                  type="button"
                  onClick={() => {
                    setTrackInput('WL-2026-1039');
                    lookupOrder('WL-2026-1039');
                  }}
                  className="font-mono text-zinc-300 hover:text-red-500 underline"
                >
                  WL-2026-1039
                </button>
              </div>

              {trackError && (
                <div className="p-4 bg-red-950/40 border border-red-600/50 text-xs text-red-200">
                  {trackError}
                </div>
              )}

              {trackedOrder && (
                <div className="bg-zinc-950 border border-zinc-800 p-5 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-zinc-800">
                    <div>
                      <p className="font-mono text-sm font-bold text-white">
                        {trackedOrder.orderNumber}
                      </p>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {trackedOrder.courier}
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-red-600/15 border border-red-600/40 text-red-400 text-xs font-semibold">
                      {trackedOrder.status}
                    </span>
                  </div>

                  {/* 5-Stage Progress Bar */}
                  <div className="grid grid-cols-5 gap-2">
                    {ORDER_STAGES.map((stage, idx) => {
                      const done = idx <= activeStageIndex;
                      return (
                        <div key={stage} className="space-y-2">
                          <div
                            className={`h-1.5 w-full ${
                              done ? 'bg-red-600' : 'bg-zinc-800'
                            }`}
                          />
                          <p
                            className={`text-[11px] leading-tight ${
                              done ? 'text-white font-medium' : 'text-zinc-600'
                            }`}
                          >
                            {stage}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex items-start gap-2.5 text-xs text-zinc-300 bg-[#111114] p-3 border border-zinc-800/80">
                    <Truck className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <span>{trackedOrder.trackingNote}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-xs pt-2 border-t border-zinc-800/80">
                    <div>
                      <p className="text-zinc-500">Destination</p>
                      <p className="text-zinc-200 mt-0.5">
                        {trackedOrder.customerName} · {trackedOrder.city}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-zinc-500">Order Total</p>
                      <p className="text-white font-bold tabular-nums mt-0.5">
                        {formatPkr(trackedOrder.totalPkr)} ({trackedOrder.paymentLabel})
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Customer Sign In
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Access your White Leopard order history and saved delivery details.
                </p>
              </div>
              {authError && (
                <div className="p-3 bg-red-950/50 border border-red-600/60 text-xs text-red-200">
                  {authError}
                </div>
              )}
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Email</label>
                <input
                  type="email"
                  required
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">Password</label>
                <input
                  type="password"
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-widest transition-colors"
              >
                {authLoading ? 'Signing In...' : 'Sign In'}
              </button>
              <p className="text-xs text-zinc-400 text-center">
                New to White Leopard?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setAuthError(null);
                    setTab('register');
                  }}
                  className="text-white underline hover:text-red-500"
                >
                  Create an account
                </button>
              </p>
            </form>
          )}

          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Create Customer Account
                </h2>
                <p className="text-xs text-zinc-400 mt-1">
                  Join White Leopard for faster checkout and real-time order history.
                </p>
              </div>
              {authError && (
                <div className="p-3 bg-red-950/50 border border-red-600/60 text-xs text-red-200">
                  {authError}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Hamza Khan"
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Email</label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="hamza@example.pk"
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">Phone</label>
                  <input
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-zinc-400 mb-1.5">City</label>
                  <input
                    type="text"
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1.5">
                  Password (min 6 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 focus:border-red-600 px-3.5 py-2.5 text-sm text-white outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-widest transition-colors"
              >
                {authLoading ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}

          {tab === 'profile' && user && (
            <div className="space-y-6">
              <div className="flex items-center justify-between bg-zinc-950 border border-zinc-800 p-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-red-600 text-white font-display font-bold flex items-center justify-center">
                    {user.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-bold text-white">{user.name}</h3>
                      <UserCheck className="w-4 h-4 text-emerald-400" />
                    </div>
                    <p className="text-xs text-zinc-400">
                      {user.email} · {user.city}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    setTab('login');
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs text-zinc-300 hover:text-white border border-zinc-800 hover:border-zinc-700"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs uppercase tracking-wider text-zinc-400 font-semibold flex items-center gap-2">
                  <Package className="w-4 h-4 text-red-500" />
                  Your Recent Orders
                </h4>
                {loadingMyOrders ? (
                  <p className="text-xs text-zinc-400 py-4">Loading order history...</p>
                ) : myOrders.length === 0 ? (
                  <div className="p-6 border border-zinc-800 text-center text-xs text-zinc-400">
                    No orders placed under this account yet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {myOrders.map((ord) => (
                      <div
                        key={ord.orderNumber}
                        className="p-4 bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="font-mono text-sm font-bold text-white">
                            {ord.orderNumber}
                          </p>
                          <p className="text-xs text-zinc-400 mt-0.5">
                            {ord.items.length} item(s) · {ord.paymentLabel}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-white tabular-nums">
                            {formatPkr(ord.totalPkr)}
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setTrackInput(ord.orderNumber);
                              lookupOrder(ord.orderNumber);
                              setTab('track');
                            }}
                            className="text-xs text-red-500 hover:text-red-400 underline mt-1 inline-flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            Track ({ord.status})
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
