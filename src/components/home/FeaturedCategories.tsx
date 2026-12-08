import React, { useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Layers,
  CheckCircle2,
} from 'lucide-react';
import { CATEGORIES } from '../../data/catalog';
import { PageView } from '../../types';
import { SITE_CONFIG, isCategorySlugEnabled } from '../../config/siteConfig';
import { SaltCatalogItem } from '../../data/saltCatalog';
import { SaltCatalogSection } from '../catalog/SaltCatalogSection';

interface FeaturedCategoriesProps {
  onNavigate: (page: PageView, categorySlug?: string) => void;
  onOpenQuickRfq: (productName: string) => void;
  onSelectSaltItem: (item: SaltCatalogItem) => void;
  onInquireSaltItem: (item: SaltCatalogItem) => void;
}

export const FeaturedCategories: React.FC<FeaturedCategoriesProps> = ({
  onNavigate,
  onOpenQuickRfq,
  onSelectSaltItem,
  onInquireSaltItem,
}) => {
  const [activeTab, setActiveTab] = useState<string>('all');

  if (SITE_CONFIG.isSaltOnlyMode) {
    return (
      <div id="categories">
        <SaltCatalogSection
          sectionId="salt-catalog"
          onSelectItem={onSelectSaltItem}
          onInquireItem={onInquireSaltItem}
          heading="Complete Salt Export Catalog"
          subheading="Explore all 36 distinct salt products across 6 categories—sourced directly from Khewra Salt Mine, Punjab, Pakistan. Filter by category, search by SKU or HS code, and open full specifications."
        />

        {/* Compliance & Container Desk Strip */}
        <section className="py-12 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="p-6 sm:p-8 rounded-2xl bg-slate-900 text-white border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-xl">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-400">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Official Registered Exporter Compliance</span>
                </div>
                <h3 className="text-xl font-bold font-['Space_Grotesk'] text-white">
                  FBR &amp; Pakistan Single Window (PSW) Registered Exporter
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Jhelum Chamber of Commerce verified · Official Halal Certified · ISO 9001 &amp; ISO 22000 (HACCP) · Custom OEM / private-label packaging · SGS pre-shipment inspection available.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 shrink-0 w-full md:w-auto">
                <button
                  onClick={() => onNavigate('category', 'himalayan-pink-salt')}
                  className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold transition-colors border border-white/20 text-center cursor-pointer whitespace-nowrap"
                >
                  COA &amp; Container Calculator
                </button>
                <button
                  onClick={() => onNavigate('contact')}
                  className="px-5 py-3 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold transition-colors text-center cursor-pointer whitespace-nowrap"
                >
                  Request Bulk Salt Quote
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const enabledCategories = CATEGORIES.filter((c) => isCategorySlugEnabled(c.slug));
  const displayedCategories =
    activeTab === 'all'
      ? enabledCategories
      : enabledCategories.filter((c) => c.slug === activeTab);

  return (
    <section id="categories" className="py-20 bg-slate-50 border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-orange-600 mb-2">
              <Layers className="w-4 h-4" />
              <span>Core B2B Export Lines</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 font-['Space_Grotesk'] tracking-tight">
              Active Export Categories
            </h2>
          </div>

          <div className="flex items-center p-1 bg-white border border-slate-200 rounded-xl self-start md:self-end flex-wrap gap-1">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({enabledCategories.length})
            </button>
            {enabledCategories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveTab(cat.slug)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                  activeTab === cat.slug
                    ? 'bg-orange-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-10">
          {displayedCategories.map((cat, idx) => {
            const isFreshProduce = cat.slug === 'fresh-vegetables';
            return (
              <div
                key={cat.id}
                className="bg-white rounded-3xl border border-slate-200 overflow-hidden p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-2xl">
                  <span className="text-xs font-mono text-slate-400">DIVISION 0{idx + 1}</span>
                  <h3 className="text-2xl font-bold text-slate-900 font-['Space_Grotesk']">{cat.title}</h3>
                  <p className="text-sm text-slate-600">{cat.shortDescription}</p>
                  <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>FOB Karachi / CIF Worldwide</span>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => onOpenQuickRfq(cat.title)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
                  >
                    Request Quote
                  </button>
                  <button
                    onClick={() =>
                      isFreshProduce ? onNavigate('vegetables') : onNavigate('category', cat.slug)
                    }
                    className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
