import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  CartItem,
  Order,
  PRODUCTS,
  Product,
  SizeOption,
  Subcategory,
  UserProfile,
} from './data/catalog';
import { NavDestination, Navbar } from './components/Navbar';
import { CatalogFilters, CatalogView } from './components/CatalogView';
import { ProductDetailView } from './components/ProductDetailView';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { SearchModal } from './components/SearchModal';
import { CheckoutView } from './components/CheckoutView';
import { AccountAndTrackingModal } from './components/AccountAndTrackingModal';
import { AboutSection, ContactSection, HomeSections } from './components/HomeSections';
import { Footer } from './components/Footer';

type PageView = 'home' | 'catalog' | 'product' | 'checkout' | 'about' | 'contact';

const DEFAULT_FILTERS: CatalogFilters = {
  query: '',
  category: 'all',
  subcategory: 'all',
  collection: 'all',
  size: 'all',
  color: 'all',
  sort: 'featured',
};

export default function App() {
  const [products] = useState<Product[]>(PRODUCTS);
  const [view, setView] = useState<PageView>('home');
  const [activeNav, setActiveNav] = useState<NavDestination>('home');
  const [filters, setFilters] = useState<CatalogFilters>(DEFAULT_FILTERS);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Persistent Shopping Bag & Wishlist in browser storage (non-sensitive UX convenience)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('wl_cart_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('wl_wishlist_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Coupon state
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountPkr: number;
    message: string;
  } | null>(null);

  // Auth state kept strictly in React memory (never persisted to localStorage)
  const [user, setUser] = useState<UserProfile | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);

  // Drawers & Modals
  const [promoVisible, setPromoVisible] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [accountModal, setAccountModal] = useState<{
    open: boolean;
    tab: 'track' | 'login' | 'register' | 'profile';
    orderNumber?: string;
  }>({ open: false, tab: 'track' });

  // Sync cart & wishlist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('wl_cart_v1', JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('wl_wishlist_v1', JSON.stringify(wishlistIds));
    } catch {
      // Ignore storage errors
    }
  }, [wishlistIds]);

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const prod = products.find((p) => p.id === item.productId);
        return sum + (prod ? prod.pricePkr * item.quantity : 0);
      }, 0),
    [cart, products],
  );

  // Re-validate coupon automatically if cart subtotal changes
  useEffect(() => {
    if (!appliedCoupon) return;
    if (cartSubtotal === 0) {
      setAppliedCoupon(null);
      return;
    }
    fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: appliedCoupon.code, subtotalPkr: cartSubtotal }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (res.ok && data.valid) {
          setAppliedCoupon({
            code: data.code,
            discountPkr: data.discountPkr,
            message: data.message,
          });
        } else {
          setAppliedCoupon(null);
        }
      })
      .catch(() => {});
  }, [cartSubtotal]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (dest: NavDestination) => {
    setActiveNav(dest);
    if (dest === 'home') {
      setView('home');
    } else if (dest === 'shop') {
      setFilters(DEFAULT_FILTERS);
      setView('catalog');
    } else if (dest === 'shirts') {
      setFilters({ ...DEFAULT_FILTERS, category: 'shirts' });
      setView('catalog');
    } else if (dest === 'pants') {
      setFilters({ ...DEFAULT_FILTERS, category: 'pants' });
      setView('catalog');
    } else if (dest === 'new-arrivals') {
      setFilters({ ...DEFAULT_FILTERS, collection: 'new' });
      setView('catalog');
    } else if (dest === 'sale') {
      setFilters({ ...DEFAULT_FILTERS, collection: 'sale' });
      setView('catalog');
    } else if (dest === 'about') {
      setView('about');
    } else if (dest === 'contact') {
      setView('contact');
    }
    scrollToTop();
  };

  const handleShopCategory = (category: 'shirts' | 'pants', subcategory?: Subcategory) => {
    setActiveNav(category);
    setFilters({
      ...DEFAULT_FILTERS,
      category,
      subcategory: subcategory || 'all',
    });
    setView('catalog');
    scrollToTop();
  };

  const handleShopCollection = (collection: 'new' | 'best-sellers' | 'sale' | 'all') => {
    setActiveNav(collection === 'new' ? 'new-arrivals' : collection === 'sale' ? 'sale' : 'shop');
    setFilters({
      ...DEFAULT_FILTERS,
      collection,
    });
    setView('catalog');
    scrollToTop();
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setView('product');
    scrollToTop();
  };

  const handleAddToCart = (
    product: Product,
    size: SizeOption,
    color: string,
    quantity = 1,
    openDrawer = true,
  ) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.productId === product.id && i.size === size && i.color === color,
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: Math.min(20, updated[idx].quantity + quantity),
        };
        return updated;
      }
      return [...prev, { productId: product.id, size, color, quantity }];
    });
    if (openDrawer) {
      setCartOpen(true);
    }
  };

  const handleBuyNow = (
    product: Product,
    size: SizeOption,
    color: string,
    quantity: number,
  ) => {
    handleAddToCart(product, size, color, quantity, false);
    setCartOpen(false);
    setView('checkout');
    scrollToTop();
  };

  const handleUpdateQuantity = (
    productId: string,
    size: SizeOption,
    color: string,
    delta: number,
  ) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId && item.size === size && item.color === color) {
            const nextQty = item.quantity + delta;
            return nextQty > 0 ? { ...item, quantity: Math.min(20, nextQty) } : null;
          }
          return item;
        })
        .filter((x): x is CartItem => x !== null),
    );
  };

  const handleRemoveCartItem = (productId: string, size: SizeOption, color: string) => {
    setCart((prev) =>
      prev.filter(
        (i) => !(i.productId === productId && i.size === size && i.color === color),
      ),
    );
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  };

  const handleApplyCoupon = async (
    code: string,
  ): Promise<{ ok: boolean; message: string }> => {
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotalPkr: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        return { ok: false, message: data.message || 'Invalid coupon code.' };
      }
      setAppliedCoupon({
        code: data.code,
        discountPkr: data.discountPkr,
        message: data.message,
      });
      return { ok: true, message: data.message };
    } catch {
      return { ok: false, message: 'Could not verify coupon.' };
    }
  };

  const handleOrderSuccess = (_order: Order) => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const relatedProducts = useMemo(() => {
    if (!selectedProduct) return [];
    const sameCat = products.filter(
      (p) => p.id !== selectedProduct.id && p.category === selectedProduct.category,
    );
    const others = products.filter(
      (p) => p.id !== selectedProduct.id && p.category !== selectedProduct.category,
    );
    return [...sameCat, ...others].slice(0, 3);
  }, [selectedProduct, products]);

  const totalCartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-zinc-100">
      {/* Slim Non-Sticky Promotional Bar (<= 40px) */}
      {promoVisible && (
        <div className="bg-red-600 text-white text-xs px-4 py-2 flex items-center justify-center relative">
          <div className="flex items-center gap-3 text-center pr-6">
            <span className="font-medium">
              Free Nationwide Delivery Over PKR 8,000 · Use Code{' '}
              <strong className="font-mono">LEOPARD15</strong> for 15% Off
            </span>
            <button
              type="button"
              onClick={() => handleShopCollection('sale')}
              className="underline font-semibold whitespace-nowrap shrink-0 hover:text-zinc-100"
            >
              Shop Sale
            </button>
          </div>
          <button
            type="button"
            onClick={() => setPromoVisible(false)}
            aria-label="Dismiss promotional banner"
            className="absolute right-3 p-1 hover:bg-red-700 rounded"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Sticky Black Navigation Bar */}
      <Navbar
        activeNav={activeNav}
        onNavigate={handleNavigate}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAccount={(tab) =>
          setAccountModal({
            open: true,
            tab: tab || (user ? 'profile' : 'login'),
          })
        }
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenCart={() => setCartOpen(true)}
        cartCount={totalCartCount}
        wishlistCount={wishlistIds.length}
        user={user}
      />

      {/* Active Page Content */}
      <main className="flex-1">
        {view === 'home' && (
          <>
            <HomeSections
              products={products}
              wishlistIds={wishlistIds}
              onToggleWishlist={handleToggleWishlist}
              onSelectProduct={handleSelectProduct}
              onQuickAdd={(p, sz, col) => handleAddToCart(p, sz, col, 1, true)}
              onShopCategory={handleShopCategory}
              onShopCollection={handleShopCollection}
            />
            <div className="border-t border-zinc-800/80">
              <AboutSection onShopAll={() => handleShopCollection('all')} />
            </div>
            <div className="border-t border-zinc-800/80">
              <ContactSection />
            </div>
          </>
        )}

        {view === 'catalog' && (
          <CatalogView
            products={products}
            filters={filters}
            onChangeFilters={setFilters}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onSelectProduct={handleSelectProduct}
            onQuickAdd={(p, sz, col) => handleAddToCart(p, sz, col, 1, true)}
          />
        )}

        {view === 'product' && selectedProduct && (
          <ProductDetailView
            key={selectedProduct.id}
            product={selectedProduct}
            relatedProducts={relatedProducts}
            isWishlisted={wishlistIds.includes(selectedProduct.id)}
            onToggleWishlist={handleToggleWishlist}
            onBack={() => {
              setView('catalog');
              scrollToTop();
            }}
            onSelectProduct={handleSelectProduct}
            onAddToCart={(p, sz, col, qty) => handleAddToCart(p, sz, col, qty, true)}
            onBuyNow={handleBuyNow}
          />
        )}

        {view === 'checkout' && (
          <CheckoutView
            items={cart}
            products={products}
            user={user}
            authToken={authToken}
            appliedCoupon={appliedCoupon}
            onApplyCoupon={handleApplyCoupon}
            onBackToShop={() => {
              setView('catalog');
              scrollToTop();
            }}
            onOrderSuccess={handleOrderSuccess}
            onTrackOrder={(orderNumber) =>
              setAccountModal({ open: true, tab: 'track', orderNumber })
            }
          />
        )}

        {view === 'about' && <AboutSection onShopAll={() => handleShopCollection('all')} />}

        {view === 'contact' && <ContactSection />}
      </main>

      {/* Black Luxury Footer */}
      <Footer
        onNavigate={handleNavigate}
        onOpenTracking={() => setAccountModal({ open: true, tab: 'track' })}
      />

      {/* Slide-Over Cart Drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        products={products}
        appliedCoupon={appliedCoupon}
        onApplyCoupon={handleApplyCoupon}
        onClearCoupon={() => setAppliedCoupon(null)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => {
          setCartOpen(false);
          setView('checkout');
          scrollToTop();
        }}
        onBrowseShop={() => handleShopCollection('all')}
      />

      {/* Slide-Over Wishlist Drawer */}
      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        wishlistIds={wishlistIds}
        products={products}
        onRemoveWishlist={handleToggleWishlist}
        onMoveToCart={(p, sz, col) => {
          handleAddToCart(p, sz, col, 1, true);
          setWishlistOpen(false);
        }}
        onSelectProduct={handleSelectProduct}
      />

      {/* Search Overlay */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        products={products}
        onSelectProduct={handleSelectProduct}
        onSearchInCatalog={(q) => {
          setFilters({ ...DEFAULT_FILTERS, query: q });
          setActiveNav('shop');
          setView('catalog');
          scrollToTop();
        }}
      />

      {/* Account Auth & Order Tracking Modal */}
      <AccountAndTrackingModal
        open={accountModal.open}
        initialTab={accountModal.tab}
        initialOrderNumber={accountModal.orderNumber}
        onClose={() => setAccountModal((prev) => ({ ...prev, open: false }))}
        user={user}
        authToken={authToken}
        onAuthSuccess={(u, tok) => {
          setUser(u);
          setAuthToken(tok);
        }}
        onLogout={() => {
          setUser(null);
          setAuthToken(null);
        }}
      />
    </div>
  );
}
