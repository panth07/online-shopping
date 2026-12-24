import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
  HERO_MEDIA,
  NAV_LINKS,
  PRIMARY_PROMO_BANNER,
  SECONDARY_PROMO_BANNERS,
} from './data/catalog';
import { CartItem, Product, ProductCategoryId } from './types/store';
import { useStore } from './context/StoreContext';
import { useRecentlyViewed } from './hooks/useRecentlyViewed';
import { AppPage, getHashForPage, resolveCurrentPage } from './utils/routes';
import { usePageSeo } from './utils/seo';
import { Navbar } from './components/layout/Navbar';
import { SearchModal } from './components/layout/SearchModal';
import { BagDrawer } from './components/layout/BagDrawer';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/sections/HeroSection';
import { ValuePropsSection } from './components/sections/ValuePropsSection';
import { CategorySection } from './components/sections/CategorySection';
import { FeaturedProductsSection } from './components/sections/FeaturedProductsSection';
import { PromoBannersSection } from './components/sections/PromoBannersSection';
import { NewArrivalsSection } from './components/sections/NewArrivalsSection';
import { BestSellersSection } from './components/sections/BestSellersSection';
import { TestimonialsSection } from './components/sections/TestimonialsSection';
import { InstagramSection } from './components/sections/InstagramSection';
import { RecentlyViewedSection } from './components/sections/RecentlyViewedSection';
import { ProductDetailModal } from './components/ui/ProductDetailModal';
import { FloatingWhatsAppButton } from './components/ui/FloatingWhatsAppButton';

// Code-split secondary pages & Admin Console for faster initial load (Step 7.7)
const AdminLoginPage = lazy(() =>
  import('./components/admin/AdminLoginPage').then((m) => ({
    default: m.AdminLoginPage,
  }))
);
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({
    default: m.AdminDashboard,
  }))
);
const AboutPage = lazy(() =>
  import('./components/pages/AboutPage').then((m) => ({ default: m.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./components/pages/ContactPage').then((m) => ({
    default: m.ContactPage,
  }))
);
const FaqPage = lazy(() =>
  import('./components/pages/FaqPage').then((m) => ({ default: m.FaqPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./components/pages/PrivacyPolicyPage').then((m) => ({
    default: m.PrivacyPolicyPage,
  }))
);
const TermsPage = lazy(() =>
  import('./components/pages/TermsPage').then((m) => ({ default: m.TermsPage }))
);
const ShippingPolicyPage = lazy(() =>
  import('./components/pages/ShippingPolicyPage').then((m) => ({
    default: m.ShippingPolicyPage,
  }))
);
const NotFoundPage = lazy(() =>
  import('./components/pages/NotFoundPage').then((m) => ({
    default: m.NotFoundPage,
  }))
);

const RouteFallback = () => (
  <div className="py-24 flex items-center justify-center">
    <span className="font-mono text-xs uppercase tracking-widest text-[var(--color-ink-muted)]">
      Loading studio view...
    </span>
  </div>
);

export function App() {
  const { products, categories, isAdminAuthenticated } = useStore();
  const { recentIds, recordProductView, clearRecentlyViewed } = useRecentlyViewed();

  const [activePage, setActivePage] = useState<AppPage>(resolveCurrentPage);
  const [activeCategory, setActiveCategory] = useState<ProductCategoryId | 'all'>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  const [bagItems, setBagItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const syncRoute = () => setActivePage(resolveCurrentPage());
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  // Support deep links like /?product=k01-headphones from WhatsApp Product URLs
  useEffect(() => {
    if (products.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const productParam = params.get('product');
    if (productParam) {
      const matched = products.find((p) => p.id === productParam);
      if (matched) {
        recordProductView(matched.id);
        setDetailProduct(matched);
      }
    }
  }, [products, recordProductView]);

  const openProductDetails = (product: Product) => {
    recordProductView(product.id);
    setDetailProduct(product);
  };

  const navigateTo = (page: AppPage, sectionId?: string) => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    window.location.hash = getHashForPage(page, sectionId);
    setActivePage(page);

    if (page === 'home' && sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 40);
    } else {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
  };

  // Keyboard shortcut '/' to open quick search on storefront
  useEffect(() => {
    if (activePage === 'admin') return;
    const handleSlashSearch = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.isContentEditable;
      if (e.key === '/' && !isTyping && !searchOpen) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleSlashSearch);
    return () => window.removeEventListener('keydown', handleSlashSearch);
  }, [searchOpen, activePage]);

  const featuredProducts = useMemo(
    () => products.filter((p) => p.sections.includes('featured')),
    [products]
  );
  const newArrivalProducts = useMemo(
    () => products.filter((p) => p.sections.includes('new-arrivals')),
    [products]
  );
  const bestSellerProducts = useMemo(
    () => products.filter((p) => p.sections.includes('best-sellers')),
    [products]
  );

  const recentlyViewedProducts = useMemo(() => {
    return recentIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
  }, [recentIds, products]);

  const spotlightProduct = useMemo(
    () =>
      products.find((p) => p.id === HERO_MEDIA.spotlightProductId) ?? products[0],
    [products]
  );

  const activeDetailProduct = useMemo(() => {
    if (!detailProduct) return null;
    return products.find((p) => p.id === detailProduct.id) ?? null;
  }, [detailProduct, products]);

  usePageSeo(activePage, activeDetailProduct);

  const totalBagCount = useMemo(
    () => bagItems.reduce((sum, item) => sum + item.quantity, 0),
    [bagItems]
  );

  const handleAddToBag = (
    product: Product,
    colorName: string,
    variantName?: string,
    unitPrice?: number,
    quantity = 1
  ) => {
    if (!product.inStock || (product.stockCount ?? 1) === 0) return;
    const resolvedPrice = unitPrice ?? product.price;
    setBagItems((prev) => {
      const idx = prev.findIndex(
        (i) =>
          i.product.id === product.id &&
          i.selectedColor === colorName &&
          i.selectedVariant === variantName
      );
      if (idx > -1) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          product,
          selectedColor: colorName,
          selectedVariant: variantName,
          unitPrice: resolvedPrice,
          quantity,
        },
      ];
    });
  };

  const handleUpdateBagQty = (
    productId: string,
    color: string,
    variant: string | undefined,
    delta: number
  ) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId &&
          item.selectedColor === color &&
          item.selectedVariant === variant
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveBagItem = (
    productId: string,
    color: string,
    variant: string | undefined
  ) => {
    setBagItems((prev) =>
      prev.filter(
        (item) =>
          !(
            item.product.id === productId &&
            item.selectedColor === color &&
            item.selectedVariant === variant
          )
      )
    );
  };

  const handleCategorySelection = (category: ProductCategoryId | 'all') => {
    setActiveCategory(category);
  };

  if (activePage === 'admin') {
    return (
      <Suspense fallback={<RouteFallback />}>
        {isAdminAuthenticated ? (
          <AdminDashboard onBackToStore={() => navigateTo('home')} />
        ) : (
          <AdminLoginPage onBackToStore={() => navigateTo('home')} />
        )}
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-bg-canvas)] text-[var(--color-ink-primary)]">
      <Navbar
        navLinks={NAV_LINKS}
        activePage={activePage}
        bagCount={totalBagCount}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenBag={() => setBagOpen(true)}
        onSelectCategory={handleCategorySelection}
        onNavigate={navigateTo}
      />

      <main className="flex-1">
        <Suspense fallback={<RouteFallback />}>
          {activePage === 'about' && <AboutPage onNavigate={navigateTo} />}
          {activePage === 'contact' && <ContactPage onNavigate={navigateTo} />}
          {activePage === 'faq' && <FaqPage onNavigate={navigateTo} />}
          {activePage === 'privacy' && <PrivacyPolicyPage onNavigate={navigateTo} />}
          {activePage === 'terms' && <TermsPage onNavigate={navigateTo} />}
          {activePage === 'shipping' && <ShippingPolicyPage onNavigate={navigateTo} />}
          {activePage === 'not-found' && (
            <NotFoundPage
              onNavigate={navigateTo}
              onOpenSearch={() => setSearchOpen(true)}
            />
          )}
        </Suspense>

        {activePage === 'home' && (
          <>
            <HeroSection
              heroImage={HERO_MEDIA.image}
              spotlightProduct={spotlightProduct}
              onQuickViewSpotlight={openProductDetails}
            />

            <ValuePropsSection />

            <CategorySection
              categories={categories}
              onSelectCategory={handleCategorySelection}
            />

            <FeaturedProductsSection
              products={featuredProducts}
              allProducts={products}
              categories={categories}
              activeCategory={activeCategory}
              onChangeCategory={setActiveCategory}
              onAddToBag={handleAddToBag}
              onQuickView={openProductDetails}
            />

            <PromoBannersSection
              primaryBanner={PRIMARY_PROMO_BANNER}
              secondaryBanners={SECONDARY_PROMO_BANNERS}
            />

            <NewArrivalsSection
              products={newArrivalProducts}
              onAddToBag={handleAddToBag}
              onQuickView={openProductDetails}
            />

            <BestSellersSection
              products={bestSellerProducts}
              onAddToBag={handleAddToBag}
              onQuickView={openProductDetails}
            />

            <TestimonialsSection
              products={products}
              onInspectProduct={openProductDetails}
            />

            <InstagramSection
              products={products}
              onInspectProduct={openProductDetails}
            />

            <RecentlyViewedSection
              products={recentlyViewedProducts}
              onAddToBag={handleAddToBag}
              onQuickView={openProductDetails}
              onClearHistory={clearRecentlyViewed}
            />
          </>
        )}
      </main>

      <Footer
        onOpenAdmin={() => navigateTo('admin')}
        onNavigate={navigateTo}
      />

      <FloatingWhatsAppButton />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        products={products}
        onSelectProduct={openProductDetails}
      />

      <BagDrawer
        isOpen={bagOpen}
        onClose={() => setBagOpen(false)}
        items={bagItems}
        onUpdateQty={handleUpdateBagQty}
        onRemoveItem={handleRemoveBagItem}
      />

      <ProductDetailModal
        product={activeDetailProduct}
        onClose={() => setDetailProduct(null)}
        onAddToBag={handleAddToBag}
      />
    </div>
  );
}

export default App;
