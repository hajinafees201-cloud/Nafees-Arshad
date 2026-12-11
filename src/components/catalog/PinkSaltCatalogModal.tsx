import React, { useState, useMemo } from 'react';
import {
  X,
  Download,
  Printer,
  Package,
  CheckCircle2,
  MessageCircle,
  ExternalLink,
  Sparkles,
  Search,
  Eye,
} from 'lucide-react';
import { COMPANY_INFO } from '../../data/company';
import { CATEGORIES } from '../../data/catalog';
import {
  SALT_CATALOG_ITEMS,
  SALT_CATEGORIES,
  SaltCatalogItem,
  SaltCategoryId,
} from '../../data/saltCatalog';
import { SaltItemVisual } from '../SaltItemVisual';
import { downloadPinkSaltPdfCatalog } from '../../utils/generatePinkSaltPdf';

interface PinkSaltCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInquireDirectly?: (productName: string) => void;
  onSelectSaltItem?: (item: SaltCatalogItem) => void;
  onInquireSaltItem?: (item: SaltCatalogItem) => void;
}

export const PinkSaltCatalogModal: React.FC<PinkSaltCatalogModalProps> = ({
  isOpen,
  onClose,
  onInquireDirectly,
  onSelectSaltItem,
  onInquireSaltItem,
}) => {
  const [activeCategory, setActiveCategory] = useState<SaltCategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const pinkSaltCategory = CATEGORIES.find((c) => c.slug === 'himalayan-pink-salt') || CATEGORIES[0];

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
      if (activeCategory !== 'all' && item.categoryId !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        item.id.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.division.toLowerCase().includes(q) ||
        item.hsCode.toLowerCase().includes(q) ||
        item.grainDetail.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery]);

  if (!isOpen) return null;

  const handleDownloadPdf = () => {
    setIsGeneratingPdf(true);
    try {
      downloadPinkSaltPdfCatalog();
    } catch (err) {
      console.error('PDF generation error:', err);
    } finally {
      setTimeout(() => setIsGeneratingPdf(false), 800);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const whatsappMessage = encodeURIComponent(
    `Hello CEO Nafees Arshad (Utility Home Exports, Jhelum). I reviewed your 36-SKU Himalayan Salt Export Catalog (SL-01 to SL-36) and would like to request FOB Karachi / CIF ocean freight rates and MOQ container allocations.`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-sm overflow-y-auto animate-fade-in print:p-0 print:bg-white print:static"
      onClick={onClose}
    >
      {/* Modal Container */}
      <div
        className="relative w-full max-w-6xl bg-white rounded-2xl md:rounded-3xl shadow-2xl border border-orange-200 overflow-hidden flex flex-col max-h-[92vh] print:max-h-none print:border-none print:shadow-none print:rounded-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Control Bar (Hidden during native print) */}
        <div className="bg-slate-950 text-white px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <img
              src="/images/utility_home_export_logo.jpeg"
              alt="Utility Home Export Official Logo"
              className="w-10 h-10 rounded-xl object-cover shadow-sm shrink-0 border border-slate-700/80"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold tracking-widest text-orange-400 px-2 py-0.5 rounded-full bg-orange-950/80 border border-orange-800/80">
                  Official Export Catalog
                </span>
                <span className="text-xs text-slate-400 font-medium hidden sm:inline">
                  Khewra Salt Mine, Pakistan · 36 SKUs
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold font-['Space_Grotesk'] text-white">
                Utility Home Exports · Complete Salt Catalog (SL-01 to SL-36)
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="px-3.5 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              title="Download high-resolution official 36-SKU PDF catalog"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isGeneratingPdf ? 'Generating...' : 'Download PDF'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer hidden sm:flex items-center justify-center"
              title="Print Catalog document"
              aria-label="Print Catalog"
            >
              <Printer className="w-4 h-4" />
            </button>

            <a
              href={`https://wa.me/${COMPANY_INFO.whatsapp.replace(/[^0-9]/g, '')}?text=${whatsappMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs transition-colors flex items-center gap-1.5 shadow-sm"
              title="Direct inquiry with CEO Nafees Arshad"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="hidden md:inline">WhatsApp Inquiries</span>
            </a>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer ml-1"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 md:p-8 overflow-y-auto space-y-8 bg-slate-50/60 print:bg-white print:p-0">
          {/* 1. Catalog Header & Company Profile Dossier */}
          <div className="bg-white rounded-2xl p-6 sm:p-7 border border-orange-200/80 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50 text-orange-800 border border-orange-200 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                  <span>100% Ancient Raw Khewra Salt Range Deposits</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold font-['Space_Grotesk'] text-slate-900 tracking-tight">
                  Himalayan Salt Export Catalog &amp; Technical Dossier
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Complete 36-SKU line covering Edible Pink Salt (SL-01 to SL-06), Snow White Salt (SL-07 to SL-11), Black Salt / Kala Namak (SL-12 to SL-15), Animal Lick Salt (SL-16 to SL-23), Salt Lamps &amp; Decor (SL-24 to SL-30), and Spa, Wellness &amp; Specialty Salt (SL-31 to SL-36).
                </p>
              </div>

              {/* Fast Download Badge */}
              <div className="shrink-0 flex flex-col items-start md:items-end gap-2 bg-orange-50/60 p-4 rounded-xl border border-orange-200/60">
                <span className="text-[11px] font-bold text-orange-900 uppercase tracking-wider">
                  Document Reference
                </span>
                <span className="text-xs font-mono font-bold text-orange-700 bg-white px-2.5 py-1 rounded border border-orange-200">
                  UHE-CAT-SALT-36SKU
                </span>
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  6 Categories · {SALT_CATALOG_ITEMS.length} Export SKUs
                </span>
              </div>
            </div>

            {/* Credential Grid */}
            <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Mines Origin</span>
                <span className="text-slate-900 font-bold mt-0.5 block">Khewra, Salt Range</span>
                <span className="text-slate-500 text-[11px]">Punjab, Pakistan</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">NaCl Purity</span>
                <span className="text-emerald-700 font-bold mt-0.5 block">≥ 98.7% Purity</span>
                <span className="text-slate-500 text-[11px]">84+ Bound Trace Minerals</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Export Compliance</span>
                <span className="text-slate-900 font-bold mt-0.5 block">FBR &amp; PSW Active</span>
                <span className="text-slate-500 text-[11px]">ISO 22000, Halal, FDA</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Catalog Scope</span>
                <span className="text-slate-900 font-bold mt-0.5 block">{SALT_CATALOG_ITEMS.length} SKUs (SL-01–SL-36)</span>
                <span className="text-slate-500 text-[11px]">Port Qasim / Karachi</span>
              </div>
            </div>
          </div>

          {/* 2. Interactive 36-SKU Product Filter & Grid */}
          <div className="space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold font-['Space_Grotesk'] text-slate-900">
                  All {SALT_CATALOG_ITEMS.length} Salt Export Products &amp; Gradations
                </h3>
                <p className="text-xs text-slate-500">
                  Filter by category or search by SKU (SL-01 to SL-36), product name, grade, or HS code.
                </p>
              </div>

              <div className="w-full lg:w-72 relative print:hidden">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search SKU (SL-25), name, HS..."
                  className="w-full pl-9 pr-8 py-2 text-xs bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-orange-600 focus:ring-2 focus:ring-orange-600/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Clear modal search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-200 print:hidden">
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-slate-200 rounded-xl shadow-2xs">
                <button
                  type="button"
                  onClick={() => setActiveCategory('all')}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer tabular-nums ${
                    activeCategory === 'all'
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  All ({categoryCounts.all})
                </button>
                {SALT_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer tabular-nums ${
                      activeCategory === cat.id
                        ? 'bg-orange-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {cat.shortLabel} ({categoryCounts[cat.id] || 0})
                  </button>
                ))}
              </div>

              <span className="text-xs font-mono tabular-nums text-slate-500">
                Showing {filteredItems.length} of {SALT_CATALOG_ITEMS.length} items
              </span>
            </div>

            {/* 36-SKU Product Grid */}
            {filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden border-b border-slate-100">
                        <SaltItemVisual item={item} size="card" />
                        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-slate-950/85 backdrop-blur-xs text-white text-[10px] font-mono font-semibold border border-slate-700">
                            {item.id} · HS {item.hsCode}
                          </span>
                          {item.badge && (
                            <span className="px-2 py-0.5 rounded-md bg-orange-600/95 text-white text-[10px] font-semibold">
                              {item.badge}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="p-4 space-y-2.5">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 block">
                            {item.category}
                          </span>
                          <h4 className="text-sm font-bold text-slate-900 font-['Space_Grotesk'] leading-snug mt-0.5">
                            {item.name}
                          </h4>
                        </div>

                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {item.summary}
                        </p>

                        <div className="p-2.5 bg-orange-50/50 rounded-xl border border-orange-100 space-y-1 text-[11px] text-slate-700">
                          <div>
                            <span className="font-semibold text-orange-950">Grade / Size:</span>{' '}
                            {item.grainDetail}
                          </div>
                          <div>
                            <span className="font-semibold text-orange-950">MOQ:</span> {item.moq}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                      {onSelectSaltItem ? (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectSaltItem(item);
                          }}
                          className="font-semibold text-slate-700 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Full Spec</span>
                        </button>
                      ) : (
                        <span className="text-slate-500 font-mono text-[11px]">{item.incoterms}</span>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          if (onInquireSaltItem) {
                            onInquireSaltItem(item);
                          } else {
                            onInquireDirectly?.(`${item.id} — ${item.name}`);
                          }
                        }}
                        className="font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 cursor-pointer"
                      >
                        <span>Inquire Volume</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-slate-900">
                  No catalog items match &ldquo;{searchQuery}&rdquo;
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveCategory('all');
                  }}
                  className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  Show All {SALT_CATALOG_ITEMS.length} Salt SKUs
                </button>
              </div>
            )}
          </div>

          {/* 3. High-Quality Packaging Solutions Section */}
          <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-orange-600">
                <Package className="w-4 h-4" />
                <span>Moisture-Barrier Packaging Protocols</span>
              </div>
              <h3 className="text-xl font-bold font-['Space_Grotesk'] text-slate-900 mt-1">
                Export Packaging Configurations for International Importers
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Engineered specifically to protect hygroscopic mineral salt from high oceanic humidity and rough maritime transit.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-orange-50/40 border border-orange-200/80 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 block">
                  OEM Retail Option
                </span>
                <h4 className="text-sm font-bold text-slate-900 font-['Space_Grotesk']">
                  Kraft Paper Window Zipper Pouches
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  250g, 500g, and 1,000g food-grade Kraft paper pouches with clear product window, resealable zip-lock, and custom private label brand printing.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Commercial Sacks
                </span>
                <h4 className="text-sm font-bold text-slate-900 font-['Space_Grotesk']">
                  25kg / 50kg PP Bags + PE Liner
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Heavy-duty virgin woven polypropylene outer sack with 50-micron high-density polyethylene moisture-barrier inner liner.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Industrial Bulk
                </span>
                <h4 className="text-sm font-bold text-slate-900 font-['Space_Grotesk']">
                  1,000kg FIBC Jumbo Bags
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  UV-stabilized 4-loop big bags with bottom discharge chutes on ISPM-15 heat-treated Euro wooden export pallets.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Fragile Goods Protection
                </span>
                <h4 className="text-sm font-bold text-slate-900 font-['Space_Grotesk']">
                  Drop-Tested EPE Foam Boxes
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Individual 5-ply corrugated gift boxes with custom molded expanded polyethylene (EPE) foam for salt lamps and cooking slabs.
                </p>
              </div>
            </div>
          </div>

          {/* 4. Chemical Certificate of Analysis (COA) Table */}
          <div className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Certified Laboratory Report
                </span>
                <h3 className="text-lg font-bold font-['Space_Grotesk'] text-slate-900">
                  Standard Certificate of Analysis (COA) Parameters
                </h3>
              </div>
              <span className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-lg">
                Third-Party SGS / Intertek Inspection Accepted
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 border-y border-slate-200 text-slate-600 uppercase font-semibold">
                    <th className="py-2.5 px-3">Chemical Parameter</th>
                    <th className="py-2.5 px-3">Batch Result</th>
                    <th className="py-2.5 px-3">International Reference Standard</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {pinkSaltCategory.chemicalAnalysis?.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/60">
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{row.parameter}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-emerald-700">{row.result}</td>
                      <td className="py-2.5 px-3 text-slate-500">{row.standard}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Modal Bottom Sticky Action Footer */}
        <div className="bg-slate-950 text-white px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 shrink-0 print:hidden">
          <div className="text-xs text-slate-400">
            <span>Official 36-SKU Salt Export Catalog · Utility Home Exports · Head Office: Jhelum, Pakistan</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleDownloadPdf}
              disabled={isGeneratingPdf}
              className="px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>{isGeneratingPdf ? 'Compiling PDF...' : 'Download Full 36-SKU PDF Catalog'}</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
