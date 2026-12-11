import React, { useState, useMemo, useEffect } from 'react';
import { Search, X, ArrowRight, Eye } from 'lucide-react';
import {
  SALT_CATALOG_ITEMS,
  SALT_CATEGORIES,
  SaltCatalogItem,
  SaltCategoryId,
} from '../../data/saltCatalog';
import { SaltItemVisual } from '../SaltItemVisual';

interface SaltCatalogSectionProps {
  onSelectItem: (item: SaltCatalogItem) => void;
  onInquireItem: (item: SaltCatalogItem) => void;
  initialCategory?: SaltCategoryId | 'all';
  sectionId?: string;
  heading?: string;
  subheading?: string;
  compactHeader?: boolean;
}

export const SaltCatalogSection: React.FC<SaltCatalogSectionProps> = ({
  onSelectItem,
  onInquireItem,
  initialCategory = 'all',
  sectionId = 'salt-catalog',
  heading = 'Complete Salt Export Catalog',
  subheading = '36 distinct Khewra Himalayan Pink, Snow White, Black (Kala Namak), Animal Lick, Crafted Lamp, and Spa & Specialty salt items available for bulk B2B & private-label export.',
  compactHeader = false,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<SaltCategoryId | 'all'>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setSelectedCategory(initialCategory);
  }, [initialCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: SALT_CATALOG_ITEMS.length };
    for (const item of SALT_CATALOG_ITEMS) {
      counts[item.categoryId] = (counts[item.categoryId] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SALT_CATALOG_ITEMS.filter((item) => {
      if (selectedCategory !== 'all' && item.categoryId !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.division.toLowerCase().includes(q) ||
        item.hsCode.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.grainDetail.toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const activeCategoryMeta = useMemo(
    () => SALT_CATEGORIES.find((c) => c.id === selectedCategory),
    [selectedCategory]
  );

  return (
    <section
      id={sectionId}
      className={compactHeader ? 'space-y-8' : 'py-16 lg:py-20 bg-slate-50 border-y border-slate-200'}
    >
      <div className={compactHeader ? '' : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8'}>
        {/* Header + Search Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold text-orange-700 tracking-wide">
              Khewra Salt Mine, Punjab, Pakistan · 6 Categories · 36 Export SKUs
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 font-['Space_Grotesk'] tracking-tight text-balance">
              {heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {subheading}
            </p>
          </div>

          {/* Search Input */}
          <div className="w-full lg:w-80 shrink-0">
            <label htmlFor={`${sectionId}-search`} className="sr-only">
              Search salt products by name, SKU, or HS code
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id={`${sectionId}-search`}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search SKU (SL-25), name, or HS code..."
                className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-600/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Category Filter Tabs */}
        <div className="space-y-3">
          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none"
            role="tablist"
            aria-label="Salt product categories"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedCategory === 'all'}
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums border ${
                selectedCategory === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:text-slate-900'
              }`}
            >
              All Salt Items ({categoryCounts.all})
            </button>

            {SALT_CATEGORIES.map((cat) => {
              const isActive = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 tabular-nums border ${
                    isActive
                      ? 'bg-orange-600 text-white border-orange-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {cat.shortLabel} ({categoryCounts[cat.id] || 0})
                </button>
              );
            })}
          </div>

          {/* Active Filter Description & Result Count */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-1 border-b border-slate-200 pb-3">
            <p className="max-w-3xl">
              {activeCategoryMeta ? (
                <>
                  <span className="font-semibold text-slate-900">{activeCategoryMeta.code}: {activeCategoryMeta.label}</span>
                  {' — '}
                  {activeCategoryMeta.description}
                </>
              ) : (
                'Showing all 6 active salt export divisions with FOB, CFR & CIF dispatch from Karachi Port & Port Qasim.'
              )}
            </p>
            <span className="font-mono tabular-nums text-slate-500 shrink-0">
              {filteredItems.length} of {SALT_CATALOG_ITEMS.length} items
            </span>
          </div>
        </div>

        {/* Product Grid */}
        {filteredItems.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md group"
              >
                <div>
                  {/* Unique Self-Generated Artwork (4:3) */}
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="block w-full aspect-[4/3] overflow-hidden border-b border-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-600 text-left"
                    aria-label={`View specification for ${item.name}`}
                  >
                    <div className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]">
                      <SaltItemVisual item={item} size="card" />
                    </div>
                  </button>

                  {/* Card Text Body — Clean unboxed metadata */}
                  <div className="p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="truncate">{item.category}</span>
                      {item.badge && (
                        <span className="font-semibold text-orange-700 shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold text-slate-900 font-['Space_Grotesk'] leading-snug group-hover:text-orange-700 transition-colors">
                      <button
                        type="button"
                        onClick={() => onSelectItem(item)}
                        className="text-left cursor-pointer focus-visible:outline-none"
                      >
                        {item.name}
                      </button>
                    </h3>

                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                      {item.summary}
                    </p>

                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-600 tabular-nums">
                      <span className="font-mono font-semibold text-slate-800">{item.id}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="font-mono">HS {item.hsCode}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span>MOQ: {item.moq}</span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-5 pb-5 pt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectItem(item)}
                    className="flex-1 py-2.5 px-3.5 rounded-xl bg-slate-900 hover:bg-orange-600 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Specification</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onInquireItem(item)}
                    className="py-2.5 px-3 rounded-xl border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                    title={`Request quote for ${item.name}`}
                  >
                    <span>Quote</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
            <p className="text-base font-semibold text-slate-900">
              No salt items match &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="text-xs text-slate-500">
              Try searching by SKU (e.g. SL-01, SL-25), grade (fine, coarse, granular), or reset filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
