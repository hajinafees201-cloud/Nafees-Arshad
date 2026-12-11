import { jsPDF } from 'jspdf';
import { COMPANY_INFO } from '../data/company';
import { SALT_CATEGORIES, SALT_CATALOG_ITEMS } from '../data/saltCatalog';

export function generatePinkSaltPdfCatalog(): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210
  const pageHeight = doc.internal.pageSize.getHeight(); // 297
  const margin = 14;
  const contentWidth = pageWidth - margin * 2; // 182
  const maxContentY = pageHeight - 20;

  const colors = {
    darkAmber: [154, 52, 18] as [number, number, number],
    orangeAccent: [234, 88, 12] as [number, number, number],
    charcoal: [15, 23, 42] as [number, number, number],
    slate: [71, 85, 105] as [number, number, number],
    lightBg: [255, 247, 237] as [number, number, number],
    border: [254, 215, 170] as [number, number, number],
    emerald: [16, 149, 106] as [number, number, number],
  };

  const addHeaderAndFooter = (pageNumber: number, totalPages: number) => {
    doc.setFillColor(...colors.darkAmber);
    doc.rect(0, 0, pageWidth, 12, 'F');

    doc.setFillColor(...colors.orangeAccent);
    doc.rect(0, 12, pageWidth, 1.5, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    doc.text('UTILITY HOME EXPORTS · HIMALAYAN & MINERAL SALT DIVISION (36 SKUs)', margin, 8);
    doc.text('HEAD OFFICE: JHELUM, PAKISTAN', pageWidth - margin, 8, { align: 'right' });

    doc.setFillColor(248, 250, 252);
    doc.rect(0, pageHeight - 13, pageWidth, 13, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(0, pageHeight - 13, pageWidth, pageHeight - 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...colors.slate);
    doc.text(
      `Utility Home Exports · CEO: ${COMPANY_INFO.ceo} · Email: ${COMPANY_INFO.email} · WhatsApp: ${COMPANY_INFO.whatsapp}`,
      margin,
      pageHeight - 5
    );
    doc.text(`Page ${pageNumber} of ${totalPages}`, pageWidth - margin, pageHeight - 5, { align: 'right' });
  };

  // ==========================================
  // PAGE 1: COVER & EXECUTIVE OVERVIEW
  // ==========================================
  let yPos = 22;

  doc.setFillColor(...colors.lightBg);
  doc.roundedRect(margin, yPos, contentWidth, 34, 3, 3, 'F');
  doc.setDrawColor(...colors.border);
  doc.roundedRect(margin, yPos, contentWidth, 34, 3, 3, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...colors.darkAmber);
  doc.text('OFFICIAL SALT EXPORT PRODUCT CATALOG (36 SKUs)', margin + 6, yPos + 10);

  doc.setFontSize(10.5);
  doc.setTextColor(...colors.charcoal);
  doc.text('Khewra Himalayan Pink, Snow White, Black Salt, Animal Lick, Lamps & Spa Salt', margin + 6, yPos + 18);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...colors.slate);
  doc.text(
    'Direct Khewra Quarry Supply · SKUs SL-01 through SL-36 · CODEX / FDA / Halal Certified · Zero Additives',
    margin + 6,
    yPos + 26
  );

  yPos += 40;

  // Company Credentials Box
  doc.setFillColor(255, 251, 235);
  doc.roundedRect(margin, yPos, contentWidth, 36, 2.5, 2.5, 'F');
  doc.setDrawColor(253, 230, 138);
  doc.roundedRect(margin, yPos, contentWidth, 36, 2.5, 2.5, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...colors.darkAmber);
  doc.text('COMMERCIAL CREDENTIALS & QUARRY EXPORT DESK', margin + 6, yPos + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...colors.charcoal);

  const col1X = margin + 6;
  const col2X = margin + 96;

  doc.text(`Exporter: ${COMPANY_INFO.name}`, col1X, yPos + 14);
  doc.text(`CEO / Executive: ${COMPANY_INFO.ceo}`, col1X, yPos + 20);
  doc.text(`Origin: Khewra Salt Mine, Punjab, Pakistan`, col1X, yPos + 26);
  doc.text(`Registration: FBR & Pakistan Single Window (PSW)`, col1X, yPos + 32);

  doc.text(`Chamber: ${COMPANY_INFO.chamberOfCommerce}`, col2X, yPos + 14);
  doc.text(`Email: ${COMPANY_INFO.email}`, col2X, yPos + 20);
  doc.text(`WhatsApp: ${COMPANY_INFO.whatsapp}`, col2X, yPos + 26);
  doc.text(`Ports: Port Qasim (PKBQM) / Karachi Port (PKKHI)`, col2X, yPos + 32);

  yPos += 42;

  // Mining Origins
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...colors.charcoal);
  doc.text('1. Mining Origins & Quality Architecture', margin, yPos);
  yPos += 5.5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...colors.slate);
  const introText =
    'Utility Home Exports operates direct quarry-to-port pipelines for 100% authentic rock salt from the ancient Khewra mineral corridor in Punjab, Pakistan. ' +
    'Our standardized 36-SKU portfolio spans Edible Pink Salt (SL-01–SL-06), Snow White Salt (SL-07–SL-11), Black Salt / Kala Namak (SL-12–SL-15), Animal Lick Salt (SL-16–SL-23), Salt Lamps & Crafted Decor (SL-24–SL-30), and Spa, Wellness & Specialty Salt (SL-31–SL-36).';
  const splitIntro = doc.splitTextToSize(introText, contentWidth);
  doc.text(splitIntro, margin, yPos);
  yPos += splitIntro.length * 4.2 + 5;

  // Key Highlights Grid
  const cardW = (contentWidth - 6) / 3;
  const cards = [
    { title: '36 STANDARDIZED SKUs', sub: 'Complete range SL-01 through SL-36 across 6 export categories.' },
    { title: '1,500+ MT / MONTH', sub: 'Dedicated quarry stockpiles for swift 20ft & 40ft FCL dispatch.' },
    { title: 'ISPM-15 & OEM READY', sub: 'Private-label pouches, 25/50kg PP bags & 1 MT FIBC jumbo bags.' },
  ];

  cards.forEach((card, idx) => {
    const cx = margin + idx * (cardW + 3);
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(cx, yPos, cardW, 24, 2, 2, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(cx, yPos, cardW, 24, 2, 2, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...colors.darkAmber);
    doc.text(card.title, cx + 4, yPos + 7.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...colors.slate);
    const splitSub = doc.splitTextToSize(card.sub, cardW - 8);
    doc.text(splitSub, cx + 4, yPos + 13.5);
  });

  yPos += 31;

  // All 6 Categories Overview
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...colors.charcoal);
  doc.text('All 6 Salt Export Categories (36 SKUs · SL-01 to SL-36):', margin, yPos);
  yPos += 6;

  SALT_CATEGORIES.forEach((cat) => {
    const catItems = SALT_CATALOG_ITEMS.filter((i) => i.categoryId === cat.id);
    const firstId = catItems[0]?.id || '';
    const lastId = catItems[catItems.length - 1]?.id || '';

    doc.setFillColor(255, 255, 255);
    doc.roundedRect(margin, yPos, contentWidth, 14, 1.5, 1.5, 'F');
    doc.setDrawColor(...colors.border);
    doc.roundedRect(margin, yPos, contentWidth, 14, 1.5, 1.5, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...colors.darkAmber);
    doc.text(`${cat.code}: ${cat.label} (${catItems.length} SKUs · ${firstId} to ${lastId})`, margin + 4, yPos + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...colors.slate);
    const descLine = doc.splitTextToSize(cat.description, contentWidth - 8)[0];
    doc.text(descLine, margin + 4, yPos + 10.8);

    yPos += 16.5;
  });

  // ==========================================
  // PAGES 2+: COMPLETE 36-SKU CATALOG BY CATEGORY
  // ==========================================
  doc.addPage();
  yPos = 21;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...colors.darkAmber);
  doc.text(`2. Complete ${SALT_CATALOG_ITEMS.length}-SKU Salt Product Catalog (SL-01 to SL-36)`, margin, yPos);
  yPos += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...colors.slate);
  doc.text('Itemized specifications, HS codes, MOQs, grain gradations, and export summaries across all 6 divisions.', margin, yPos);
  yPos += 7;

  SALT_CATEGORIES.forEach((cat) => {
    const catItems = SALT_CATALOG_ITEMS.filter((item) => item.categoryId === cat.id);

    if (yPos + 28 > maxContentY) {
      doc.addPage();
      yPos = 21;
    }

    // Category Banner Header
    doc.setFillColor(...colors.darkAmber);
    doc.roundedRect(margin, yPos, contentWidth, 8, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text(`${cat.code.toUpperCase()}: ${cat.label.toUpperCase()} (${catItems.length} ITEMS)`, margin + 4, yPos + 5.5);
    yPos += 10.5;

    catItems.forEach((item) => {
      const summaryLines = doc.splitTextToSize(item.summary, contentWidth - 8);
      const cardHeight = 16 + summaryLines.length * 3.4;

      if (yPos + cardHeight > maxContentY) {
        doc.addPage();
        yPos = 21;
      }

      doc.setFillColor(255, 255, 255);
      doc.roundedRect(margin, yPos, contentWidth, cardHeight, 1.5, 1.5, 'F');
      doc.setDrawColor(...colors.border);
      doc.roundedRect(margin, yPos, contentWidth, cardHeight, 1.5, 1.5, 'S');

      doc.setFillColor(...colors.orangeAccent);
      doc.rect(margin, yPos, 2, cardHeight, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(...colors.darkAmber);
      doc.text(`${item.id} — ${item.name}`, margin + 4.5, yPos + 5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.4);
      doc.setTextColor(...colors.charcoal);
      doc.text(
        `HS Code: ${item.hsCode}   |   MOQ: ${item.moq}   |   Grade/Size: ${item.grainDetail}`,
        margin + 4.5,
        yPos + 10
      );

      doc.setTextColor(...colors.slate);
      doc.text(summaryLines, margin + 4.5, yPos + 14.5);

      yPos += cardHeight + 3;
    });

    yPos += 3;
  });

  // ==========================================
  // PACKAGING & MARITIME LOGISTICS PAGE
  // ==========================================
  doc.addPage();
  yPos = 22;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...colors.darkAmber);
  doc.text('3. Export Packaging Solutions & Moisture-Barrier Protection', margin, yPos);
  yPos += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...colors.slate);
  doc.text('Mineral salt is hygroscopic. We engineer multi-barrier maritime packaging for long sea voyages.', margin, yPos);
  yPos += 8;

  const packOptions = [
    {
      title: 'A. Retail OEM Kraft Paper Window Zipper Pouches (250g / 500g / 1kg)',
      specs: 'Food-grade natural brown Kraft paper laminated with high-barrier transparent inner film. Features resealable airtight zip-lock, tear notch, transparent crystal viewing window, and custom four-color private label artwork & barcode printing.',
    },
    {
      title: 'B. 25kg & 50kg Heavy-Duty Polypropylene (PP) Sacks with PE Liner',
      specs: 'High-tensile virgin woven polypropylene outer sack with 50-micron high-density polyethylene (LDPE) heat-sealed moisture barrier inner liner. Double-stitched seams designed to endure ocean humidity without caking.',
    },
    {
      title: 'C. 1,000kg to 1,200kg Industrial FIBC Jumbo Big Bags',
      specs: 'UV-stabilized woven polypropylene 4-loop big bags with top filling duffle and bottom discharge chute. Strapped securely to ISPM-15 certified heat-treated wooden export pallets for automated industrial feeding.',
    },
    {
      title: 'D. Drop-Tested Corrugated Gift Boxes with EPE Foam (Lamps & Slabs)',
      specs: '5-ply reinforced corrugated cardboard inner gift box custom molded with dense expanded polyethylene (EPE) drop-protection foam. Outer master cartons strapped with nylon banding for maritime container transit.',
    },
  ];

  packOptions.forEach((pkg) => {
    doc.setFillColor(255, 251, 235);
    doc.roundedRect(margin, yPos, contentWidth, 23, 2, 2, 'F');
    doc.setDrawColor(253, 230, 138);
    doc.roundedRect(margin, yPos, contentWidth, 23, 2, 2, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...colors.darkAmber);
    doc.text(pkg.title, margin + 5, yPos + 6);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...colors.charcoal);
    const splitSpecs = doc.splitTextToSize(pkg.specs, contentWidth - 10);
    doc.text(splitSpecs, margin + 5, yPos + 12);

    yPos += 27;
  });

  yPos += 4;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...colors.charcoal);
  doc.text('Maritime Container Stuffing Matrix (Port Qasim / Karachi Port):', margin, yPos);
  yPos += 6;

  doc.setFillColor(...colors.darkAmber);
  doc.rect(margin, yPos, contentWidth, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text('CONTAINER TYPE', margin + 3, yPos + 5);
  doc.text('STUFFING METHOD', margin + 45, yPos + 5);
  doc.text('NET CARGO PAYLOAD', margin + 95, yPos + 5);
  doc.text('PACKAGE BREAKDOWN', margin + 140, yPos + 5);
  yPos += 7;

  const containerRows = [
    { type: '20ft Standard FCL', method: 'Floor-Loaded Bags', payload: '25 to 27 Metric Tons (MT)', count: '1,000–1,080 bags (25kg)' },
    { type: '20ft Standard FCL', method: 'ISPM-15 Euro Palletized', payload: '22 to 24 Metric Tons (MT)', count: '20–24 Pallets (Shrink-wrapped)' },
    { type: '20ft Standard FCL', method: 'FIBC Jumbo Bags', payload: '24 to 26 Metric Tons (MT)', count: '20–24 Big Bags (1MT ea)' },
    { type: '40ft High Cube FCL', method: 'Boxed Salt Lamps', payload: '22 to 26 Metric Tons', count: '4,500–8,000 boxed units' },
    { type: '40ft High Cube FCL', method: 'Cooking Slabs / Bricks', payload: '25 to 27 Metric Tons', count: '8,000–10,000 slabs in crates' },
  ];

  containerRows.forEach((row, i) => {
    doc.setFillColor(i % 2 === 0 ? 255 : 248, i % 2 === 0 ? 255 : 250, i % 2 === 0 ? 255 : 252);
    doc.rect(margin, yPos, contentWidth, 7, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, yPos + 7, margin + contentWidth, yPos + 7);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...colors.charcoal);
    doc.text(row.type, margin + 3, yPos + 5);

    doc.setFont('helvetica', 'normal');
    doc.text(row.method, margin + 45, yPos + 5);
    doc.text(row.payload, margin + 95, yPos + 5);
    doc.text(row.count, margin + 140, yPos + 5);

    yPos += 7;
  });

  // ==========================================
  // FINAL PAGE: CERTIFICATE OF ANALYSIS & CONTACT
  // ==========================================
  doc.addPage();
  yPos = 22;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...colors.darkAmber);
  doc.text('4. Certified Chemical Analysis (COA) & Purity Standards', margin, yPos);
  yPos += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...colors.slate);
  doc.text('Standard laboratory chemical assay for food-grade Himalayan Pink Salt (Codex Stan 150-1985).', margin, yPos);
  yPos += 8;

  doc.setFillColor(...colors.darkAmber);
  doc.rect(margin, yPos, contentWidth, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(255, 255, 255);
  doc.text('CHEMICAL PARAMETER', margin + 3, yPos + 5);
  doc.text('LABORATORY BATCH RESULT', margin + 65, yPos + 5);
  doc.text('INTERNATIONAL REFERENCE STANDARD', margin + 120, yPos + 5);
  yPos += 7;

  const coaRows = [
    { param: 'Sodium Chloride (NaCl)', result: '98.72%', ref: 'Min 97.0% (Codex Stan 150-1985)' },
    { param: 'Calcium (Ca)', result: '0.14%', ref: 'Natural bound mineral matrix' },
    { param: 'Magnesium (Mg)', result: '0.10%', ref: 'Natural bound mineral matrix' },
    { param: 'Potassium (K)', result: '0.08%', ref: 'Natural bound mineral matrix' },
    { param: 'Iron Oxide (Fe)', result: '38.5 mg/kg', ref: 'Imparts natural pink-rose coloration' },
    { param: 'Moisture Content', result: '0.11%', ref: 'Max 0.5% (dry basis)' },
    { param: 'Water Insoluble Matter', result: '0.18%', ref: 'Max 0.25%' },
    { param: 'Lead (Pb)', result: '< 0.005 ppm', ref: 'Max 2.0 ppm (Codex Alimentarius)' },
    { param: 'Cadmium (Cd)', result: '< 0.001 ppm', ref: 'Max 0.5 ppm (Codex Alimentarius)' },
    { param: 'Arsenic (As)', result: '< 0.001 ppm', ref: 'Max 0.5 ppm (Codex Alimentarius)' },
    { param: 'Microplastics & Additives', result: 'Zero (Non-Detectable)', ref: 'Codex & EU Food Purity Compliant' },
  ];

  coaRows.forEach((row, idx) => {
    doc.setFillColor(idx % 2 === 0 ? 255 : 248, idx % 2 === 0 ? 255 : 250, idx % 2 === 0 ? 255 : 252);
    doc.rect(margin, yPos, contentWidth, 6.5, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.line(margin, yPos + 6.5, margin + contentWidth, yPos + 6.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(...colors.charcoal);
    doc.text(row.param, margin + 3, yPos + 4.5);

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...colors.emerald);
    doc.text(row.result, margin + 65, yPos + 4.5);

    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...colors.slate);
    doc.text(row.ref, margin + 120, yPos + 4.5);

    yPos += 6.5;
  });

  yPos += 14;

  doc.setFillColor(255, 251, 235);
  doc.roundedRect(margin, yPos, contentWidth, 32, 2.5, 2.5, 'F');
  doc.setDrawColor(253, 230, 138);
  doc.roundedRect(margin, yPos, contentWidth, 32, 2.5, 2.5, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(...colors.darkAmber);
  doc.text('DIRECT FACTORY QUOTATION & SAMPLE DISPATCH', margin + 6, yPos + 7);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...colors.charcoal);
  doc.text(
    'Contact CEO Nafees Arshad directly for firm FOB Karachi / CIF destination port price locks, sample courier requests, and custom OEM packaging designs.',
    margin + 6,
    yPos + 14
  );
  doc.text(
    `Official Email: ${COMPANY_INFO.email} | CEO Desk: ${COMPANY_INFO.ceoEmail} | WhatsApp: ${COMPANY_INFO.whatsapp}`,
    margin + 6,
    yPos + 20
  );
  doc.text(
    'Third-Party Inspection: Pre-shipment SGS, Intertek, and Bureau Veritas inspection welcomed upon buyer request.',
    margin + 6,
    yPos + 26
  );

  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    addHeaderAndFooter(i, totalPages);
  }

  return doc;
}

export function downloadPinkSaltPdfCatalog() {
  const doc = generatePinkSaltPdfCatalog();
  doc.save('Utility-Home-Himalayan-Salt-36-SKU-Export-Catalog.pdf');
}
