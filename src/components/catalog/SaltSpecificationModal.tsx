import React, { useEffect } from 'react';
import { X, ArrowRight, Plus, MessageCircle } from 'lucide-react';
import { SaltCatalogItem } from '../../data/saltCatalog';
import { COMPANY_INFO } from '../../data/company';
import { SaltItemVisual } from '../SaltItemVisual';

interface SaltSpecificationModalProps {
  item: SaltCatalogItem | null;
  onClose: () => void;
  onInquire: (item: SaltCatalogItem) => void;
  onAddToRfq?: (item: SaltCatalogItem) => void;
}

export const SaltSpecificationModal: React.FC<SaltSpecificationModalProps> = ({
  item,
  onClose,
  onInquire,
  onAddToRfq,
}) => {
  useEffect(() => {
    if (!item) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [item, onClose]);

  if (!item) return null;

  const specRows: { label: string; value: string; mono?: boolean }[] = [
    { label: 'Product Name', value: item.name },
    { label: 'Division', value: item.division },
    { label: 'Category', value: item.category },
    { label: 'Origin', value: item.origin },
    { label: 'HS Code', value: item.hsCode, mono: true },
    { label: 'Minimum Order Quantity (MOQ)', value: item.moq },
    { label: 'Lead Time', value: item.leadTime },
    { label: 'Incoterms', value: item.incoterms },
    { label: 'Port of Loading', value: item.portOfLoading },
    { label: 'Weight / Size', value: item.weightSize },
    { label: 'Brand & Packaging', value: item.brandPackaging },
    { label: 'Certifications & Safety', value: item.certifications },
  ];

  const whatsappText = encodeURIComponent(
    `Hello Utility Home Exports, I would like to request a B2B quotation for ${item.name} (SKU: ${item.id}, HS: ${item.hsCode}, MOQ: ${item.moq}).`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="salt-spec-modal-title"
    >
      <div
        className="relative w-full max-w-5xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-slate-200 bg-white shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 min-w-0">
            <span className="font-mono font-semibold text-slate-900 tabular-nums">{item.id}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{item.category}</span>
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="hidden sm:inline font-mono tabular-nums">HS {item.hsCode}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
            aria-label="Close specification modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 2-Column Body */}
        <div className="overflow-y-auto flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Left Column: Large Visual, SKU, Title, Concise Summary, Inquiry CTA */}
            <div className="lg:col-span-5 p-5 sm:p-7 bg-slate-50 border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-slate-200 bg-white">
                  <SaltItemVisual item={item} size="detail" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-600">
                    <span className="font-mono font-bold text-orange-700 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded tabular-nums">
                      SKU: {item.id}
                    </span>
                    {item.badge && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-slate-800">{item.badge}</span>
                      </>
                    )}
                  </div>

                  <h2
                    id="salt-spec-modal-title"
                    className="text-xl sm:text-2xl font-bold text-slate-900 font-['Space_Grotesk'] leading-snug text-balance"
                  >
                    {item.name}
                  </h2>

                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onInquire(item);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600 focus-visible:ring-offset-2"
                >
                  <span>Request Quote for {item.id}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="grid grid-cols-2 gap-2">
                  {onAddToRfq && (
                    <button
                      type="button"
                      onClick={() => onAddToRfq(item)}
                      className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5 text-orange-400" />
                      <span>Add to RFQ</span>
                    </button>
                  )}
                  <a
                    href={`${COMPANY_INFO.whatsappUrl}?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`py-2.5 px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 font-medium text-xs transition-colors flex items-center justify-center gap-1.5 ${
                      onAddToRfq ? '' : 'col-span-2'
                    }`}
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>WhatsApp Desk</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column: Structured Specification Rows */}
            <div className="lg:col-span-7 p-5 sm:p-7 flex flex-col justify-between">
              <div>
                <div className="pb-3 mb-1 border-b border-slate-200 flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 font-['Space_Grotesk']">
                    Export Technical Specification
                  </h3>
                  <span className="text-xs text-slate-500">
                    Grade: {item.grainDetail}
                  </span>
                </div>

                <dl className="divide-y divide-slate-100 text-sm">
                  {specRows.map((row) => (
                    <div
                      key={row.label}
                      className="py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline"
                    >
                      <dt className="sm:col-span-5 text-xs font-semibold text-slate-500">
                        {row.label}
                      </dt>
                      <dd
                        className={`sm:col-span-7 text-xs sm:text-[13px] text-slate-900 font-medium leading-relaxed ${
                          row.mono ? 'font-mono tabular-nums' : ''
                        }`}
                      >
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
                <span>Head Office: Jhelum, Pakistan · FBR &amp; PSW Registered Exporter</span>
                <a
                  href={`mailto:${COMPANY_INFO.email}?subject=${encodeURIComponent(`RFQ: ${item.id} - ${item.name}`)}`}
                  className="text-slate-700 hover:text-orange-600 font-medium underline"
                >
                  {COMPANY_INFO.email}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
