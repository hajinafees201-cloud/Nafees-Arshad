/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HeroSection } from './components/home/HeroSection';
import { FeaturedCategories } from './components/home/FeaturedCategories';
import { ValueProposition } from './components/home/ValueProposition';
import { GlobalReachSection } from './components/home/GlobalReachSection';
import { CategoryPage } from './components/pages/CategoryPage';
import { AboutPage } from './components/pages/AboutPage';
import { LogisticsPage } from './components/pages/LogisticsPage';
import { CertificationsPage } from './components/pages/CertificationsPage';
import { ContactRfqPage } from './components/pages/ContactRfqPage';
import { VegetablesPage } from './components/pages/VegetablesPage';
import { RfqDrawer } from './components/rfq/RfqDrawer';
import { ProductSpecModal } from './components/common/ProductSpecModal';
import { CATEGORIES } from './data/catalog';
import { PageView, ProductVariant, RfqCartItem } from './types';
import { Check, CheckCircle2 } from 'lucide-react';
import { WhatsAppFloatingButton } from './components/common/WhatsAppFloatingButton';
import { CustomerReviewsSection } from './components/home/CustomerReviewsSection';
import { SEO } from './components/common/SEO';
import { ENABLE_SURGICAL, ENABLE_VEGETABLES, SITE_CONFIG, isCategorySlugEnabled } from './config/siteConfig';
import { SALT_CATALOG_ITEMS, SaltCatalogItem, SaltCategoryId } from './data/saltCatalog';
import { SaltSpecificationModal } from './components/catalog/SaltSpecificationModal';

const getStateFromPath = (pathname: string): { page: PageView; slug: string } => {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';

  if (cleanPath === '/fresh-vegetables' || cleanPath === '/vegetables') {
    return ENABLE_VEGETABLES
      ? { page: 'vegetables', slug: 'fresh-vegetables' }
      : { page: 'home', slug: 'himalayan-pink-salt' };
  }
  if (cleanPath === '/about') {
    return { page: 'about', slug: 'himalayan-pink-salt' };
  }
  if (cleanPath === '/logistics') {
    return { page: 'logistics', slug: 'himalayan-pink-salt' };
  }
  if (cleanPath === '/certifications') {
    return { page: 'certifications', slug: 'himalayan-pink-salt' };
  }
  if (cleanPath === '/contact') {
    return { page: 'contact', slug: 'himalayan-pink-salt' };
  }
  if (cleanPath === '/himalayan-pink-salt' || cleanPath === '/salt-catalog') {
    return { page: 'category', slug: 'himalayan-pink-salt' };
  }
  if (cleanPath === '/surgical-dental-instruments' || cleanPath === '/surgical-instruments') {
    return ENABLE_SURGICAL
      ? { page: 'category', slug: 'surgical-instruments' }
      : { page: 'home', slug: 'himalayan-pink-salt' };
  }

  return { page: 'home', slug: 'himalayan-pink-salt' };
};

const getPathForNavigation = (page: PageView, categorySlug?: string): string => {
  if (categorySlug === 'fresh-vegetables' || page === 'vegetables') {
    return ENABLE_VEGETABLES ? '/fresh-vegetables' : '/himalayan-pink-salt';
  }
  if (page === 'category') {
    const slug = categorySlug || 'himalayan-pink-salt';
    return isCategorySlugEnabled(slug) ? `/${slug}` : '/himalayan-pink-salt';
  }
  if (page === 'home') {
    return '/';
  }
  return `/${page}`;
};

export default function App() {
  const initialState = getStateFromPath(window.location.pathname);
  const [currentPage, setCurrentPage] = useState<PageView>(initialState.page);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>(initialState.slug);
  const [selectedSaltCategory, setSelectedSaltCategory] = useState<SaltCategoryId | 'all'>('all');

  // RFQ Basket state
  const [rfqItems, setRfqItems] = useState<RfqCartItem[]>([
    {
      variantId: SALT_CATALOG_ITEMS[1].id,
      variantName: `${SALT_CATALOG_ITEMS[1].id} — ${SALT_CATALOG_ITEMS[1].name}`,
      categoryName: SALT_CATALOG_ITEMS[1].category,
      hsCode: SALT_CATALOG_ITEMS[1].hsCode,
      quantity: 1,
      unit: '20ft FCL Containers',
      packagingPreference: SALT_CATALOG_ITEMS[1].brandPackaging,
      targetIncoterm: 'CIF',
      destinationPort: 'Rotterdam (NLRTM)'
    }
  ]);
  const [isRfqDrawerOpen, setIsRfqDrawerOpen] = useState<boolean>(false);
  const [productForSpec, setProductForSpec] = useState<ProductVariant | null>(null);
  const [selectedSaltItem, setSelectedSaltItem] = useState<SaltCatalogItem | null>(null);

  // Notification toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Pre-fill state for contact page
  const [contactPrefill, setContactPrefill] = useState<{
    product?: string;
    port?: string;
    volume?: string;
  }>({});

  useEffect(() => {
    const handlePopState = () => {
      const nextState = getStateFromPath(window.location.pathname);
      setCurrentPage(nextState.page);
      setSelectedCategorySlug(nextState.slug);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleNavigate = (page: PageView, categorySlug?: string) => {
    if ((categorySlug === 'fresh-vegetables' || page === 'vegetables') && !ENABLE_VEGETABLES) {
      if (window.location.pathname !== '/himalayan-pink-salt') {
        window.history.pushState({}, '', '/himalayan-pink-salt');
      }
      setSelectedCategorySlug('himalayan-pink-salt');
      setCurrentPage('category');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (page === 'category' && categorySlug && !isCategorySlugEnabled(categorySlug)) {
      if (window.location.pathname !== '/himalayan-pink-salt') {
        window.history.pushState({}, '', '/himalayan-pink-salt');
      }
      setSelectedCategorySlug('himalayan-pink-salt');
      setCurrentPage('category');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const targetPath = getPathForNavigation(page, categorySlug);
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }

    if (categorySlug === 'fresh-vegetables' || page === 'vegetables') {
      setSelectedCategorySlug('fresh-vegetables');
      setCurrentPage('vegetables');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (categorySlug) {
      setSelectedCategorySlug(categorySlug);
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddSaltItemToCart = (item: SaltCatalogItem) => {
    setRfqItems((prev) => {
      const existing = prev.find((i) => i.variantId === item.id);
      if (existing) {
        return prev.map((i) =>
          i.variantId === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          variantId: item.id,
          variantName: `${item.id} — ${item.name}`,
          categoryName: item.category,
          hsCode: item.hsCode,
          quantity: 1,
          unit: '20ft FCL Containers',
          packagingPreference: item.brandPackaging,
          targetIncoterm: 'CIF',
        },
      ];
    });
    showToast(`Added ${item.id} — ${item.name} to RFQ Cart`);
  };

  const handleInquireSaltItem = (item: SaltCatalogItem) => {
    setContactPrefill({
      product: `${item.id} — ${item.name}`,
      volume: `MOQ: ${item.moq}`,
    });
    handleNavigate('contact');
  };

  const handleAddToCart = (product: ProductVariant) => {
    setRfqItems((prev) => {
      const existing = prev.find((item) => item.variantId === product.id);
      if (existing) {
        return prev.map((item) =>
          item.variantId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      const parentCategory = CATEGORIES.find((cat) => cat.variants.some((v) => v.id === product.id));
      return [
        ...prev,
        {
          variantId: product.id,
          variantName: product.name,
          categoryName: parentCategory ? parentCategory.title : 'Export Line',
          hsCode: product.hsCode,
          quantity: 1,
          unit: '20ft FCL Containers',
          packagingPreference: product.packagingOptions[0] || '25kg PP Bags',
          targetIncoterm: 'CIF'
        }
      ];
    });
    showToast(`Added ${product.name} to RFQ Cart`);
  };

  const handleInquireDirectly = (product: ProductVariant) => {
    setContactPrefill({
      product: product.name,
      volume: '1 x 20ft FCL (25 MT)'
    });
    handleNavigate('contact');
  };

  const handleHeroQuickRfq = (productName: string, port?: string, volume?: string) => {
    setContactPrefill({
      product: productName,
      port: port,
      volume: volume
    });
    handleNavigate('contact');
  };

  const handleUpdateQuantity = (variantId: string, quantity: number) => {
    setRfqItems((prev) =>
      prev.map((item) =>
        item.variantId === variantId ? { ...item, quantity } : item
      )
    );
  };

  const handleRemoveItem = (variantId: string) => {
    setRfqItems((prev) => prev.filter((item) => item.variantId !== variantId));
  };

  const handleClearCart = () => {
    setRfqItems([]);
  };

  const handleAddDefaultProduct = () => {
    if (SITE_CONFIG.isSaltOnlyMode) {
      handleAddSaltItemToCart(SALT_CATALOG_ITEMS[1]);
      return;
    }
    const defaultProduct = CATEGORIES[0].variants[0];
    if (defaultProduct) {
      handleAddToCart(defaultProduct);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-orange-600 selection:text-white w-full max-w-full overflow-x-hidden">
      {/* Dynamic SEO & Schema.org Controller */}
      <SEO currentPage={currentPage} categorySlug={selectedCategorySlug} />

      {/* Accessibility: Skip to Main Content Link */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-orange-600 focus:text-white focus:rounded-lg focus:shadow-xl focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>

      {/* Toast Notification (Left positioned to not conflict with floating WhatsApp) */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 max-w-[calc(100vw-2rem)] z-50 bg-slate-900 text-white text-xs px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 border border-slate-700 animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Global Header */}
      <Navbar
        currentPage={currentPage}
        selectedCategorySlug={selectedCategorySlug}
        onNavigate={handleNavigate}
        rfqItems={rfqItems}
        onOpenRfqDrawer={() => setIsRfqDrawerOpen(true)}
        onSelectSaltCategory={setSelectedSaltCategory}
      />

      {/* Page Body Views */}
      <main id="main-content" className="flex-1 w-full max-w-full overflow-x-hidden">
        {currentPage === 'home' && (
          <>
            <HeroSection
              onNavigate={handleNavigate}
              onOpenQuickRfq={handleHeroQuickRfq}
            />
            <FeaturedCategories
              onNavigate={handleNavigate}
              onOpenQuickRfq={(prod) => handleHeroQuickRfq(prod)}
              onSelectSaltItem={(item) => setSelectedSaltItem(item)}
              onInquireSaltItem={handleInquireSaltItem}
            />
            <GlobalReachSection
              onNavigate={handleNavigate}
              onOpenQuickRfq={handleHeroQuickRfq}
            />
            <CustomerReviewsSection />
            <ValueProposition
              onNavigate={handleNavigate}
              onOpenQuickRfq={() => setIsRfqDrawerOpen(true)}
            />
          </>
        )}

        {currentPage === 'category' && (
          <CategoryPage
            categorySlug={isCategorySlugEnabled(selectedCategorySlug) ? selectedCategorySlug : 'himalayan-pink-salt'}
            onNavigate={handleNavigate}
            onSelectProductForSpec={(prod) => setProductForSpec(prod)}
            onAddToRfq={handleAddToCart}
            onInquireDirectly={handleInquireDirectly}
            onSelectSaltItem={(item) => setSelectedSaltItem(item)}
            onInquireSaltItem={handleInquireSaltItem}
            initialSaltCategory={selectedSaltCategory}
          />
        )}

        {ENABLE_VEGETABLES && currentPage === 'vegetables' && (
          <VegetablesPage
            onNavigate={handleNavigate}
            onOpenQuickRfq={handleHeroQuickRfq}
          />
        )}

        {currentPage === 'about' && (
          <AboutPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'logistics' && (
          <LogisticsPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'certifications' && (
          <CertificationsPage onNavigate={handleNavigate} />
        )}

        {currentPage === 'contact' && (
          <ContactRfqPage
            initialProduct={contactPrefill.product}
            initialPort={contactPrefill.port}
            initialVolume={contactPrefill.volume}
          />
        )}
      </main>

      {/* Global Footer */}
      <Footer onNavigate={handleNavigate} onSelectSaltCategory={setSelectedSaltCategory} />

      {/* Interactive RFQ Basket Drawer */}
      <RfqDrawer
        isOpen={isRfqDrawerOpen}
        onClose={() => setIsRfqDrawerOpen(false)}
        items={rfqItems}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onOpenQuickAdd={handleAddDefaultProduct}
      />

      {/* Technical Spec Sheet Modal */}
      <ProductSpecModal
        product={productForSpec}
        onClose={() => setProductForSpec(null)}
        onAddToRfq={handleAddToCart}
      />

      {/* 36-Item Salt Catalog 2-Column Specification Modal */}
      <SaltSpecificationModal
        item={selectedSaltItem}
        onClose={() => setSelectedSaltItem(null)}
        onInquire={handleInquireSaltItem}
        onAddToRfq={handleAddSaltItemToCart}
      />

      {/* Live WhatsApp Inquiry Floating Button (Bottom Right) */}
      <WhatsAppFloatingButton currentPage={currentPage} />
    </div>
  );
}
