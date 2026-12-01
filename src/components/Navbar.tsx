import React, { useState } from 'react';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  Menu,
  X,
} from 'lucide-react';
import { WhiteLeopardLogo } from './WhiteLeopardLogo';
import { UserProfile } from '../data/catalog';

export type NavDestination =
  | 'home'
  | 'shop'
  | 'shirts'
  | 'pants'
  | 'new-arrivals'
  | 'sale'
  | 'about'
  | 'contact';

interface NavbarProps {
  activeNav: NavDestination;
  onNavigate: (dest: NavDestination) => void;
  onOpenSearch: () => void;
  onOpenAccount: (tab?: 'track' | 'login' | 'register' | 'profile') => void;
  onOpenWishlist: () => void;
  onOpenCart: () => void;
  cartCount: number;
  wishlistCount: number;
  user: UserProfile | null;
}

const NAV_ITEMS: { id: NavDestination; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'shop', label: 'Shop' },
  { id: 'shirts', label: 'Shirts' },
  { id: 'pants', label: 'Pants' },
  { id: 'new-arrivals', label: 'New Arrivals' },
  { id: 'about', label: 'About Us' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeNav,
  onNavigate,
  onOpenSearch,
  onOpenAccount,
  onOpenWishlist,
  onOpenCart,
  cartCount,
  wishlistCount,
  user,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (dest: NavDestination) => {
    onNavigate(dest);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#09090B]/95 backdrop-blur-md border-b border-zinc-800/80 overflow-x-clip">
      {/* Continuous Transparent Running White Leopard Overlay */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 right-0 z-20 overflow-hidden flex items-center"
        aria-hidden="true"
      >
        <div className="animate-leopard-run flex items-center h-full">
          <video
            src="/assets/leopard-running-alpha.webm"
            autoPlay
            loop
            muted
            playsInline
            className="h-14 w-auto object-contain select-none"
          />
        </div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 animate-nav-reveal">
        {/* Left: White Leopard Logo + Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 sm:gap-3 text-left shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded"
        >
          <WhiteLeopardLogo className="h-9 sm:h-10 w-auto shrink-0" />
          <span className="font-display text-base sm:text-lg font-bold uppercase tracking-[0.14em] text-white whitespace-nowrap shrink-0">
            WHITE LEOPARD
          </span>
        </button>

        {/* Center: Clean Single-Line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-6 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 rounded ${
                  isActive ? 'text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-red-600" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Search, Account, Wishlist, Cart */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search products"
            className="w-10 h-10 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-900 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <Search className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={() => onOpenAccount(user ? 'profile' : 'login')}
            aria-label={user ? `Account: ${user.name}` : 'Account and Order Tracking'}
            className="w-10 h-10 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-900 rounded-md transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <User className="w-5 h-5" />
            {user && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-600" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Wishlist (${wishlistCount} items)`}
            className="w-10 h-10 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-900 rounded-md transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <Heart className="w-5 h-5" />
            {wishlistCount > 0 && (
              <span className="absolute top-1.5 right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-white text-[#09090B] text-[10px] font-bold tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Shopping bag (${cartCount} items)`}
            className="w-10 h-10 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-900 rounded-md transition-colors relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute top-1.5 right-1 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-red-600 text-white text-[10px] font-bold tabular-nums">
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden w-10 h-10 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-zinc-900 rounded-md transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#09090B] border-t border-zinc-800 px-4 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-zinc-900 text-white border-b border-red-600/40'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-900/60'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-zinc-800 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAccount('track');
              }}
              className="w-full px-3 py-2.5 text-left text-sm font-medium text-red-500 hover:bg-zinc-900 rounded-md"
            >
              Track Order
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
