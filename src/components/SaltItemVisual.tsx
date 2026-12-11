import React, { useState, useMemo, useId, useEffect } from 'react';
import { SaltCatalogItem } from '../data/saltCatalog';

const PNG_SALT_IDS = new Set(['sl-07', 'sl-08', 'sl-09', 'sl-10', 'sl-11', 'sl-12']);
const WEBP_SALT_IDS = new Set(['sl-01']);

function getLocalSaltImagePath(item: SaltCatalogItem): string {
  if (item.imageUrl) return item.imageUrl;
  const slug = item.id.toLowerCase();
  const ext = WEBP_SALT_IDS.has(slug) ? 'webp' : PNG_SALT_IDS.has(slug) ? 'png' : 'jfif';
  return `/images/${slug}.${ext}`;
}

interface SaltItemVisualProps {
  item: SaltCatalogItem;
  className?: string;
  size?: 'card' | 'detail' | 'thumb';
}

/** Deterministic PRNG seeded by SKU string so every item gets unique, stable texture/facets. */
function createSeededRandom(seedStr: string) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Palette {
  bgTop: string;
  bgMid: string;
  bgBottom: string;
  floorTop: string;
  floorBottom: string;
  shadow: string;
  primary: string;
  light: string;
  mid: string;
  dark: string;
  deep: string;
  accent: string;
  highlight: string;
  vein: string;
  isDarkBackdrop: boolean;
}

const PALETTES: Record<SaltCatalogItem['colorTheme'], Palette> = {
  'pink-light': {
    bgTop: '#fcf7f5',
    bgMid: '#f6eae5',
    bgBottom: '#ecdad3',
    floorTop: '#efe0da',
    floorBottom: '#e0cbc3',
    shadow: '#7c574d',
    primary: '#f6c3ba',
    light: '#fff3f0',
    mid: '#eaa397',
    dark: '#cf7c70',
    deep: '#9e4f44',
    accent: '#fce0db',
    highlight: '#ffffff',
    vein: '#ffffff',
    isDarkBackdrop: false,
  },
  'pink-rose': {
    bgTop: '#fbf5f4',
    bgMid: '#f4e5e2',
    bgBottom: '#e8d2cd',
    floorTop: '#ecd9d5',
    floorBottom: '#dcc2bc',
    shadow: '#6e4740',
    primary: '#efa399',
    light: '#fde7e3',
    mid: '#dd8175',
    dark: '#b95b50',
    deep: '#82362d',
    accent: '#f9c7bf',
    highlight: '#fff9f8',
    vein: '#ffeae6',
    isDarkBackdrop: false,
  },
  'pink-coral': {
    bgTop: '#fcf6f2',
    bgMid: '#f4e4db',
    bgBottom: '#e8cfc2',
    floorTop: '#edd8cc',
    floorBottom: '#dcbfb0',
    shadow: '#6d4736',
    primary: '#ec9682',
    light: '#fde3d9',
    mid: '#d9745e',
    dark: '#b2503c',
    deep: '#7c2f20',
    accent: '#f7baa9',
    highlight: '#fff8f4',
    vein: '#ffe8de',
    isDarkBackdrop: false,
  },
  'pink-amber': {
    bgTop: '#fbf5ee',
    bgMid: '#f2e4d6',
    bgBottom: '#e5cfb9',
    floorTop: '#ebd9c7',
    floorBottom: '#d9c0a8',
    shadow: '#66482f',
    primary: '#e69974',
    light: '#fde6d6',
    mid: '#d17750',
    dark: '#a85231',
    deep: '#733118',
    accent: '#f5be9d',
    highlight: '#fff9f3',
    vein: '#ffebd9',
    isDarkBackdrop: false,
  },
  'pink-deep': {
    bgTop: '#f8f0ee',
    bgMid: '#eedcd7',
    bgBottom: '#dfc5be',
    floorTop: '#e6cfc9',
    floorBottom: '#d3b4ac',
    shadow: '#5c362e',
    primary: '#d97b6b',
    light: '#f9d0c7',
    mid: '#bf5949',
    dark: '#943a2c',
    deep: '#611f16',
    accent: '#f0a697',
    highlight: '#ffefeb',
    vein: '#ffded6',
    isDarkBackdrop: false,
  },
  'white-pure': {
    bgTop: '#e3ebf3',
    bgMid: '#d5e0ec',
    bgBottom: '#c2d1e0',
    floorTop: '#cfdce9',
    floorBottom: '#b8c8d8',
    shadow: '#51667c',
    primary: '#f9fbfd',
    light: '#ffffff',
    mid: '#e5edf5',
    dark: '#c3d2e0',
    deep: '#8fa4b8',
    accent: '#f2f6fa',
    highlight: '#ffffff',
    vein: '#ffffff',
    isDarkBackdrop: false,
  },
  'white-ice': {
    bgTop: '#dce6f0',
    bgMid: '#cddbe9',
    bgBottom: '#b8cbde',
    floorTop: '#c6d6e6',
    floorBottom: '#aec2d6',
    shadow: '#455c72',
    primary: '#f3f9ff',
    light: '#ffffff',
    mid: '#d5e6f4',
    dark: '#acc6dc',
    deep: '#7393b0',
    accent: '#e8f3fc',
    highlight: '#ffffff',
    vein: '#ffffff',
    isDarkBackdrop: false,
  },
  'white-pearl': {
    bgTop: '#e7eaee',
    bgMid: '#dadfe5',
    bgBottom: '#c8cfd8',
    floorTop: '#d2d8e0',
    floorBottom: '#bdc5cf',
    shadow: '#4e5864',
    primary: '#fafafa',
    light: '#ffffff',
    mid: '#e4e8ed',
    dark: '#c0c8d2',
    deep: '#8b96a4',
    accent: '#f1f4f7',
    highlight: '#ffffff',
    vein: '#ffffff',
    isDarkBackdrop: false,
  },
  'black-lavender': {
    bgTop: '#f3eef3',
    bgMid: '#e8dfea',
    bgBottom: '#d8cbdc',
    floorTop: '#e0d5e3',
    floorBottom: '#ccbccf',
    shadow: '#523b57',
    primary: '#b98fa3',
    light: '#e4cad6',
    mid: '#976c82',
    dark: '#6c4559',
    deep: '#412434',
    accent: '#cfa8ba',
    highlight: '#f7ebf0',
    vein: '#ecdbe3',
    isDarkBackdrop: false,
  },
  'black-plum': {
    bgTop: '#eee9f1',
    bgMid: '#e0d8e6',
    bgBottom: '#cdc1d6',
    floorTop: '#d6cce0',
    floorBottom: '#c0b3cc',
    shadow: '#362740',
    primary: '#5e4359',
    light: '#9c7e97',
    mid: '#442c40',
    dark: '#2c1929',
    deep: '#170b15',
    accent: '#7c5d76',
    highlight: '#ceb8ca',
    vein: '#b89db4',
    isDarkBackdrop: false,
  },
  'black-obsidian': {
    bgTop: '#e9e6ee',
    bgMid: '#dad5e2',
    bgBottom: '#c6bfd1',
    floorTop: '#cfc8da',
    floorBottom: '#b8b0c7',
    shadow: '#272030',
    primary: '#3d2d40',
    light: '#7e6682',
    mid: '#281b2b',
    dark: '#190f1b',
    deep: '#0c060e',
    accent: '#5c4660',
    highlight: '#c5afc9',
    vein: '#9c83a1',
    isDarkBackdrop: false,
  },
  'mineral-terracotta': {
    bgTop: '#f6efe9',
    bgMid: '#ebded4',
    bgBottom: '#dcc8b9',
    floorTop: '#e3d2c5',
    floorBottom: '#cfb8a6',
    shadow: '#593c2b',
    primary: '#c9785e',
    light: '#edb29d',
    mid: '#aa5940',
    dark: '#7f3a25',
    deep: '#522112',
    accent: '#df967e',
    highlight: '#fee3d8',
    vein: '#f7d1c3',
    isDarkBackdrop: false,
  },
  'dual-pink-white': {
    bgTop: '#eceef1',
    bgMid: '#e0e1e6',
    bgBottom: '#cfd0d6',
    floorTop: '#d8d7dc',
    floorBottom: '#c4c3ca',
    shadow: '#574e55',
    primary: '#efa399',
    light: '#fde8e4',
    mid: '#d78277',
    dark: '#b05d52',
    deep: '#7f3930',
    accent: '#f0f5fa',
    highlight: '#ffffff',
    vein: '#fff1ee',
    isDarkBackdrop: false,
  },
  'lamp-glow-amber': {
    bgTop: '#120b09',
    bgMid: '#1d110c',
    bgBottom: '#2a1710',
    floorTop: '#24140d',
    floorBottom: '#120a07',
    shadow: '#050201',
    primary: '#ff8e36',
    light: '#fff3cc',
    mid: '#ea5d18',
    dark: '#a8300a',
    deep: '#591403',
    accent: '#ffca66',
    highlight: '#fffdf0',
    vein: '#6b1c06',
    isDarkBackdrop: true,
  },
  'lamp-glow-gold': {
    bgTop: '#130c08',
    bgMid: '#21140b',
    bgBottom: '#301c0f',
    floorTop: '#28170c',
    floorBottom: '#120a05',
    shadow: '#040201',
    primary: '#ffa23d',
    light: '#fff7d6',
    mid: '#ec6b1a',
    dark: '#ad390b',
    deep: '#5e1a03',
    accent: '#ffd875',
    highlight: '#fffef5',
    vein: '#782507',
    isDarkBackdrop: true,
  },
  'lamp-glow-rose': {
    bgTop: '#150b0e',
    bgMid: '#231115',
    bgBottom: '#33181c',
    floorTop: '#281316',
    floorBottom: '#13090b',
    shadow: '#050203',
    primary: '#ff8363',
    light: '#ffefe0',
    mid: '#e25138',
    dark: '#9e2b1b',
    deep: '#54120a',
    accent: '#ffc0a3',
    highlight: '#fff9f2',
    vein: '#691910',
    isDarkBackdrop: true,
  },
  'lamp-glow-fire': {
    bgTop: '#100908',
    bgMid: '#1c0e0a',
    bgBottom: '#2a130c',
    floorTop: '#210f0a',
    floorBottom: '#0e0604',
    shadow: '#030101',
    primary: '#ff701f',
    light: '#ffeead',
    mid: '#d9410a',
    dark: '#8f2003',
    deep: '#470c01',
    accent: '#ffb84d',
    highlight: '#fffbe0',
    vein: '#520f02',
    isDarkBackdrop: true,
  },
  'industrial-mix': {
    bgTop: '#e7ecf1',
    bgMid: '#dae1e8',
    bgBottom: '#c7d1dc',
    floorTop: '#d1dae3',
    floorBottom: '#bcc6d1',
    shadow: '#4c5764',
    primary: '#e8e2e0',
    light: '#ffffff',
    mid: '#d7c6c2',
    dark: '#b29e9a',
    deep: '#7c6b67',
    accent: '#f4c8be',
    highlight: '#ffffff',
    vein: '#ffffff',
    isDarkBackdrop: false,
  },
};

interface GrainPoint {
  x: number;
  y: number;
  r: number;
  rot: number;
  o: number;
  shade: number;
  skew: number;
}

/** Draw a realistic 3-facet crystal polygon with lit plane, shadow plane, and specular glint. */
function renderCrystalFacet(
  key: string | number,
  cx: number,
  cy: number,
  s: number,
  rot: number,
  baseColor: string,
  lightColor: string,
  darkColor: string,
  strokeColor: string,
  opacity = 1,
  withSparkle = false
) {
  return (
    <g key={key} transform={`translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rot.toFixed(1)})`} opacity={opacity}>
      {/* Contact micro-shadow */}
      <polygon
        points={`0,${(-s * 0.85).toFixed(1)} ${(s * 0.95).toFixed(1)},${(-s * 0.1).toFixed(1)} ${(s * 0.65).toFixed(1)},${(s * 0.95).toFixed(1)} ${(-s * 0.72).toFixed(1)},${(s * 0.85).toFixed(1)} ${(-s * 0.88).toFixed(1)},${(-s * 0.25).toFixed(1)}`}
        fill={darkColor}
        opacity="0.22"
        transform="translate(1.2, 2.2)"
      />
      {/* Base crystal volume */}
      <polygon
        points={`0,${(-s).toFixed(1)} ${(s * 0.92).toFixed(1)},${(-s * 0.26).toFixed(1)} ${(s * 0.62).toFixed(1)},${(s * 0.84).toFixed(1)} ${(-s * 0.72).toFixed(1)},${(s * 0.74).toFixed(1)} ${(-s * 0.88).toFixed(1)},${(-s * 0.34).toFixed(1)}`}
        fill={baseColor}
        stroke={strokeColor}
        strokeWidth="0.55"
        strokeOpacity="0.4"
      />
      {/* Lit upper-left cleavage plane */}
      <polygon
        points={`0,${(-s).toFixed(1)} ${(s * 0.92).toFixed(1)},${(-s * 0.26).toFixed(1)} ${(s * 0.08).toFixed(1)},${(s * 0.04).toFixed(1)} ${(-s * 0.88).toFixed(1)},${(-s * 0.34).toFixed(1)}`}
        fill={lightColor}
        opacity="0.62"
      />
      {/* Shaded right cleavage plane */}
      <polygon
        points={`${(s * 0.08).toFixed(1)},${(s * 0.04).toFixed(1)} ${(s * 0.92).toFixed(1)},${(-s * 0.26).toFixed(1)} ${(s * 0.62).toFixed(1)},${(s * 0.84).toFixed(1)}`}
        fill={darkColor}
        opacity="0.42"
      />
      {/* Internal bevel highlight ridge */}
      <line
        x1={(-s * 0.82).toFixed(1)}
        y1={(-s * 0.31).toFixed(1)}
        x2={(s * 0.08).toFixed(1)}
        y2={(s * 0.04).toFixed(1)}
        stroke="#ffffff"
        strokeWidth="0.65"
        opacity="0.72"
      />
      <line
        x1="0"
        y1={(-s * 0.96).toFixed(1)}
        x2={(s * 0.08).toFixed(1)}
        y2={(s * 0.04).toFixed(1)}
        stroke="#ffffff"
        strokeWidth="0.55"
        opacity="0.65"
      />
      {withSparkle && (
        <circle cx={(-s * 0.16).toFixed(1)} cy={(-s * 0.42).toFixed(1)} r={Math.max(0.9, s * 0.14)} fill="#ffffff" opacity="0.92" />
      )}
    </g>
  );
}

/** Realistic turned hardwood lamp base with grain lines, chamfered rim, warm reflected top sheen & optional power cord. */
function renderWoodLampBase(
  uid: string,
  cx: number,
  topY: number,
  rx: number,
  height: number,
  showCord = true,
  glowColor = '#ff9d47'
) {
  const botY = topY + height;
  const botRx = rx + 6;
  return (
    <g>
      {showCord && (
        <path
          d={`M${cx + rx * 0.72},${botY - 5} C${cx + rx + 36},${botY - 2} ${cx + rx + 64},${botY + 8} ${cx + rx + 118},${botY + 3}`}
          fill="none"
          stroke="#0d0908"
          strokeWidth="3.2"
          strokeLinecap="round"
          opacity="0.85"
        />
      )}
      {/* Tight dark ambient occlusion ring under base */}
      <ellipse cx={cx} cy={botY + 2} rx={botRx + 6} ry={Math.max(8, rx * 0.18)} fill="#000000" opacity="0.68" filter={`url(#${uid}-soft)`} />
      {/* Turned wood skirt */}
      <path
        d={`M${cx - rx},${topY}
           C${cx - rx - 2},${topY + height * 0.45} ${cx - botRx},${topY + height * 0.75} ${cx - botRx},${botY - 3}
           Q${cx},${botY + rx * 0.18} ${cx + botRx},${botY - 3}
           C${cx + botRx},${topY + height * 0.75} ${cx + rx + 2},${topY + height * 0.45} ${cx + rx},${topY} Z`}
        fill={`url(#${uid}-wood)`}
        stroke="#1c0d06"
        strokeWidth="0.8"
      />
      {/* Subtle lathe bevel ridge */}
      <path
        d={`M${cx - rx - 3},${topY + height * 0.56} Q${cx},${topY + height * 0.56 + rx * 0.16} ${cx + rx + 3},${topY + height * 0.56}`}
        fill="none"
        stroke="#7a4424"
        strokeWidth="1"
        opacity="0.48"
      />
      {/* Wood grain streaks */}
      <path
        d={`M${cx - rx * 0.7},${topY + height * 0.32} Q${cx - rx * 0.1},${topY + height * 0.42} ${cx + rx * 0.45},${topY + height * 0.3}`}
        fill="none"
        stroke="#1e0e06"
        strokeWidth="0.9"
        opacity="0.4"
      />
      {/* Top wood collar surface catching warm lamp reflection */}
      <ellipse cx={cx} cy={topY} rx={rx} ry={Math.max(7, rx * 0.17)} fill="#4d2916" stroke="#754123" strokeWidth="0.8" />
      <ellipse cx={cx} cy={topY} rx={rx * 0.88} ry={Math.max(5, rx * 0.13)} fill={glowColor} opacity="0.34" />
    </g>
  );
}

/** Realistic wooden tasting / bulk scoop. */
function renderWoodScoop(uid: string, transform: string, saltFill: string, saltLight: string, darkWood = false) {
  return (
    <g transform={transform}>
      {/* Cast shadow */}
      <ellipse cx="22" cy="21" rx="28" ry="12" fill="#000" opacity="0.16" filter={`url(#${uid}-soft-xs)`} />
      <rect x="34" y="14" width="70" height="9" rx="4.5" fill="#000" opacity="0.12" filter={`url(#${uid}-soft-xs)`} />
      {/* Handle */}
      <rect x="30" y="8" width="76" height="10" rx="5" fill={darkWood ? '#4a3121' : '#b27c4d'} />
      <rect x="32" y="9" width="72" height="3.5" rx="2" fill={darkWood ? '#6e4c36' : '#d8a97b'} opacity="0.65" />
      <line x1="42" y1="15" x2="96" y2="15" stroke={darkWood ? '#2a1a10' : '#7b4f2b'} strokeWidth="0.8" opacity="0.45" />
      {/* Scoop bowl exterior */}
      <ellipse cx="18" cy="13" rx="25" ry="13.5" fill={darkWood ? '#3d2618' : '#9b673c'} />
      <ellipse cx="18" cy="11.5" rx="23" ry="11" fill={darkWood ? '#5a3b27' : '#c08b5c'} />
      {/* Scoop bowl interior */}
      <ellipse cx="17" cy="11.5" rx="19" ry="8.5" fill={darkWood ? '#2e1c11' : '#7d502c'} />
      {/* Heaped salt inside scoop */}
      <path d="M1,12 Q10,2 19,3 Q28,4 34,12 Q18,18 1,12 Z" fill={saltFill} />
      <path d="M6,10 Q14,4 22,5 Q17,11 9,12 Z" fill={saltLight} opacity="0.72" />
    </g>
  );
}

export const SaltItemVisual: React.FC<SaltItemVisualProps> = ({
  item,
  className = '',
  size = 'card',
}) => {
  const imageSrc = getLocalSaltImagePath(item);
  const [imgFailed, setImgFailed] = useState(false);
  const reactId = useId().replace(/[^a-zA-Z0-9]/g, '');

  useEffect(() => {
    setImgFailed(false);
  }, [imageSrc]);

  const p = PALETTES[item.colorTheme];
  const uid = `sv-${item.id.toLowerCase().replace(/[^a-z0-9]/g, '')}-${size}-${reactId}`;

  const grains = useMemo(() => {
    const rand = createSeededRandom(`${item.id}-${item.shapeType}-v2`);
    const list: GrainPoint[] = [];
    for (let i = 0; i < 110; i++) {
      list.push({
        x: rand(),
        y: rand(),
        r: rand(),
        rot: rand() * 360,
        o: 0.45 + rand() * 0.55,
        shade: Math.floor(rand() * 4),
        skew: (rand() - 0.5) * 0.4,
      });
    }
    return list;
  }, [item.id, item.shapeType]);

  // Render local photorealistic product image first; fall back to SVG only if loading fails
  if (imageSrc && !imgFailed) {
    return (
      <div
        className={`relative w-full h-full overflow-hidden ${
          p.isDarkBackdrop ? 'bg-slate-950' : 'bg-slate-100'
        } ${className}`}
      >
        <img
          src={imageSrc}
          alt={`${item.name} (${item.id}) - Utility Home Exports`}
          loading={size === 'detail' ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover object-center block"
        />
      </div>
    );
  }

  const shadeColor = (s: number) =>
    s === 0 ? p.light : s === 1 ? p.primary : s === 2 ? p.mid : p.dark;

  /** Dual-layer realistic studio ground shadow (diffused outer + dark tight contact AO). */
  const renderStudioShadow = (cx: number, cy: number, rx: number, ry: number, strength = 1) => (
    <g>
      <ellipse
        cx={cx + 6}
        cy={cy + 3}
        rx={rx * 1.12}
        ry={ry * 1.15}
        fill={p.shadow}
        opacity={0.18 * strength}
        filter={`url(#${uid}-soft)`}
      />
      <ellipse
        cx={cx}
        cy={cy}
        rx={rx * 0.88}
        ry={ry * 0.65}
        fill={p.shadow}
        opacity={0.34 * strength}
        filter={`url(#${uid}-soft-xs)`}
      />
    </g>
  );

  const renderShape = () => {
    switch (item.shapeType) {
      // =====================================================
      // CATEGORY A: EDIBLE PINK SALT
      // =====================================================
      case 'powder-mound-pink':
        return (
          <g>
            {renderStudioShadow(196, 236, 134, 20, 0.9)}
            {/* Soft drifted powder apron on tabletop */}
            <ellipse cx="198" cy="236" rx="146" ry="22" fill={p.light} opacity="0.5" filter={`url(#${uid}-soft-xs)`} />
            {/* Olive-wood tasting scoop resting behind-right */}
            {renderWoodScoop(uid, 'translate(238, 174) rotate(-22)', p.primary, p.highlight)}
            {/* Main silky conical mound with natural organic slope */}
            <path
              d="M64,234 C106,226 138,196 164,150 C182,118 193,98 201,97 C209,98 220,118 238,150 C264,196 296,226 336,234 C284,252 242,255 200,255 C158,255 116,252 64,234 Z"
              fill={`url(#${uid}-mound)`}
            />
            {/* Soft sculpted powder ridge planes */}
            <path
              d="M201,97 C187,138 164,186 122,232 C152,248 178,252 200,253 C196,204 198,148 201,97 Z"
              fill={p.light}
              opacity="0.6"
            />
            <path
              d="M201,97 C216,140 246,192 288,232 C308,236 322,236 336,234 C296,226 264,196 238,150 C220,118 209,98 201,97 Z"
              fill={p.dark}
              opacity="0.3"
            />
            {/* Subtle avalanche ripple lines */}
            <path d="M168,148 Q186,162 178,198" fill="none" stroke={p.highlight} strokeWidth="2.2" opacity="0.45" filter={`url(#${uid}-soft-xs)`} />
            <path d="M222,134 Q236,168 266,216" fill="none" stroke={p.dark} strokeWidth="2" opacity="0.24" filter={`url(#${uid}-soft-xs)`} />
            {/* Silky mineral micro-stipple texture clipped inside mound */}
            <clipPath id={`${uid}-pmp`}>
              <path d="M64,234 C106,226 138,196 164,150 C182,118 193,98 201,97 C209,98 220,118 238,150 C264,196 296,226 336,234 C284,252 242,255 200,255 C158,255 116,252 64,234 Z" />
            </clipPath>
            <g clipPath={`url(#${uid}-pmp)`}>
              <rect x="60" y="95" width="280" height="165" fill="#fff" opacity="0.16" filter={`url(#${uid}-grain)`} />
              {grains.slice(0, 85).map((g, i) => (
                <circle
                  key={i}
                  cx={72 + g.x * 256}
                  cy={106 + g.y * 144}
                  r={0.6 + g.r * 1.1}
                  fill={g.shade % 2 === 0 ? p.highlight : p.dark}
                  opacity={g.o * 0.35}
                />
              ))}
            </g>
            {/* Delicate scattered dust specks on foreground floor */}
            {grains.slice(0, 26).map((g, i) => (
              <circle
                key={`d-${i}`}
                cx={52 + g.x * 296}
                cy={236 + g.y * 22}
                r={0.6 + g.r * 1.2}
                fill={g.shade === 0 ? p.highlight : p.primary}
                opacity={0.72}
              />
            ))}
          </g>
        );

      case 'table-bowl-pink':
        return (
          <g>
            {renderStudioShadow(200, 242, 104, 18, 1.05)}
            {/* Miniature ceramic spoon peeking behind mound */}
            <g transform="translate(242, 118) rotate(32)">
              <rect x="0" y="0" width="9" height="68" rx="4.5" fill="#f1ecea" stroke="#d5ccc9" strokeWidth="0.8" />
              <rect x="1.5" y="2" width="3" height="62" rx="1.5" fill="#ffffff" opacity="0.85" />
            </g>
            {/* Heaped fine table-grade pink salt dome */}
            <path d="M100,174 Q146,104 200,98 Q254,104 300,174 Z" fill={`url(#${uid}-mound)`} />
            <clipPath id={`${uid}-tbp`}>
              <path d="M100,174 Q146,104 200,98 Q254,104 300,174 Q200,188 100,174 Z" />
            </clipPath>
            <g clipPath={`url(#${uid}-tbp)`}>
              {grains.map((g, i) => {
                const gx = 104 + g.x * 192;
                const gy = 100 + g.y * 82;
                return (
                  <rect
                    key={i}
                    x={gx}
                    y={gy}
                    width={1.2 + g.r * 1.7}
                    height={1.2 + g.r * 1.7}
                    rx="0.4"
                    transform={`rotate(${g.rot} ${gx} ${gy})`}
                    fill={g.shade === 0 ? '#ffffff' : shadeColor(g.shade)}
                    opacity={g.o * 0.75}
                  />
                );
              })}
            </g>
            {/* Interior rim shadow */}
            <ellipse cx="200" cy="172" rx="108" ry="15" fill="none" stroke="#c8b9b6" strokeWidth="3" opacity="0.55" />
            {/* Glazed porcelain bowl foot ring */}
            <path d="M150,236 L158,248 Q200,254 242,248 L250,236 Z" fill="#cec5c3" />
            {/* Glazed porcelain bowl body */}
            <path
              d="M90,171 C92,222 138,244 200,245 C262,244 308,222 310,171 Q200,187 90,171 Z"
              fill={`url(#${uid}-ceramic)`}
              stroke="#d8d0ce"
              strokeWidth="1"
            />
            {/* Glossy studio specular band on left of bowl */}
            <path d="M104,179 C108,212 128,229 150,236 C135,222 122,204 119,180 Z" fill="#ffffff" opacity="0.72" />
            {/* Subtle rose bounce reflection under rim */}
            <path d="M96,174 Q200,189 304,174" fill="none" stroke="#ffffff" strokeWidth="2.2" opacity="0.88" />
            {/* Spilled fine pink grains around base */}
            {grains.slice(0, 28).map((g, i) => (
              <circle
                key={`s-${i}`}
                cx={66 + g.x * 268}
                cy={240 + g.y * 18}
                r={0.9 + g.r * 1.2}
                fill={g.shade === 0 ? p.highlight : shadeColor(g.shade)}
                opacity="0.85"
              />
            ))}
          </g>
        );

      case 'granular-scoop-pink':
        return (
          <g>
            {renderStudioShadow(186, 236, 126, 20, 0.95)}
            {/* Soft under-mound body so granules look dense */}
            <path d="M68,234 Q122,168 186,154 Q248,164 302,234 Q186,254 68,234 Z" fill={`url(#${uid}-mound)`} />
            {/* Layered 1-3mm granular crystals */}
            {grains.slice(0, 96).map((g, i) => {
              const cx = 78 + g.x * 214;
              const dist = Math.abs(cx - 186) / 108;
              const topEdge = 154 + dist * dist * 68;
              const cy = topEdge + g.y * Math.max(8, 240 - topEdge);
              const s = 2.6 + g.r * 3.6;
              return renderCrystalFacet(
                i,
                cx,
                cy,
                s,
                g.rot,
                shadeColor(g.shade),
                p.highlight,
                p.deep,
                p.dark,
                g.o,
                i % 7 === 0
              );
            })}
            {/* Angled brushed-wood bulk scoop pouring granules */}
            <g transform="translate(212, 92) rotate(26)">
              {/* Scoop shadow */}
              <ellipse cx="40" cy="48" rx="44" ry="8" fill="#000" opacity="0.14" filter={`url(#${uid}-soft-xs)`} />
              {/* Turned handle */}
              <rect x="70" y="18" width="60" height="14" rx="7" fill="#7c4f2d" />
              <rect x="72" y="20" width="56" height="4.5" rx="2.2" fill="#b47e52" opacity="0.7" />
              {/* Scoop cavity & metal collar */}
              <rect x="64" y="16" width="8" height="18" rx="2" fill="#94a3b8" />
              <path d="M2,11 C14,0 50,2 66,14 L66,36 C50,48 14,50 2,39 Z" fill="#c48a5c" stroke="#855530" strokeWidth="0.8" />
              <path d="M8,10 C22,4 48,6 60,15 L60,21 C44,14 22,13 8,16 Z" fill="#e2b48a" opacity="0.55" />
              <ellipse cx="7" cy="25" rx="9" ry="15" fill="#6f4424" />
              {/* Salt nestled inside scoop mouth */}
              <ellipse cx="10" cy="26" rx="7" ry="11" fill={p.primary} />
            </g>
            {/* Dynamic cascading stream of sparkling granules */}
            {grains.slice(0, 22).map((g, i) => {
              const t = g.y;
              const cx = 212 - t * 24 + (g.x - 0.5) * (10 + t * 22);
              const cy = 114 + t * 62;
              const s = 2.2 + g.r * 2.6;
              return renderCrystalFacet(
                `c-${i}`,
                cx,
                cy,
                s,
                g.rot,
                shadeColor(g.shade),
                p.highlight,
                p.dark,
                p.deep,
                0.92,
                i % 4 === 0
              );
            })}
          </g>
        );

      case 'coarse-crystals-pink':
        return (
          <g>
            {renderStudioShadow(200, 236, 134, 21, 1.05)}
            {/* Warm translucent under-pile shadow */}
            <path d="M74,230 Q138,128 200,114 Q262,128 326,230 Q200,252 74,230 Z" fill={p.mid} opacity="0.45" />
            {/* Back-to-front sorted bold 3-5mm faceted crystals */}
            {grains
              .slice(0, 56)
              .map((g, i) => {
                const cx = 82 + g.x * 236;
                const dist = Math.abs(cx - 200) / 118;
                const topY = 108 + dist * dist * 102;
                const cy = topY + g.y * Math.max(10, 236 - topY);
                const s = 8.5 + g.r * 12.5;
                return { g, i, cx, cy, s };
              })
              .sort((a, b) => a.cy - b.cy)
              .map(({ g, i, cx, cy, s }) =>
                renderCrystalFacet(
                  i,
                  cx,
                  cy,
                  s,
                  g.rot,
                  shadeColor(g.shade),
                  p.highlight,
                  p.deep,
                  p.deep,
                  0.96,
                  i % 5 === 0
                )
              )}
          </g>
        );

      case 'grinder-chunks-pink':
        return (
          <g>
            {renderStudioShadow(148, 240, 54, 12, 1.1)}
            {renderStudioShadow(262, 239, 68, 13, 0.9)}
            {/* Glass grinder body outer glass */}
            <rect x="104" y="108" width="88" height="132" rx="14" fill="#ffffff" fillOpacity="0.45" stroke="#b8c4d0" strokeWidth="1.5" />
            {/* Crystals packed densely inside glass cylinder */}
            <clipPath id={`${uid}-jar`}>
              <rect x="109" y="114" width="78" height="116" rx="10" />
            </clipPath>
            <g clipPath={`url(#${uid}-jar)`}>
              <rect x="108" y="114" width="80" height="118" fill={p.mid} opacity="0.55" />
              {grains.slice(0, 58).map((g, i) => {
                const cx = 110 + g.x * 76;
                const cy = 116 + g.y * 112;
                const s = 6.5 + g.r * 7.5;
                return renderCrystalFacet(
                  i,
                  cx,
                  cy,
                  s,
                  g.rot,
                  shadeColor(g.shade),
                  p.highlight,
                  p.deep,
                  p.dark,
                  0.96,
                  i % 8 === 0
                );
              })}
              {/* Cylindrical edge darkening for curved glass depth */}
              <rect x="109" y="114" width="12" height="116" fill="#0f172a" opacity="0.1" />
              <rect x="175" y="114" width="12" height="116" fill="#0f172a" opacity="0.16" />
            </g>
            {/* Thick clear glass bottom refraction */}
            <path d="M108,228 Q148,236 188,228 L186,236 Q148,243 110,236 Z" fill="#e2e8f0" opacity="0.85" />
            {/* Crisp vertical glass specular reflections */}
            <rect x="114" y="114" width="9" height="116" rx="4.5" fill="#ffffff" opacity="0.58" />
            <rect x="126" y="118" width="3" height="106" rx="1.5" fill="#ffffff" opacity="0.32" />
            <rect x="177" y="118" width="4" height="106" rx="2" fill="#ffffff" opacity="0.28" />
            {/* Brushed stainless collar & matte black grinder cap */}
            <path d="M114,96 L182,96 L186,110 L110,110 Z" fill={`url(#${uid}-steel)`} stroke="#64748b" strokeWidth="0.7" />
            <rect x="114" y="64" width="68" height="33" rx="6" fill={`url(#${uid}-cap)`} />
            <rect x="122" y="69" width="8" height="22" rx="3" fill="#ffffff" opacity="0.16" />
            <line x1="114" y1="88" x2="182" y2="88" stroke="#0f172a" strokeWidth="1" opacity="0.5" />
            {/* Loose pile of refill chunks beside mill */}
            {grains
              .slice(0, 26)
              .map((g, i) => {
                const cx = 210 + g.x * 102;
                const dist = Math.abs(cx - 260) / 52;
                const topY = 178 + dist * dist * 46;
                const cy = topY + g.y * Math.max(8, 238 - topY);
                const s = 9 + g.r * 10;
                return { g, i, cx, cy, s };
              })
              .sort((a, b) => a.cy - b.cy)
              .map(({ g, i, cx, cy, s }) =>
                renderCrystalFacet(
                  `r-${i}`,
                  cx,
                  cy,
                  s,
                  g.rot,
                  shadeColor(g.shade),
                  p.highlight,
                  p.deep,
                  p.deep,
                  0.98,
                  i % 4 === 0
                )
              )}
          </g>
        );

      case 'gourmet-slate-pink':
        return (
          <g>
            {renderStudioShadow(200, 234, 152, 18, 1.2)}
            {/* Chiseled dark charcoal basalt chef's serving slate */}
            <polygon points="48,214 106,166 348,166 294,214" fill="#2c2d31" />
            <polygon points="48,214 106,166 218,166 154,214" fill="#3a3c42" opacity="0.45" />
            {/* Chipped front vertical bevel of slate */}
            <polygon points="48,214 128,216 202,213 294,214 294,225 212,227 118,226 48,224" fill="#18181b" />
            <polygon points="294,214 348,166 348,177 294,225" fill="#0d0d0f" />
            {/* Slate subtle horizontal texture */}
            <path d="M88,194 Q178,186 308,190" fill="none" stroke="#52525b" strokeWidth="1" opacity="0.3" />
            {/* Olive-wood pinch spoon resting front right */}
            {renderWoodScoop(uid, 'translate(238, 188) rotate(-14) scale(0.84)', p.primary, p.light)}
            {/* Hand-selected jewel-like deep rose finishing crystals */}
            {[
              { x: 194, y: 148, s: 20, r: 12 },
              { x: 162, y: 162, s: 22, r: -18 },
              { x: 222, y: 162, s: 20, r: 24 },
              { x: 136, y: 182, s: 24, r: -8 },
              { x: 184, y: 174, s: 30, r: 6 },
              { x: 228, y: 184, s: 25, r: -22 },
              { x: 112, y: 196, s: 15, r: 15 },
              { x: 158, y: 196, s: 20, r: 30 },
              { x: 204, y: 196, s: 22, r: -12 },
              { x: 256, y: 186, s: 14, r: 42 },
            ].map((c, i) =>
              renderCrystalFacet(
                i,
                c.x,
                c.y,
                c.s,
                c.r,
                i % 3 === 0 ? p.primary : i % 3 === 1 ? p.mid : p.accent,
                p.highlight,
                p.deep,
                p.light,
                0.98,
                true
              )
            )}
            {/* Tiny gourmet flake crystals scattered on slate */}
            {grains.slice(0, 14).map((g, i) => (
              <rect
                key={`gf-${i}`}
                x={82 + g.x * 195}
                y={192 + g.y * 18}
                width={2 + g.r * 2.4}
                height={2 + g.r * 2.4}
                transform={`rotate(${g.rot} ${82 + g.x * 195} ${192 + g.y * 18})`}
                fill={p.light}
                opacity="0.85"
              />
            ))}
          </g>
        );

      // =====================================================
      // CATEGORY B: SNOW WHITE SALT
      // =====================================================
      case 'powder-mound-white':
        return (
          <g>
            {renderStudioShadow(200, 236, 138, 20, 0.95)}
            <ellipse cx="200" cy="236" rx="148" ry="20" fill="#ffffff" opacity="0.55" filter={`url(#${uid}-soft-xs)`} />
            {/* Dark walnut scoop for crisp studio contrast against snow-white powder */}
            {renderWoodScoop(uid, 'translate(238, 174) rotate(-22)', '#f8fafc', '#ffffff', true)}
            {/* Pure snow-white conical mound */}
            <path
              d="M62,234 C108,224 142,188 168,142 C184,112 193,94 200,94 C207,94 216,112 232,142 C258,188 292,224 338,234 C286,252 242,255 200,255 C158,255 114,252 62,234 Z"
              fill={`url(#${uid}-mound)`}
              stroke="#cbd7e4"
              strokeWidth="0.7"
            />
            <path d="M200,94 C182,144 154,196 116,232 C148,248 176,252 200,253 Z" fill="#ffffff" opacity="0.92" />
            <path
              d="M200,94 C220,144 252,198 294,232 C312,236 326,236 338,234 C292,224 258,188 232,142 Z"
              fill="#b5c6d8"
              opacity="0.45"
            />
            <clipPath id={`${uid}-pmw`}>
              <path d="M62,234 C108,224 142,188 168,142 C184,112 193,94 200,94 C207,94 216,112 232,142 C258,188 292,224 338,234 C286,252 242,255 200,255 C158,255 114,252 62,234 Z" />
            </clipPath>
            <g clipPath={`url(#${uid}-pmw)`}>
              {grains.slice(0, 75).map((g, i) => (
                <circle
                  key={i}
                  cx={72 + g.x * 256}
                  cy={102 + g.y * 148}
                  r={0.6 + g.r * 1.2}
                  fill={g.shade % 2 === 0 ? '#ffffff' : '#9fb4c8'}
                  opacity={g.o * 0.45}
                />
              ))}
            </g>
            {grains.slice(0, 22).map((g, i) => (
              <circle key={`dw-${i}`} cx={56 + g.x * 288} cy={236 + g.y * 20} r={0.7 + g.r * 1.1} fill="#ffffff" opacity="0.9" />
            ))}
          </g>
        );

      case 'granular-dish-white':
        return (
          <g>
            {renderStudioShadow(200, 240, 112, 18, 1.15)}
            {/* Heaped gleaming snow-white cubic granules */}
            <path d="M98,176 Q148,104 200,98 Q252,104 302,176 Z" fill="#f8fafc" />
            <clipPath id={`${uid}-gdw`}>
              <path d="M98,176 Q148,104 200,98 Q252,104 302,176 Q200,190 98,176 Z" />
            </clipPath>
            <g clipPath={`url(#${uid}-gdw)`}>
              <path d="M200,98 Q242,130 302,176 L200,184 Z" fill="#d3dfeb" opacity="0.5" />
              {grains.map((g, i) => {
                const gx = 104 + g.x * 192;
                const gy = 100 + g.y * 84;
                const s = 2.1 + g.r * 2.8;
                return (
                  <g key={i} transform={`translate(${gx},${gy}) rotate(${g.rot})`}>
                    <rect width={s} height={s} rx="0.4" fill={g.shade === 0 ? '#ffffff' : shadeColor(g.shade)} stroke="#9fb2c5" strokeWidth="0.35" />
                    {i % 5 === 0 && <rect width={s * 0.5} height={s * 0.5} fill="#ffffff" opacity="0.95" />}
                  </g>
                );
              })}
            </g>
            {/* High-contrast matte charcoal stoneware dish */}
            <path d="M154,236 L160,247 Q200,252 240,247 L246,236 Z" fill="#0f172a" />
            <path
              d="M88,174 C94,222 138,242 200,243 C262,242 306,222 312,174 Q200,190 88,174 Z"
              fill={`url(#${uid}-cap)`}
              stroke="#475569"
              strokeWidth="0.9"
            />
            <path d="M104,182 C110,214 130,228 150,234 C135,222 122,205 118,184 Z" fill="#ffffff" opacity="0.14" />
            <path d="M92,175 Q200,191 308,175" fill="none" stroke="#94a3b8" strokeWidth="1.6" opacity="0.6" />
            {/* Scattered white granules around dark dish */}
            {grains.slice(0, 22).map((g, i) => (
              <rect
                key={`sw-${i}`}
                x={68 + g.x * 264}
                y={238 + g.y * 18}
                width={1.8 + g.r * 1.8}
                height={1.8 + g.r * 1.8}
                fill="#ffffff"
                stroke="#94a3b8"
                strokeWidth="0.25"
                opacity="0.92"
              />
            ))}
          </g>
        );

      case 'coarse-crystals-white':
        return (
          <g>
            {renderStudioShadow(200, 236, 134, 20, 1)}
            <path d="M74,230 Q138,128 200,114 Q262,128 326,230 Q200,250 74,230 Z" fill="#c5d6e6" opacity="0.5" />
            {grains
              .slice(0, 56)
              .map((g, i) => {
                const cx = 82 + g.x * 236;
                const dist = Math.abs(cx - 200) / 118;
                const topY = 108 + dist * dist * 102;
                const cy = topY + g.y * Math.max(10, 236 - topY);
                const s = 8.5 + g.r * 12;
                return { g, i, cx, cy, s };
              })
              .sort((a, b) => a.cy - b.cy)
              .map(({ g, i, cx, cy, s }) =>
                renderCrystalFacet(
                  i,
                  cx,
                  cy,
                  s,
                  g.rot,
                  shadeColor(g.shade),
                  '#ffffff',
                  '#8da9c2',
                  '#7e9cb8',
                  0.95,
                  i % 4 === 0
                )
              )}
          </g>
        );

      case 'crystal-lumps-white':
        return (
          <g>
            {renderStudioShadow(200, 238, 142, 20, 1.05)}
            {/* Left raw translucent halite lump */}
            <g>
              <polygon points="74,224 94,154 152,132 192,168 180,234 112,240" fill="#dbe9f5" stroke="#89a6bf" strokeWidth="0.9" />
              <polygon points="94,154 152,132 146,184 84,196" fill="#ffffff" opacity="0.92" />
              <polygon points="152,132 192,168 180,234 146,184" fill="#afc8de" opacity="0.72" />
              <path d="M104,162 L144,146 L138,176" fill="none" stroke="#ffffff" strokeWidth="1.4" opacity="0.9" />
            </g>
            {/* Right raw translucent halite lump */}
            <g>
              <polygon points="212,228 228,154 288,140 324,184 310,232 246,240" fill="#d7e6f2" stroke="#89a6bf" strokeWidth="0.9" />
              <polygon points="228,154 288,140 272,188 220,194" fill="#ffffff" opacity="0.88" />
              <polygon points="288,140 324,184 310,232 272,188" fill="#a5c0d8" opacity="0.76" />
              <path d="M238,162 L278,150" stroke="#ffffff" strokeWidth="1.2" opacity="0.85" />
            </g>
            {/* Center hero snow-white halite boulder */}
            <g>
              <polygon points="128,206 150,98 214,76 268,118 258,220 184,240" fill="#eef6fc" stroke="#7d9cb8" strokeWidth="1.1" />
              <polygon points="150,98 214,76 206,154 140,164" fill="#ffffff" />
              <polygon points="214,76 268,118 258,220 206,154" fill="#bed4e8" opacity="0.72" />
              <polygon points="140,164 206,154 184,240 128,206" fill="#d8e8f5" opacity="0.86" />
              {/* Internal glassy cleavage fractures */}
              <polygon points="162,108 206,90 198,132 156,142" fill="#ffffff" opacity="0.95" />
              <path d="M150,152 L208,146 L248,186" fill="none" stroke="#ffffff" strokeWidth="1.2" opacity="0.75" />
              <path d="M174,174 L196,216" fill="none" stroke="#8da8c0" strokeWidth="0.9" opacity="0.5" />
            </g>
            {/* Small chipped crystal shards around base */}
            {renderCrystalFacet('w1', 96, 238, 9, 18, '#f0f7fc', '#ffffff', '#9eb8cf', '#7f9cb5', 0.95, true)}
            {renderCrystalFacet('w2', 298, 240, 8, -24, '#e5f0f9', '#ffffff', '#9eb8cf', '#7f9cb5', 0.95, false)}
            {renderCrystalFacet('w3', 226, 244, 7, 35, '#ffffff', '#ffffff', '#a5bed4', '#7f9cb5', 0.95, true)}
          </g>
        );

      case 'cubic-high-purity-white':
        return (
          <g>
            {renderStudioShadow(200, 236, 128, 18, 0.95)}
            {/* Subtle caustic light patches refracted through pure optical cubes */}
            <ellipse cx="144" cy="236" rx="28" ry="6" fill="#ffffff" opacity="0.55" filter={`url(#${uid}-soft-xs)`} />
            <ellipse cx="256" cy="236" rx="24" ry="5" fill="#ffffff" opacity="0.5" filter={`url(#${uid}-soft-xs)`} />
            {[
              { x: 130, y: 196, s: 36 },
              { x: 266, y: 198, s: 33 },
              { x: 200, y: 152, s: 58 },
            ].map((c, idx) => (
              <g key={idx} transform={`translate(${c.x},${c.y})`}>
                {/* Top face */}
                <polygon
                  points={`0,${-c.s} ${c.s * 0.9},${-c.s * 0.48} 0,${c.s * 0.04} ${-c.s * 0.9},${-c.s * 0.48}`}
                  fill="#ffffff"
                  stroke="#94adc4"
                  strokeWidth="1"
                />
                {/* Left translucent face */}
                <polygon
                  points={`${-c.s * 0.9},${-c.s * 0.48} 0,${c.s * 0.04} 0,${c.s * 1.04} ${-c.s * 0.9},${c.s * 0.52}`}
                  fill={`url(#${uid}-ice-l)`}
                  stroke="#94adc4"
                  strokeWidth="1"
                />
                {/* Right shaded face */}
                <polygon
                  points={`0,${c.s * 0.04} ${c.s * 0.9},${-c.s * 0.48} ${c.s * 0.9},${c.s * 0.52} 0,${c.s * 1.04}`}
                  fill={`url(#${uid}-ice-r)`}
                  stroke="#86a0b8"
                  strokeWidth="1"
                />
                {/* Stepped internal hopper crystal planes */}
                <polygon
                  points={`0,${-c.s * 0.72} ${c.s * 0.54},${-c.s * 0.44} 0,${-c.s * 0.16} ${-c.s * 0.54},${-c.s * 0.44}`}
                  fill="#e4f0f9"
                  opacity="0.55"
                  stroke="#ffffff"
                  strokeWidth="0.9"
                />
                <polygon
                  points={`${-c.s * 0.72},${-c.s * 0.22} ${-c.s * 0.18},${c.s * 0.08} ${-c.s * 0.18},${c.s * 0.78} ${-c.s * 0.72},${c.s * 0.48}`}
                  fill="#ffffff"
                  opacity="0.45"
                />
                {/* Razor crisp top highlight edges */}
                <line x1="0" y1={-c.s} x2="0" y2={c.s * 0.04} stroke="#ffffff" strokeWidth="1.2" opacity="0.9" />
                <line x1={-c.s * 0.9} y1={-c.s * 0.48} x2="0" y2={c.s * 0.04} stroke="#ffffff" strokeWidth="1.3" opacity="0.95" />
                <line x1="0" y1={c.s * 0.04} x2="0" y2={c.s * 1.04} stroke="#ffffff" strokeWidth="1.2" opacity="0.85" />
              </g>
            ))}
          </g>
        );

      // =====================================================
      // CATEGORY C: BLACK SALT / KALA NAMAK
      // =====================================================
      case 'powder-mound-black':
        return (
          <g>
            {renderStudioShadow(196, 236, 134, 20, 1)}
            <ellipse cx="198" cy="236" rx="146" ry="20" fill={p.light} opacity="0.45" filter={`url(#${uid}-soft-xs)`} />
            {/* Hammered antique brass spice spoon */}
            <g transform="translate(242, 176) rotate(-20)">
              <rect x="28" y="8" width="72" height="8" rx="4" fill="#9c752c" />
              <rect x="30" y="9" width="68" height="2.8" rx="1.4" fill="#dfbe72" opacity="0.75" />
              <ellipse cx="16" cy="12" rx="22" ry="12" fill="#7c5a1e" />
              <ellipse cx="16" cy="10.5" rx="19" ry="9.5" fill="#c79e4a" />
              <ellipse cx="15" cy="10.5" rx="15" ry="7" fill={p.light} />
            </g>
            {/* Authentic dusty lavender-rose Kala Namak powder mound */}
            <path
              d="M66,234 C108,224 140,192 166,148 C184,116 193,99 200,98 C207,99 216,116 234,148 C260,192 292,224 334,234 C282,252 240,255 200,255 C160,255 118,252 66,234 Z"
              fill={`url(#${uid}-mound)`}
            />
            <path d="M200,98 C184,142 158,192 120,232 C152,248 178,252 200,253 Z" fill={p.light} opacity="0.5" />
            <path d="M200,98 C218,144 250,194 290,232 C310,236 322,236 334,234 C292,224 260,192 234,148 Z" fill={p.deep} opacity="0.34" />
            <clipPath id={`${uid}-pmbk`}>
              <path d="M66,234 C108,224 140,192 166,148 C184,116 193,99 200,98 C207,99 216,116 234,148 C260,192 292,224 334,234 C282,252 240,255 200,255 C160,255 118,252 66,234 Z" />
            </clipPath>
            <g clipPath={`url(#${uid}-pmbk)`}>
              {grains.slice(0, 80).map((g, i) => (
                <circle
                  key={i}
                  cx={72 + g.x * 256}
                  cy={106 + g.y * 144}
                  r={0.6 + g.r * 1.15}
                  fill={g.shade === 0 ? p.highlight : g.shade === 3 ? '#3b2030' : p.dark}
                  opacity={g.o * 0.4}
                />
              ))}
            </g>
            {/* Two small raw dark-plum Kala Namak source chips beside mound */}
            {renderCrystalFacet('kn1', 88, 238, 12, -16, '#3b2538', '#8c6985', '#170a15', '#140812', 0.96, true)}
            {renderCrystalFacet('kn2', 110, 244, 8, 28, '#4e334a', '#a884a1', '#1c0e1a', '#140812', 0.96, false)}
          </g>
        );

      case 'granular-stone-black':
        return (
          <g>
            {renderStudioShadow(200, 236, 130, 20, 1.1)}
            <path d="M74,232 Q132,148 200,136 Q268,148 326,232 Q200,252 74,232 Z" fill={p.mid} opacity="0.65" />
            {grains
              .slice(0, 92)
              .map((g, i) => {
                const cx = 82 + g.x * 236;
                const dist = Math.abs(cx - 200) / 118;
                const topY = 134 + dist * dist * 84;
                const cy = topY + g.y * Math.max(8, 238 - topY);
                const s = 3.2 + g.r * 4.4;
                return { g, i, cx, cy, s };
              })
              .sort((a, b) => a.cy - b.cy)
              .map(({ g, i, cx, cy, s }) =>
                renderCrystalFacet(
                  i,
                  cx,
                  cy,
                  s,
                  g.rot,
                  i % 9 === 0 ? '#a8839a' : shadeColor(g.shade),
                  p.highlight,
                  p.deep,
                  p.deep,
                  0.96,
                  i % 7 === 0
                )
              )}
          </g>
        );

      case 'crushed-chunks-black':
        return (
          <g>
            {renderStudioShadow(200, 236, 134, 21, 1.15)}
            <path d="M78,230 Q140,136 200,122 Q260,136 322,230 Q200,250 78,230 Z" fill="#1e1220" opacity="0.6" />
            {grains
              .slice(0, 42)
              .map((g, i) => {
                const cx = 86 + g.x * 228;
                const dist = Math.abs(cx - 200) / 114;
                const topY = 116 + dist * dist * 92;
                const cy = topY + g.y * Math.max(10, 236 - topY);
                const s = 10 + g.r * 13;
                return { g, i, cx, cy, s };
              })
              .sort((a, b) => a.cy - b.cy)
              .map(({ g, i, cx, cy, s }) =>
                renderCrystalFacet(
                  i,
                  cx,
                  cy,
                  s,
                  g.rot,
                  shadeColor(g.shade),
                  '#b899bd',
                  '#0c060e',
                  '#0d060f',
                  0.98,
                  i % 5 === 0
                )
              )}
            {/* Fine crushed lavender-pink dust around base */}
            {grains.slice(0, 18).map((g, i) => (
              <circle key={`bd-${i}`} cx={72 + g.x * 256} cy={236 + g.y * 16} r={0.9 + g.r * 1.4} fill="#b594a9" opacity="0.65" />
            ))}
          </g>
        );

      case 'raw-lumps-black':
        return (
          <g>
            {renderStudioShadow(200, 239, 144, 21, 1.25)}
            {/* Left vitreous obsidian-plum boulder */}
            <g>
              <polygon points="72,224 94,150 152,130 196,174 182,234 112,240" fill="#2c1d30" stroke="#0d060f" strokeWidth="1" />
              <polygon points="94,150 152,130 144,182 84,196" fill="#5e4363" opacity="0.88" />
              <polygon points="104,155 144,140 136,166 96,176" fill="#c2a4c7" opacity="0.34" />
              <path d="M94,150 L144,182 L112,240" fill="none" stroke="#9e7fa3" strokeWidth="0.9" opacity="0.45" />
            </g>
            {/* Right dark amethyst boulder */}
            <g>
              <polygon points="214,228 232,158 292,142 328,186 312,234 246,240" fill="#241627" stroke="#0d060f" strokeWidth="1" />
              <polygon points="232,158 292,142 272,188 222,196" fill="#523957" opacity="0.86" />
              <polygon points="244,162 282,150 268,172" fill="#ba9bbf" opacity="0.28" />
            </g>
            {/* Center dramatic hero Kala Namak boulder */}
            <g>
              <polygon points="128,208 154,94 218,74 272,122 256,224 182,240" fill="#332136" stroke="#0a040c" strokeWidth="1.2" />
              {/* Glossy lit upper cleavage face */}
              <polygon points="154,94 218,74 206,154 140,168" fill="#6d4f73" opacity="0.9" />
              {/* Deep shadow right face */}
              <polygon points="218,74 272,122 256,224 206,154" fill="#180d1b" opacity="0.92" />
              {/* Subtle burgundy-plum mineral seam */}
              <path d="M142,168 L206,154 L256,210" fill="none" stroke="#a66f8e" strokeWidth="1.4" opacity="0.55" />
              {/* Vitreous specular reflection */}
              <polygon points="164,102 212,86 202,128 156,140" fill="#e2cce6" opacity="0.34" />
              <line x1="154" y1="94" x2="218" y2="74" stroke="#e9d8ec" strokeWidth="1.2" opacity="0.65" />
            </g>
            {/* Dusty rose-violet crushed fragments at base */}
            {renderCrystalFacet('bl1', 102, 240, 8, 14, '#563d5b', '#ba9bbf', '#120814', '#0c050e', 0.95, true)}
            {renderCrystalFacet('bl2', 286, 240, 7, -30, '#442f48', '#b091b5', '#120814', '#0c050e', 0.95, false)}
          </g>
        );

      // =====================================================
      // CATEGORY D: ANIMAL LICK SALT
      // =====================================================
      case 'lick-small-natural':
        return (
          <g>
            {renderStudioShadow(200, 232, 70, 14, 1)}
            {/* Compact 1-2 kg raw natural pink rock lick */}
            <g>
              <polygon
                points="146,222 148,176 164,146 196,136 232,148 252,178 248,222 204,234 166,232"
                fill={`url(#${uid}-body)`}
                stroke={p.dark}
                strokeWidth="0.9"
              />
              {/* Stepped craggy facets */}
              <polygon points="164,146 196,136 232,148 206,174 162,178" fill={p.light} opacity="0.68" />
              <polygon points="148,176 164,146 162,178 176,208 146,222" fill={p.accent} opacity="0.55" />
              <polygon points="232,148 252,178 248,222 204,234 212,196 206,174" fill={p.dark} opacity="0.48" />
              {/* Subtle translucent mineral striations */}
              <path d="M154,190 Q192,182 246,196" fill="none" stroke={p.vein} strokeWidth="2.4" opacity="0.52" />
              <path d="M152,208 Q196,202 244,212" fill="none" stroke={p.deep} strokeWidth="1.4" opacity="0.25" />
              <line x1="164" y1="146" x2="206" y2="174" stroke="#ffffff" strokeWidth="1" opacity="0.65" />
            </g>
            {/* Clean compact scale indicator */}
            <g opacity="0.72">
              <line x1="146" y1="248" x2="252" y2="248" stroke={p.deep} strokeWidth="0.9" />
              <line x1="146" y1="244" x2="146" y2="252" stroke={p.deep} strokeWidth="0.9" />
              <line x1="252" y1="244" x2="252" y2="252" stroke={p.deep} strokeWidth="0.9" />
              <text x="200" y="261" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="600" fill={p.deep}>
                1–2 KG COMPACT
              </text>
            </g>
          </g>
        );

      case 'lick-medium-natural':
        return (
          <g>
            {renderStudioShadow(200, 234, 104, 18, 1.05)}
            {/* Medium 3-5 kg rugged Khewra pink rock lick */}
            <g>
              <polygon
                points="112,224 118,162 140,124 186,104 244,116 280,154 286,200 272,228 200,239 138,236"
                fill={`url(#${uid}-body)`}
                stroke={p.dark}
                strokeWidth="1"
              />
              <polygon points="140,124 186,104 244,116 218,158 148,164" fill={p.light} opacity="0.64" />
              <polygon points="118,162 140,124 148,164 162,208 112,224" fill={p.accent} opacity="0.45" />
              <polygon points="244,116 280,154 286,200 272,228 228,198 218,158" fill={p.dark} opacity="0.5" />
              <polygon points="228,198 272,228 200,239 182,208" fill={p.deep} opacity="0.28" />
              {/* Authentic iron-oxide mineral banding */}
              <path d="M122,174 Q190,158 278,184" fill="none" stroke={p.vein} strokeWidth="3.2" opacity="0.52" />
              <path d="M116,196 Q196,184 282,206" fill="none" stroke={p.deep} strokeWidth="2.2" opacity="0.26" />
              <path d="M132,146 Q188,136 254,152" fill="none" stroke="#ffffff" strokeWidth="1.6" opacity="0.45" />
              <line x1="140" y1="124" x2="218" y2="158" stroke="#ffffff" strokeWidth="1.1" opacity="0.65" />
            </g>
            <g opacity="0.72">
              <line x1="112" y1="248" x2="286" y2="248" stroke={p.deep} strokeWidth="0.9" />
              <line x1="112" y1="244" x2="112" y2="252" stroke={p.deep} strokeWidth="0.9" />
              <line x1="286" y1="244" x2="286" y2="252" stroke={p.deep} strokeWidth="0.9" />
              <text x="200" y="261" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="600" fill={p.deep}>
                3–5 KG STANDARD
              </text>
            </g>
          </g>
        );

      case 'lick-heavy-boulder':
        return (
          <g>
            {renderStudioShadow(200, 236, 142, 21, 1.2)}
            {/* Massive 6-10 kg heavy pasture rock boulder */}
            <g>
              <polygon
                points="68,224 76,144 108,100 164,74 242,70 298,104 328,158 326,214 304,234 210,244 116,240"
                fill={`url(#${uid}-body)`}
                stroke={p.deep}
                strokeWidth="1.1"
              />
              {/* Heavy quarry fracture planes */}
              <polygon points="108,100 164,74 242,70 220,132 132,144" fill={p.light} opacity="0.56" />
              <polygon points="76,144 108,100 132,144 148,198 68,224" fill={p.accent} opacity="0.38" />
              <polygon points="242,70 298,104 328,158 264,174 220,132" fill={p.dark} opacity="0.46" />
              <polygon points="264,174 328,158 326,214 304,234 236,210" fill={p.deep} opacity="0.52" />
              <polygon points="148,198 220,132 264,174 236,210 184,232" fill={p.primary} opacity="0.35" />
              {/* Bold mineral stratification veins */}
              <path d="M84,158 Q180,134 318,166" fill="none" stroke={p.vein} strokeWidth="4.2" opacity="0.46" />
              <path d="M76,188 Q192,172 324,198" fill="none" stroke={p.deep} strokeWidth="3.2" opacity="0.3" />
              <path d="M108,118 Q186,102 288,124" fill="none" stroke="#ffffff" strokeWidth="2.2" opacity="0.38" />
              <line x1="164" y1="74" x2="220" y2="132" stroke="#ffffff" strokeWidth="1.2" opacity="0.6" />
            </g>
            <g opacity="0.72">
              <line x1="68" y1="250" x2="328" y2="250" stroke={p.deep} strokeWidth="0.9" />
              <line x1="68" y1="246" x2="68" y2="254" stroke={p.deep} strokeWidth="0.9" />
              <line x1="328" y1="246" x2="328" y2="254" stroke={p.deep} strokeWidth="0.9" />
              <text x="200" y="262" textAnchor="middle" fontSize="9.5" fontFamily="monospace" fontWeight="600" fill={p.deep}>
                6–10 KG HEAVY BOULDER
              </text>
            </g>
          </g>
        );

      case 'lick-rope-drilled':
        return (
          <g>
            {renderStudioShadow(200, 240, 88, 15, 1)}
            {/* Back hanging braided jute rope leg */}
            <path d="M210,164 L224,42 C226,24 202,20 198,42" fill="none" stroke="#7c5d35" strokeWidth="10" strokeLinecap="round" />
            <path d="M210,164 L224,42 C226,24 202,20 198,42" fill="none" stroke="#c7a574" strokeWidth="5" strokeDasharray="5 4" strokeLinecap="round" />
            {/* Organic rough-hewn pink salt lick stone */}
            <path
              d="M124,198 C114,158 124,118 158,100 C186,88 220,88 248,104 C278,122 286,162 276,202 C266,232 234,238 200,238 C164,238 134,230 124,198 Z"
              fill={`url(#${uid}-body)`}
              stroke={p.dark}
              strokeWidth="1"
            />
            {/* Sculpted stone highlights & right shadow */}
            <path d="M132,164 C138,124 166,102 204,98 C176,126 164,162 158,204 C138,196 130,180 132,164 Z" fill={p.light} opacity="0.54" />
            <path d="M244,104 C276,124 284,162 274,202 C264,228 240,235 218,236 C244,210 256,162 244,104 Z" fill={p.dark} opacity="0.38" />
            <path d="M128,174 Q162,166 178,170 M222,172 Q254,178 274,186" fill="none" stroke={p.vein} strokeWidth="2.8" opacity="0.46" />
            {/* Chamfered drilled center bore hole */}
            <circle cx="200" cy="166" r="24" fill={p.dark} opacity="0.55" />
            <circle cx="200" cy="166" r="19" fill={p.deep} />
            <circle cx="203" cy="167" r="14" fill="#3a160e" />
            {/* Front braided jute rope emerging from bore hole & rising */}
            <path d="M196,170 C186,130 190,82 198,40" fill="none" stroke="#8a683b" strokeWidth="10" strokeLinecap="round" />
            <path d="M196,170 C186,130 190,82 198,40" fill="none" stroke="#d8b888" strokeWidth="5.2" strokeDasharray="5 4" strokeLinecap="round" />
            <path d="M196,170 C186,130 190,82 198,40" fill="none" stroke="#634824" strokeWidth="1.5" strokeDasharray="2 7" />
            {/* Knotted collar wrap at bore entrance */}
            <ellipse cx="198" cy="171" rx="13" ry="8" transform="rotate(-14 198 171)" fill="#8f6b3d" stroke="#5e4321" strokeWidth="0.9" />
            <path d="M189,170 Q198,175 207,168" fill="none" stroke="#d9ba8c" strokeWidth="2.4" strokeLinecap="round" />
            {/* Top rope whipping knot */}
            <rect x="194" y="42" width="32" height="9" rx="4" fill="#7c5b31" stroke="#4f371a" strokeWidth="0.8" />
            <line x1="198" y1="45" x2="222" y2="45" stroke="#cfa976" strokeWidth="1.4" />
          </g>
        );

      case 'lick-cylindrical-pressed':
        return (
          <g>
            {renderStudioShadow(200, 234, 88, 20, 1.05)}
            {/* High-density hydraulic-pressed cylinder body */}
            <path
              d="M122,114 L122,216 A78,22 0 0,0 278,216 L278,114 Z"
              fill={`url(#${uid}-horiz)`}
              stroke={p.dark}
              strokeWidth="0.9"
            />
            {/* Pressed granular micro-texture clipped to cylinder */}
            <clipPath id={`${uid}-cyl`}>
              <path d="M122,114 L122,216 A78,22 0 0,0 278,216 L278,114 Z" />
            </clipPath>
            <g clipPath={`url(#${uid}-cyl)`}>
              {grains.slice(0, 70).map((g, i) => (
                <circle
                  key={i}
                  cx={124 + g.x * 152}
                  cy={118 + g.y * 116}
                  r={0.8 + g.r * 1.4}
                  fill={g.shade === 0 ? '#ffffff' : p.deep}
                  opacity={0.22}
                />
              ))}
              {/* Subtle hydraulic compaction rings */}
              <path d="M122,152 A78,20 0 0,0 278,152" fill="none" stroke={p.light} strokeWidth="1.4" opacity="0.38" />
              <path d="M122,184 A78,20 0 0,0 278,184" fill="none" stroke={p.dark} strokeWidth="1.2" opacity="0.22" />
            </g>
            {/* Beveled top face */}
            <ellipse cx="200" cy="114" rx="78" ry="22" fill={p.light} stroke={p.mid} strokeWidth="1.2" />
            <ellipse cx="200" cy="114" rx="71" ry="18.5" fill={p.primary} opacity="0.58" />
            <ellipse cx="182" cy="110" rx="44" ry="10" fill="#ffffff" opacity="0.35" />
            {/* Recessed center mounting-pin bore hole */}
            <ellipse cx="200" cy="114" rx="19" ry="7.2" fill={p.dark} />
            <ellipse cx="200" cy="115.5" rx="15" ry="5.5" fill={p.deep} />
            <ellipse cx="200" cy="117.5" rx="11" ry="3.8" fill="#3a160f" />
          </g>
        );

      case 'lick-square-cut':
        return (
          <g>
            {renderStudioShadow(200, 238, 112, 18, 1.05)}
            {/* Precision sawn isometric cubic salt block */}
            {/* Top face */}
            <polygon points="200,76 298,122 200,168 102,122" fill={p.light} stroke={p.mid} strokeWidth="0.9" />
            {/* Left face */}
            <polygon points="102,122 200,168 200,242 102,196" fill={`url(#${uid}-body)`} stroke={p.dark} strokeWidth="0.9" />
            {/* Right shaded face */}
            <polygon points="200,168 298,122 298,196 200,242" fill={p.mid} stroke={p.dark} strokeWidth="0.9" />
            <polygon points="200,168 298,122 298,196 200,242" fill={p.deep} opacity="0.18" />
            {/* Continuous Khewra mineral veining wrapping around cut block faces */}
            <path d="M138,105 Q194,116 254,142" fill="none" stroke={p.primary} strokeWidth="4" opacity="0.5" />
            <path d="M158,96 Q208,108 272,134" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.78" />
            <path d="M102,152 Q152,166 200,196 Q248,176 298,150" fill="none" stroke="#ffffff" strokeWidth="3" opacity="0.5" />
            <path d="M102,174 Q148,190 200,214 Q252,198 298,170" fill="none" stroke={p.deep} strokeWidth="2" opacity="0.22" />
            {/* Subtle chamfer highlight edges */}
            <line x1="102" y1="122" x2="200" y2="168" stroke="#ffffff" strokeWidth="1.4" opacity="0.78" />
            <line x1="200" y1="168" x2="200" y2="242" stroke="#ffffff" strokeWidth="1.1" opacity="0.5" />
            <line x1="200" y1="168" x2="298" y2="122" stroke="#ffffff" strokeWidth="1.1" opacity="0.55" />
          </g>
        );

      case 'lick-mineral-enriched':
        return (
          <g>
            {renderStudioShadow(200, 238, 126, 18, 1.1)}
            {/* Chamfered rectangular mineral-fortified terracotta-rose livestock block */}
            <polygon points="184,90 314,134 218,176 88,132" fill={p.light} stroke={p.dark} strokeWidth="0.9" />
            {/* Embossed recessed top brand/grip panel */}
            <polygon points="186,104 284,136 216,164 118,132" fill={p.primary} opacity="0.38" stroke={p.dark} strokeWidth="0.8" />
            {/* Front-left face */}
            <polygon points="88,132 218,176 218,238 88,194" fill={`url(#${uid}-body)`} stroke={p.deep} strokeWidth="0.9" />
            {/* Front-right shaded face */}
            <polygon points="218,176 314,134 314,196 218,238" fill={p.dark} stroke={p.deep} strokeWidth="0.9" />
            {/* Multi-tone trace mineral speckles clipped to block */}
            <clipPath id={`${uid}-min`}>
              <polygon points="184,90 314,134 314,196 218,238 88,194 88,132" />
            </clipPath>
            <g clipPath={`url(#${uid}-min)`}>
              {grains.slice(0, 90).map((g, i) => (
                <circle
                  key={i}
                  cx={92 + g.x * 220}
                  cy={94 + g.y * 140}
                  r={0.9 + g.r * 1.9}
                  fill={g.shade === 0 ? '#fef3c7' : g.shade === 1 ? '#4a1c0f' : g.shade === 2 ? '#e2e8f0' : '#d97706'}
                  opacity={0.48}
                />
              ))}
            </g>
            <line x1="88" y1="132" x2="218" y2="176" stroke="#fde4d9" strokeWidth="1.3" opacity="0.6" />
            <line x1="218" y1="176" x2="218" y2="238" stroke="#fde4d9" strokeWidth="0.9" opacity="0.38" />
          </g>
        );

      case 'lick-horse-pet-stone':
        return (
          <g>
            {renderStudioShadow(146, 232, 58, 12, 1)}
            {renderStudioShadow(250, 234, 56, 12, 0.95)}
            {/* Hanging braided cord connecting pair */}
            <path d="M148,168 C144,82 172,48 200,48 C228,48 254,82 250,178" fill="none" stroke="#856338" strokeWidth="6.5" strokeLinecap="round" />
            <path d="M148,168 C144,82 172,48 200,48 C228,48 254,82 250,178" fill="none" stroke="#d5b584" strokeWidth="3.2" strokeDasharray="4 4" strokeLinecap="round" />
            {/* Smooth pink equine pillow stone (left) */}
            <path
              d="M90,174 C88,122 118,108 148,108 C178,108 206,124 204,174 C202,218 178,230 148,230 C118,230 92,218 90,174 Z"
              fill={`url(#${uid}-body)`}
              stroke={p.dark}
              strokeWidth="0.9"
            />
            <ellipse cx="128" cy="136" rx="24" ry="12" transform="rotate(-28 128 136)" fill="#ffffff" opacity="0.48" />
            <path d="M104,196 Q146,208 192,190" fill="none" stroke={p.vein} strokeWidth="2.4" opacity="0.4" />
            <circle cx="148" cy="170" r="12" fill={p.dark} />
            <circle cx="149" cy="170" r="8.5" fill={p.deep} />
            <ellipse cx="148" cy="174" rx="7" ry="4.5" fill="#8f6b3d" />
            {/* Smooth snow-white pet stone (right) */}
            <path
              d="M194,180 C194,132 220,120 250,120 C280,120 306,134 304,180 C302,222 278,232 250,232 C222,232 194,222 194,180 Z"
              fill={`url(#${uid}-ceramic)`}
              stroke="#b8c6d4"
              strokeWidth="1"
            />
            <ellipse cx="230" cy="144" rx="22" ry="11" transform="rotate(-24 230 144)" fill="#ffffff" opacity="0.92" />
            <circle cx="250" cy="178" r="11" fill="#94a3b8" />
            <circle cx="251" cy="178" r="7.8" fill="#64748b" />
            <ellipse cx="250" cy="182" rx="6.5" ry="4.2" fill="#8f6b3d" />
          </g>
        );

      // =====================================================
      // CATEGORY E: SALT LAMPS & CRAFTED DECOR (WARM GLOW)
      // =====================================================
      case 'lamp-natural-rough':
        return (
          <g>
            {/* Layered atmospheric amber bloom */}
            <circle cx="200" cy="150" r="144" fill={`url(#${uid}-halo)`} />
            <circle cx="200" cy="158" r="86" fill="#ff9d42" opacity="0.22" filter={`url(#${uid}-bloom)`} />
            {/* Warm tabletop pool of light */}
            <ellipse cx="200" cy="242" rx="142" ry="22" fill="#ff8f36" opacity="0.26" filter={`url(#${uid}-soft)`} />
            {renderWoodLampBase(uid, 200, 222, 60, 22, true, '#ff9d42')}
            {/* Classic craggy uncarved Himalayan salt rock body */}
            <g>
              <polygon
                points="146,222 132,188 128,154 144,116 168,80 198,52 214,62 238,88 260,124 270,164 264,196 254,222 200,230"
                fill={`url(#${uid}-lamp)`}
              />
              {/* Deep craggy outer crystal facets (darker where rock is thickest) */}
              <polygon points="128,154 144,116 164,132 154,182 146,222 132,188" fill="#8f2406" opacity="0.52" />
              <polygon points="214,62 238,88 260,124 232,134 214,104" fill="#7c1d05" opacity="0.56" />
              <polygon points="232,134 260,124 270,164 264,196 254,222 234,194" fill="#6b1804" opacity="0.52" />
              <polygon points="168,80 198,52 214,104 176,114" fill="#ffca70" opacity="0.52" />
              {/* Glowing central translucent belly facets */}
              <polygon points="164,132 214,104 232,134 234,194 176,204 154,182" fill="#ffdf94" opacity="0.48" />
              {/* Hot incandescent internal bulb core */}
              <ellipse cx="198" cy="174" rx="34" ry="44" fill="#fff7d6" opacity="0.62" filter={`url(#${uid}-soft)`} />
              <ellipse cx="198" cy="178" rx="18" ry="26" fill="#ffffff" opacity="0.48" filter={`url(#${uid}-soft-xs)`} />
              {/* Realistic backlit mineral fissures & iron veins */}
              <path d="M148,142 Q188,128 248,154" fill="none" stroke="#6e1904" strokeWidth="2" opacity="0.45" />
              <path d="M142,184 Q196,196 258,176" fill="none" stroke="#7d1f06" strokeWidth="1.6" opacity="0.38" />
              <path d="M174,88 L186,128 L168,178" fill="none" stroke="#fff4cc" strokeWidth="1.3" opacity="0.55" />
              <path d="M214,104 L228,152 L222,208" fill="none" stroke="#852207" strokeWidth="1.4" opacity="0.42" />
            </g>
          </g>
        );

      case 'lamp-pigeon-shaped':
        return (
          <g>
            {/* Rich golden-amber studio aura highlighting Top-Selling Pigeon Lamp */}
            <circle cx="196" cy="150" r="148" fill={`url(#${uid}-halo)`} />
            <circle cx="188" cy="162" r="88" fill="#ffb347" opacity="0.26" filter={`url(#${uid}-bloom)`} />
            {/* Warm golden tabletop reflection pool */}
            <ellipse cx="198" cy="244" rx="146" ry="22" fill="#ffa842" opacity="0.3" filter={`url(#${uid}-soft)`} />
            {/* Turned dark mahogany/neem wood plinth base */}
            {renderWoodLampBase(uid, 194, 224, 72, 22, true, '#ffbc54')}

            {/* Anatomically graceful hand-carved glowing Pigeon Salt Lamp */}
            <g>
              {/* Soft outer translucent rim glow */}
              <path
                d="M144,222
                   C120,208 106,184 108,152
                   C110,126 128,108 134,86
                   C138,66 148,48 168,46
                   C186,44 199,56 200,72
                   C201,84 194,94 198,106
                   C204,120 232,128 260,144
                   C284,158 308,174 316,184
                   C310,192 298,197 284,199
                   C292,204 282,209 266,207
                   C248,218 224,225 194,227
                   C174,228 156,227 144,222 Z"
                fill="#ff9d3b"
                opacity="0.32"
                filter={`url(#${uid}-soft-xs)`}
              />

              {/* Main sculpted salt pigeon silhouette */}
              <path
                d="M144,222
                   C120,208 106,184 108,152
                   C110,126 128,108 134,86
                   C138,66 148,48 168,46
                   C186,44 199,56 200,72
                   C201,84 194,94 198,106
                   C204,120 232,128 260,144
                   C284,158 308,174 316,184
                   C310,192 298,197 284,199
                   C292,204 282,209 266,207
                   C248,218 224,225 194,227
                   C174,228 156,227 144,222 Z"
                fill={`url(#${uid}-pigeon)`}
                stroke="#ffdb94"
                strokeWidth="0.9"
                strokeOpacity="0.55"
              />

              {/* Clip internal glow, texture & veins inside pigeon body */}
              <clipPath id={`${uid}-pig-clip`}>
                <path
                  d="M144,222
                     C120,208 106,184 108,152
                     C110,126 128,108 134,86
                     C138,66 148,48 168,46
                     C186,44 199,56 200,72
                     C201,84 194,94 198,106
                     C204,120 232,128 260,144
                     C284,158 308,174 316,184
                     C310,192 298,197 284,199
                     C292,204 282,209 266,207
                     C248,218 224,225 194,227
                     C174,228 156,227 144,222 Z"
                />
              </clipPath>
              <g clipPath={`url(#${uid}-pig-clip)`}>
                {/* Deep warm-amber shadow along lower tail and rear back */}
                <path d="M236,134 L322,174 L300,224 L216,224 C236,196 242,162 236,134 Z" fill="#8f2906" opacity="0.48" />
                <path d="M180,44 C202,48 210,74 202,102 C192,86 190,64 180,44 Z" fill="#9c2f08" opacity="0.42" />
                {/* Subtle organic mineral banding in the translucent salt */}
                <path d="M104,168 Q174,148 264,174" fill="none" stroke="#a6360a" strokeWidth="3.5" opacity="0.2" filter={`url(#${uid}-soft-xs)`} />
                <path d="M112,196 Q182,184 252,204" fill="none" stroke="#fff3c4" strokeWidth="3" opacity="0.28" filter={`url(#${uid}-soft-xs)`} />
                {/* Radiant incandescent internal bulb core inside chest/belly */}
                <ellipse cx="168" cy="176" rx="46" ry="40" fill="#fff5c9" opacity="0.65" filter={`url(#${uid}-soft)`} />
                <ellipse cx="164" cy="178" rx="24" ry="22" fill="#ffffff" opacity="0.45" filter={`url(#${uid}-soft-xs)`} />
                {/* Soft head/neck translucency */}
                <ellipse cx="166" cy="78" rx="20" ry="24" fill="#ffe6a3" opacity="0.45" filter={`url(#${uid}-soft-xs)`} />
                {/* Fine crystalline sparkle texture */}
                {grains.slice(0, 42).map((g, i) => (
                  <circle
                    key={i}
                    cx={112 + g.x * 192}
                    cy={52 + g.y * 170}
                    r={0.7 + g.r * 1.1}
                    fill={g.shade % 2 === 0 ? '#fffbe6' : '#a83308'}
                    opacity={0.22}
                  />
                ))}
              </g>

              {/* Delicate hand-carved beak with cere ridge */}
              <path d="M142,60 L122,67 L139,74 C143,70 144,64 142,60 Z" fill="#e66c1f" stroke="#ffd584" strokeWidth="0.6" />
              <line x1="124" y1="67" x2="140" y2="68" stroke="#7d2204" strokeWidth="0.7" opacity="0.6" />
              <ellipse cx="141" cy="63" rx="3" ry="2" fill="#ffba63" opacity="0.8" />

              {/* Carved eye indentation & tiny warm catchlight */}
              <ellipse cx="158" cy="63" rx="3.8" ry="3.4" fill="#702006" opacity="0.82" />
              <circle cx="156.8" cy="61.8" r="1.2" fill="#fff9db" opacity="0.9" />

              {/* Neck contour highlight (proud pigeon breast) */}
              <path
                d="M117,168 C116,142 132,120 140,94 C135,126 128,154 138,198 C126,190 119,179 117,168 Z"
                fill="#fff9e0"
                opacity="0.52"
              />

              {/* Sculpted layered folded wing relief */}
              <path
                d="M162,128
                   C192,120 228,132 258,154
                   C272,165 282,176 286,184
                   C260,192 224,194 194,188
                   C166,182 152,158 162,128 Z"
                fill="#ffbe5c"
                opacity="0.34"
                stroke="#a83509"
                strokeWidth="1.2"
                strokeOpacity="0.55"
              />
              {/* Upper covert wing feather curve */}
              <path d="M164,132 C192,127 224,138 250,158" fill="none" stroke="#fff3c9" strokeWidth="1.4" opacity="0.58" />
              {/* Primary & secondary carved feather grooves */}
              <path d="M174,144 Q216,145 266,170" fill="none" stroke="#992d06" strokeWidth="1.2" opacity="0.48" />
              <path d="M170,158 Q212,160 260,180" fill="none" stroke="#992d06" strokeWidth="1.2" opacity="0.44" />
              <path d="M174,171 Q210,175 248,187" fill="none" stroke="#992d06" strokeWidth="1.1" opacity="0.38" />
              <path d="M175,146 Q216,147 262,171" fill="none" stroke="#fff5cf" strokeWidth="0.9" opacity="0.48" />
              <path d="M172,160 Q212,162 256,181" fill="none" stroke="#fff5cf" strokeWidth="0.85" opacity="0.45" />

              {/* Fanned carved tail feather ridges */}
              <path d="M262,158 L310,182" stroke="#852405" strokeWidth="1.1" opacity="0.52" />
              <path d="M256,168 L302,190" stroke="#852405" strokeWidth="1.1" opacity="0.48" />
              <path d="M252,179 L288,197" stroke="#852405" strokeWidth="1.1" opacity="0.42" />
              <path d="M264,156 L311,180" stroke="#ffe09e" strokeWidth="0.8" opacity="0.4" />
            </g>
          </g>
        );

      case 'lamp-pyramid-sphere':
        return (
          <g>
            <circle cx="144" cy="160" r="102" fill={`url(#${uid}-halo)`} />
            <circle cx="264" cy="172" r="96" fill={`url(#${uid}-halo)`} />
            <ellipse cx="202" cy="244" rx="146" ry="19" fill="#ff8961" opacity="0.26" filter={`url(#${uid}-soft)`} />
            {/* PYRAMID LAMP (Left) — square beveled wood plinth */}
            <polygon points="74,224 148,240 218,220 148,206" fill="#4f2a18" stroke="#754126" strokeWidth="0.7" />
            <polygon points="74,224 148,240 148,250 74,234" fill="#2e170c" />
            <polygon points="148,240 218,220 218,230 148,250" fill="#1b0d06" />
            {/* Pyramid lit left face */}
            <polygon points="146,62 84,222 148,236" fill={`url(#${uid}-lamp)`} />
            {/* Pyramid shaded right face */}
            <polygon points="146,62 148,236 208,218" fill="#b8341b" />
            <polygon points="146,62 148,236 184,225" fill="#e85c38" opacity="0.55" />
            {/* Internal glowing pyramid core */}
            <ellipse cx="142" cy="184" rx="26" ry="34" fill="#fff2de" opacity="0.46" filter={`url(#${uid}-soft)`} />
            {/* Mineral veining across pyramid faces */}
            <path d="M116,144 L148,154 L178,142" fill="none" stroke="#ffd8bf" strokeWidth="1.6" opacity="0.45" />
            <path d="M100,186 L148,198 L194,182" fill="none" stroke="#7a1b0a" strokeWidth="1.6" opacity="0.32" />
            {/* Crisp luminous front pyramid ridge */}
            <line x1="146" y1="62" x2="148" y2="236" stroke="#fff4e6" strokeWidth="1.6" opacity="0.78" />

            {/* SPHERE LAMP (Right) — turned wood cup base */}
            {renderWoodLampBase(uid, 266, 226, 40, 18, false, '#ff8f66')}
            <circle cx="266" cy="172" r="57" fill={`url(#${uid}-sphere)`} />
            {/* Internal translucent Khewra marbling clipped inside sphere */}
            <clipPath id={`${uid}-sph`}>
              <circle cx="266" cy="172" r="57" />
            </clipPath>
            <g clipPath={`url(#${uid}-sph)`}>
              <path d="M204,158 Q266,138 328,162" fill="none" stroke="#ffe7d6" strokeWidth="5" opacity="0.28" filter={`url(#${uid}-soft-xs)`} />
              <path d="M204,190 Q268,208 328,184" fill="none" stroke="#7a1c0d" strokeWidth="4" opacity="0.26" filter={`url(#${uid}-soft-xs)`} />
              <ellipse cx="262" cy="174" rx="28" ry="26" fill="#fff7ea" opacity="0.5" filter={`url(#${uid}-soft)`} />
            </g>
            {/* Satin lathe-polished sphere specular highlight */}
            <ellipse cx="244" cy="144" rx="18" ry="11" transform="rotate(-34 244 144)" fill="#ffffff" opacity="0.44" />
            <circle cx="266" cy="172" r="57" fill="none" stroke="#ffd0b5" strokeWidth="0.7" opacity="0.4" />
          </g>
        );

      case 'lamp-fire-bowl-basket':
        return (
          <g>
            <circle cx="200" cy="154" r="140" fill={`url(#${uid}-halo)`} />
            <circle cx="200" cy="162" r="82" fill="#ff6e1a" opacity="0.3" filter={`url(#${uid}-bloom)`} />
            <ellipse cx="200" cy="244" rx="134" ry="20" fill="#ff6a1a" opacity="0.3" filter={`url(#${uid}-soft)`} />
            {/* Back wrought-iron cage rim (behind glowing salt chunks) */}
            <path d="M112,156 A88,14 0 0,1 288,156" fill="none" stroke="#18181b" strokeWidth="5.5" />
            <path d="M152,148 L164,224 M200,144 L200,226 M248,148 L236,224" stroke="#18181b" strokeWidth="2.8" opacity="0.65" />

            {/* Fiery glowing pile of hand-broken Himalayan salt crystal embers */}
            {[
              { x: 146, y: 144, s: 25, r: -14, c: '#ff7d26' },
              { x: 184, y: 124, s: 27, r: 10, c: '#ffa93b' },
              { x: 222, y: 128, s: 25, r: -22, c: '#ff902e' },
              { x: 256, y: 146, s: 24, r: 18, c: '#e85b14' },
              { x: 200, y: 112, s: 22, r: 4, c: '#ffbd4a' },
              { x: 136, y: 174, s: 24, r: 24, c: '#d94d0c' },
              { x: 170, y: 158, s: 28, r: -8, c: '#ffbd4d' },
              { x: 230, y: 160, s: 27, r: 16, c: '#ff9630' },
              { x: 264, y: 176, s: 22, r: -16, c: '#c9400a' },
              { x: 200, y: 176, s: 34, r: 8, c: '#ffd166' },
              { x: 166, y: 198, s: 25, r: -20, c: '#ff8526' },
              { x: 234, y: 198, s: 24, r: 14, c: '#e65612' },
              { x: 200, y: 208, s: 24, r: -6, c: '#ffae3d' },
            ].map((c, i) =>
              renderCrystalFacet(i, c.x, c.y, c.s, c.r, c.c, '#fff6cc', '#7c1a03', '#661402', 0.98, i % 3 === 0)
            )}
            {/* Hot fiery ember core glow bleeding between chunks */}
            <ellipse cx="200" cy="176" rx="48" ry="30" fill="#fff2b2" opacity="0.42" filter={`url(#${uid}-soft)`} />

            {/* Front matte-black wrought-iron cage basket ribs */}
            <g strokeLinecap="round">
              <path d="M112,156 C116,218 150,236 200,237 C250,236 284,218 288,156" fill="none" stroke="#111113" strokeWidth="6.5" />
              <path d="M112,156 A88,14 0 0,0 288,156" fill="none" stroke="#18181b" strokeWidth="6" />
              {/* Warm orange fire reflection on inner bottom rim */}
              <path d="M118,158 A82,12 0 0,0 282,158" fill="none" stroke="#ff9436" strokeWidth="1" opacity="0.45" />
              <path d="M138,164 C144,214 166,232 200,237" fill="none" stroke="#141417" strokeWidth="4.6" />
              <path d="M168,168 C172,214 182,232 200,237" fill="none" stroke="#141417" strokeWidth="4.6" />
              <path d="M200,170 L200,237" fill="none" stroke="#141417" strokeWidth="4.6" />
              <path d="M232,168 C228,214 218,232 200,237" fill="none" stroke="#141417" strokeWidth="4.6" />
              <path d="M262,164 C256,214 234,232 200,237" fill="none" stroke="#141417" strokeWidth="4.6" />
              {/* Decorative middle band */}
              <path d="M123,196 Q200,214 277,196" fill="none" stroke="#111113" strokeWidth="4.2" />
              <path d="M126,195 Q200,213 274,195" fill="none" stroke="#ff8f2e" strokeWidth="0.8" opacity="0.35" />
              {/* Subtle flared metal pedestal ring */}
              <path d="M164,234 L156,247 Q200,254 244,247 L236,234 Z" fill="#18181b" stroke="#27272a" strokeWidth="0.9" />
            </g>
          </g>
        );

      case 'lamp-carved-fluted':
        return (
          <g>
            <circle cx="200" cy="148" r="138" fill={`url(#${uid}-halo)`} />
            <circle cx="200" cy="158" r="78" fill="#ff9c42" opacity="0.24" filter={`url(#${uid}-bloom)`} />
            <ellipse cx="200" cy="244" rx="130" ry="19" fill="#ff9442" opacity="0.26" filter={`url(#${uid}-soft)`} />
            {renderWoodLampBase(uid, 200, 224, 58, 22, true, '#ff9d42')}
            {/* Sculpted artisan fluted lotus / flame salt lamp */}
            <path
              d="M200,48 C248,92 272,144 254,224 Q200,234 146,224 C128,144 152,92 200,48 Z"
              fill={`url(#${uid}-lamp)`}
              stroke="#ffd48a"
              strokeWidth="0.8"
              strokeOpacity="0.45"
            />
            {/* Deep outer petal shadows */}
            <path d="M200,48 C154,96 138,148 152,224 L168,226 C158,156 168,104 200,48 Z" fill="#9c2c08" opacity="0.42" />
            <path d="M200,48 C246,96 262,148 248,224 L232,226 C242,156 232,104 200,48 Z" fill="#822205" opacity="0.52" />
            {/* Hot inner glow core */}
            <ellipse cx="200" cy="164" rx="30" ry="50" fill="#fff6d1" opacity="0.58" filter={`url(#${uid}-soft)`} />
            {/* Graceful overlapping carved spiral flame ribs */}
            <path d="M200,50 C166,108 154,166 164,226" fill="none" stroke="#8f2706" strokeWidth="2.4" opacity="0.55" />
            <path d="M200,50 C169,108 157,166 167,226" fill="none" stroke="#fff0bd" strokeWidth="1.1" opacity="0.5" />
            <path d="M200,50 C184,112 180,168 184,228" fill="none" stroke="#a6310a" strokeWidth="1.8" opacity="0.42" />
            <path d="M200,50 C200,114 200,170 200,229" fill="none" stroke="#fff7d6" strokeWidth="2.4" opacity="0.65" />
            <path d="M200,50 C216,112 220,168 216,228" fill="none" stroke="#992b07" strokeWidth="1.8" opacity="0.46" />
            <path d="M200,50 C234,108 246,166 236,226" fill="none" stroke="#7d2004" strokeWidth="2.4" opacity="0.58" />
            {/* Subtle carved lotus petal tips around lower base */}
            <path d="M148,202 Q164,186 180,206 Q200,184 220,206 Q236,186 252,202" fill="none" stroke="#fff2c4" strokeWidth="1.2" opacity="0.42" />
          </g>
        );

      case 'lamp-tealight-holders':
        return (
          <g>
            {/* Three soft overlapping pools of warm candlelight */}
            <circle cx="118" cy="148" r="68" fill={`url(#${uid}-halo)`} opacity="0.72" />
            <circle cx="200" cy="126" r="88" fill={`url(#${uid}-halo)`} opacity="0.95" />
            <circle cx="282" cy="158" r="64" fill={`url(#${uid}-halo)`} opacity="0.72" />
            <ellipse cx="200" cy="240" rx="150" ry="18" fill="#ff8f66" opacity="0.26" filter={`url(#${uid}-soft)`} />
            {[
              { x: 118, top: 158, h: 74, w: 34 },
              { x: 200, top: 130, h: 106, w: 42 },
              { x: 282, top: 168, h: 64, w: 32 },
            ].map((t, idx) => (
              <g key={idx}>
                {/* Contact shadow under holder */}
                <ellipse cx={t.x} cy={t.top + t.h + 4} rx={t.w + 7} ry={8} fill="#000" opacity="0.6" filter={`url(#${uid}-soft-xs)`} />
                {/* Candle flame soft halo */}
                <circle cx={t.x} cy={t.top - 14} r="18" fill="#ffd166" opacity="0.32" filter={`url(#${uid}-soft-xs)`} />
                {/* Rough-hewn natural salt votive body */}
                <path
                  d={`M${t.x - t.w},${t.top}
                     L${t.x - t.w - 5},${t.top + t.h * 0.48}
                     L${t.x - t.w - 2},${t.top + t.h}
                     Q${t.x},${t.top + t.h + 11} ${t.x + t.w + 2},${t.top + t.h}
                     L${t.x + t.w + 5},${t.top + t.h * 0.52}
                     L${t.x + t.w},${t.top} Z`}
                  fill={`url(#${uid}-lamp)`}
                />
                {/* Craggy vertical side shading */}
                <path
                  d={`M${t.x + t.w * 0.25},${t.top + 4} L${t.x + t.w},${t.top} L${t.x + t.w + 5},${t.top + t.h * 0.52} L${t.x + t.w + 2},${t.top + t.h} L${t.x + t.w * 0.3},${t.top + t.h + 4} Z`}
                  fill="#781c10"
                  opacity="0.46"
                />
                <path
                  d={`M${t.x - t.w * 0.45},${t.top + 8} Q${t.x},${t.top + t.h * 0.55} ${t.x + t.w * 0.35},${t.top + 8}`}
                  fill="#fff1d6"
                  opacity="0.44"
                  filter={`url(#${uid}-soft-xs)`}
                />
                {/* Mineral rim texture & recessed tea-light socket */}
                <ellipse cx={t.x} cy={t.top} rx={t.w} ry={9.5} fill="#ffcfb3" stroke="#e07052" strokeWidth="0.7" />
                <ellipse cx={t.x} cy={t.top + 0.5} rx={t.w * 0.54} ry={5.2} fill="#cbd5e1" opacity="0.55" />
                <ellipse cx={t.x} cy={t.top + 1} rx={t.w * 0.46} ry={4.2} fill="#ff9f40" />
                {/* Wick */}
                <line x1={t.x} y1={t.top + 1} x2={t.x} y2={t.top - 4} stroke="#1f140e" strokeWidth="1.3" />
                {/* Realistic multi-layer teardrop flame */}
                <path
                  d={`M${t.x},${t.top - 30} C${t.x + 9},${t.top - 14} ${t.x + 7},${t.top - 4} ${t.x},${t.top - 2} C${t.x - 7},${t.top - 4} ${t.x - 9},${t.top - 14} ${t.x},${t.top - 30} Z`}
                  fill="#ffae2b"
                />
                <path
                  d={`M${t.x},${t.top - 22} C${t.x + 5},${t.top - 11} ${t.x + 4},${t.top - 4} ${t.x},${t.top - 3} C${t.x - 4},${t.top - 4} ${t.x - 5},${t.top - 11} ${t.x},${t.top - 22} Z`}
                  fill="#fff8d6"
                />
                <ellipse cx={t.x} cy={t.top - 6} rx="2.1" ry="3.2" fill="#ffffff" />
              </g>
            ))}
          </g>
        );

      case 'decor-rock-sculpture':
        return (
          <g>
            {renderStudioShadow(200, 240, 140, 17, 1)}
            {/* Architectural travertine stone plinth */}
            <rect x="68" y="216" width="264" height="24" rx="2" fill="#cfc8bf" stroke="#b0a79d" strokeWidth="0.9" />
            <rect x="68" y="216" width="264" height="7" rx="1" fill="#e8e3dc" />
            <line x1="88" y1="229" x2="176" y2="229" stroke="#a69c91" strokeWidth="1" opacity="0.45" />
            <line x1="228" y1="233" x2="312" y2="233" stroke="#a69c91" strokeWidth="1" opacity="0.38" />
            {/* Object contact shadows on plinth */}
            <ellipse cx="148" cy="218" rx="34" ry="5" fill="#70685f" opacity="0.38" filter={`url(#${uid}-soft-xs)`} />
            <ellipse cx="236" cy="218" rx="38" ry="5" fill="#70685f" opacity="0.35" filter={`url(#${uid}-soft-xs)`} />
            <ellipse cx="294" cy="218" rx="22" ry="4" fill="#70685f" opacity="0.4" filter={`url(#${uid}-soft-xs)`} />
            {/* Carved faceted rose-pink salt obelisk */}
            <polygon points="148,58 130,92 152,96" fill={p.light} />
            <polygon points="148,58 152,96 168,90" fill={p.mid} />
            <polygon points="130,92 152,96 154,218 118,218" fill={`url(#${uid}-body)`} stroke={p.dark} strokeWidth="0.6" />
            <polygon points="152,96 168,90 180,218 154,218" fill={p.dark} stroke={p.deep} strokeWidth="0.5" />
            <path d="M124,158 L153,164 L174,154" fill="none" stroke="#ffffff" strokeWidth="2.2" opacity="0.45" />
            <line x1="152" y1="96" x2="154" y2="218" stroke="#ffffff" strokeWidth="1.2" opacity="0.65" />
            {/* Raw snow-white halite crystal cluster */}
            <polygon points="194,218 208,118 242,92 276,128 268,218" fill="#eef5fb" stroke="#9eb4c7" strokeWidth="0.9" />
            <polygon points="208,118 242,92 238,166 200,178" fill="#ffffff" />
            <polygon points="242,92 276,128 268,218 238,166" fill="#c7d8e6" opacity="0.78" />
            <line x1="208" y1="118" x2="238" y2="166" stroke="#ffffff" strokeWidth="1.2" opacity="0.85" />
            {/* Polished pink salt display sphere */}
            <circle cx="294" cy="193" r="25" fill={`url(#${uid}-body)`} stroke={p.dark} strokeWidth="0.6" />
            <ellipse cx="284" cy="182" rx="8" ry="5" transform="rotate(-32 284 182)" fill="#ffffff" opacity="0.58" />
          </g>
        );

      // =====================================================
      // CATEGORY F: SPA, WELLNESS & SPECIALTY SALT
      // =====================================================
      case 'spa-bath-crystals':
        return (
          <g>
            {renderStudioShadow(192, 240, 126, 18, 0.95)}
            {/* Subtle botanical eucalyptus sprig behind bowl */}
            <g opacity="0.86">
              <path d="M78,218 Q114,148 152,88" fill="none" stroke="#4f7259" strokeWidth="2.4" strokeLinecap="round" />
              {[
                { cx: 102, cy: 174, rot: -48, rx: 17, ry: 9, c: '#7fa48a' },
                { cx: 120, cy: 146, rot: -32, rx: 15, ry: 8.5, c: '#6e9479' },
                { cx: 140, cy: 120, rot: 22, rx: 14, ry: 7.5, c: '#8ab096' },
                { cx: 118, cy: 186, rot: 18, rx: 14, ry: 7.5, c: '#5f846a' },
              ].map((leaf, i) => (
                <g key={i} transform={`translate(${leaf.cx},${leaf.cy}) rotate(${leaf.rot})`}>
                  <ellipse rx={leaf.rx} ry={leaf.ry} fill={leaf.c} />
                  <line x1={-leaf.rx * 0.8} y1="0" x2={leaf.rx * 0.8} y2="0" stroke="#b9d4c0" strokeWidth="0.7" opacity="0.65" />
                </g>
              ))}
            </g>
            {/* Folded textured linen spa towel */}
            <g>
              <rect x="234" y="206" width="110" height="32" rx="11" fill="#dfd7cc" stroke="#c4b9aa" strokeWidth="0.9" />
              <rect x="238" y="196" width="102" height="18" rx="9" fill="#f1ece3" stroke="#d5cbbe" strokeWidth="0.8" />
              <line x1="250" y1="222" x2="330" y2="222" stroke="#c7bcae" strokeWidth="1" strokeDasharray="3 3" opacity="0.7" />
            </g>
            {/* Glistening heaped rose bath salt crystals */}
            <path d="M108,174 Q146,112 192,108 Q238,112 276,174 Z" fill={p.mid} opacity="0.45" />
            {grains
              .slice(0, 44)
              .map((g, i) => {
                const cx = 114 + g.x * 156;
                const dist = Math.abs(cx - 192) / 78;
                const topY = 108 + dist * dist * 58;
                const cy = topY + g.y * Math.max(8, 178 - topY);
                const s = 6.5 + g.r * 7.5;
                return { g, i, cx, cy, s };
              })
              .sort((a, b) => a.cy - b.cy)
              .map(({ g, i, cx, cy, s }) =>
                renderCrystalFacet(i, cx, cy, s, g.rot, shadeColor(g.shade), '#ffffff', p.deep, p.light, 0.96, i % 4 === 0)
              )}
            {/* Warm turned bamboo spa bowl */}
            <path d="M150,236 L156,245 Q192,250 228,245 L234,236 Z" fill="#8b6239" />
            <path
              d="M98,172 C104,222 140,242 192,243 C244,242 280,222 286,172 Q192,188 98,172 Z"
              fill={`url(#${uid}-bamboo)`}
              stroke="#9a6f44"
              strokeWidth="0.9"
            />
            <path d="M112,182 C116,210 132,226 148,233 C136,218 126,202 124,183 Z" fill="#f7dec2" opacity="0.45" />
            <path d="M102,174 Q192,189 282,174" fill="none" stroke="#efd1b0" strokeWidth="2" opacity="0.85" />
          </g>
        );

      case 'spa-scrub-jar':
        return (
          <g>
            {renderStudioShadow(184, 240, 88, 16, 1)}
            {renderStudioShadow(286, 232, 46, 10, 0.8)}
            {/* Angled natural bamboo lid resting right */}
            <g transform="translate(286, 206) rotate(14)">
              <ellipse cx="0" cy="24" rx="46" ry="11.5" fill="#8e653a" />
              <rect x="-46" y="6" width="92" height="18" fill={`url(#${uid}-bamboo)`} />
              <ellipse cx="0" cy="6" rx="46" ry="11.5" fill="#e5c29a" stroke="#b88c5e" strokeWidth="0.8" />
            </g>
            {/* Bamboo cosmetic spatula standing inside jar */}
            <g transform="translate(220, 78) rotate(24)">
              <rect x="0" y="0" width="13" height="70" rx="6.5" fill="#c69868" stroke="#996f43" strokeWidth="0.7" />
              <rect x="2.5" y="4" width="4" height="58" rx="2" fill="#e8c8a2" opacity="0.55" />
            </g>
            {/* Clear frosted glass apothecary jar */}
            <path
              d="M106,134 L106,220 C106,238 140,244 184,244 C228,244 262,238 262,220 L262,134 Z"
              fill="#ffffff"
              fillOpacity="0.62"
              stroke="#b8c4d0"
              strokeWidth="1.5"
            />
            {/* Moist blush-rose exfoliating scrub salt fill */}
            <path
              d="M112,146 L112,216 C112,232 142,237 184,237 C226,237 256,232 256,216 L256,146 Z"
              fill={`url(#${uid}-body)`}
            />
            {/* Swirled top scrub surface */}
            <ellipse cx="184" cy="144" rx="72" ry="19" fill={p.light} stroke={p.mid} strokeWidth="0.9" />
            <path d="M134,144 Q162,128 192,140 Q218,150 240,138" fill="none" stroke={p.primary} strokeWidth="4" opacity="0.55" />
            {grains.slice(0, 56).map((g, i) => (
              <circle
                key={i}
                cx={122 + g.x * 124}
                cy={131 + g.y * 26}
                r={0.9 + g.r * 1.5}
                fill={g.shade === 0 ? '#ffffff' : shadeColor(g.shade)}
                opacity={0.72}
              />
            ))}
            {/* Glass jar rim & soft vertical reflection */}
            <ellipse cx="184" cy="134" rx="78" ry="20" fill="none" stroke="#e2e8f0" strokeWidth="3.5" />
            <rect x="114" y="148" width="11" height="78" rx="5.5" fill="#ffffff" opacity="0.5" />
            {/* Minimalist matte apothecary label band */}
            <rect x="128" y="175" width="112" height="39" rx="3" fill="#fffdfc" fillOpacity="0.92" stroke="#e2d9d6" strokeWidth="0.8" />
            <line x1="152" y1="189" x2="216" y2="189" stroke="#64748b" strokeWidth="2" />
            <line x1="164" y1="199" x2="204" y2="199" stroke="#cbd5e1" strokeWidth="1.5" />
          </g>
        );

      case 'spa-massage-pebbles':
        return (
          <g>
            {renderStudioShadow(196, 238, 108, 18, 1)}
            {renderStudioShadow(296, 236, 40, 9, 0.85)}
            {renderStudioShadow(98, 236, 32, 8, 0.75)}
            {/* Balanced zen cairn of smoothly tumbled pink salt hot-stone massage pebbles */}
            {/* Bottom hero stone */}
            <ellipse cx="196" cy="212" rx="82" ry="28" fill={`url(#${uid}-pebble)`} stroke={p.dark} strokeWidth="0.7" />
            <path d="M128,214 Q196,200 264,218" fill="none" stroke={p.vein} strokeWidth="3.5" opacity="0.34" />
            <ellipse cx="168" cy="197" rx="34" ry="8.5" transform="rotate(-10 168 197)" fill="#ffffff" opacity="0.46" />
            {/* Inter-stone contact shadow */}
            <ellipse cx="194" cy="189" rx="52" ry="9" fill={p.deep} opacity="0.32" filter={`url(#${uid}-soft-xs)`} />
            {/* Middle stone */}
            <ellipse cx="194" cy="168" rx="62" ry="23" fill={`url(#${uid}-pebble)`} stroke={p.dark} strokeWidth="0.7" />
            <path d="M144,170 Q196,158 244,174" fill="none" stroke={p.vein} strokeWidth="2.8" opacity="0.36" />
            <ellipse cx="172" cy="156" rx="26" ry="7" transform="rotate(-12 172 156)" fill="#ffffff" opacity="0.52" />
            {/* Inter-stone contact shadow */}
            <ellipse cx="202" cy="149" rx="34" ry="6.5" fill={p.deep} opacity="0.32" filter={`url(#${uid}-soft-xs)`} />
            {/* Top stone */}
            <ellipse cx="202" cy="131" rx="44" ry="18" fill={`url(#${uid}-pebble)`} stroke={p.dark} strokeWidth="0.7" />
            <ellipse cx="186" cy="122" rx="18" ry="5" transform="rotate(-14 186 122)" fill="#ffffff" opacity="0.6" />
            {/* Companion oval pebbles */}
            <ellipse cx="296" cy="222" rx="36" ry="15" fill={`url(#${uid}-pebble)`} stroke={p.dark} strokeWidth="0.6" />
            <ellipse cx="284" cy="215" rx="14" ry="4" transform="rotate(-12 284 215)" fill="#ffffff" opacity="0.52" />
            <ellipse cx="98" cy="224" rx="28" ry="12" fill={`url(#${uid}-pebble)`} stroke={p.dark} strokeWidth="0.6" />
            <ellipse cx="89" cy="218" rx="11" ry="3.2" transform="rotate(-12 89 218)" fill="#ffffff" opacity="0.5" />
          </g>
        );

      case 'specialty-cooking-slab':
        return (
          <g>
            {renderStudioShadow(200, 236, 154, 20, 1.15)}
            {/* Curved brushed steel tray side handles */}
            <path d="M52,194 L38,194 C31,194 30,185 37,181 L58,178" fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
            <path d="M52,193 L38,193 C33,193 32,187 37,183" fill="none" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M346,136 L360,136 C367,136 367,145 360,149 L342,152" fill="none" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
            {/* Dark brushed steel holding tray */}
            <polygon points="48,194 124,132 352,132 276,194" fill="#334155" />
            <polygon points="48,194 276,194 276,216 48,216" fill="#1e293b" />
            <polygon points="276,194 352,132 352,154 276,216" fill="#0f172a" />
            {/* Thick sawn chef-grade pink salt grilling slab */}
            <polygon points="58,178 130,118 342,118 270,178" fill={`url(#${uid}-slab)`} stroke={p.mid} strokeWidth="0.9" />
            <polygon points="58,178 270,178 270,202 58,202" fill={p.primary} stroke={p.dark} strokeWidth="0.8" />
            <polygon points="270,178 342,118 342,142 270,202" fill={p.dark} stroke={p.deep} strokeWidth="0.8" />
            {/* Rich translucent Khewra marbling veins across polished top surface */}
            <clipPath id={`${uid}-slb`}>
              <polygon points="58,178 130,118 342,118 270,178" />
            </clipPath>
            <g clipPath={`url(#${uid}-slb)`}>
              <path d="M72,162 Q158,136 276,124" fill="none" stroke={p.mid} strokeWidth="8" opacity="0.32" filter={`url(#${uid}-soft-xs)`} />
              <path d="M96,174 Q182,148 312,132" fill="none" stroke={p.primary} strokeWidth="6" opacity="0.48" />
              <path d="M122,176 Q216,158 330,136" fill="none" stroke="#ffffff" strokeWidth="4" opacity="0.72" />
              <path d="M156,122 Q204,146 244,178" fill="none" stroke="#ffffff" strokeWidth="2.2" opacity="0.48" />
            </g>
            {/* Vertical edge marbling & crisp chamfer highlight */}
            <path d="M92,190 Q176,184 252,194" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.42" />
            <line x1="58" y1="178" x2="270" y2="178" stroke="#ffffff" strokeWidth="1.5" opacity="0.82" />
            <line x1="270" y1="178" x2="342" y2="118" stroke="#ffffff" strokeWidth="1.1" opacity="0.58" />
          </g>
        );

      case 'specialty-wall-brick':
        return (
          <g>
            {/* Warm backlit LED halotherapy wall glow */}
            <rect x="30" y="48" width="340" height="202" rx="14" fill={`url(#${uid}-halo)`} opacity="0.98" />
            <rect x="44" y="62" width="312" height="174" rx="8" fill="#ffb88c" opacity="0.35" filter={`url(#${uid}-soft)`} />
            {/* Dark architectural timber/aluminum recess frame */}
            <rect x="46" y="64" width="308" height="170" rx="5" fill="#1e0d0a" stroke="#47231b" strokeWidth="2" />
            {/* Glowing LED mortar diffusion bed */}
            <rect x="52" y="70" width="296" height="158" rx="3" fill="#ffe0c2" opacity="0.72" />
            {/* Running-bond backlit translucent pink salt bricks */}
            <clipPath id={`${uid}-wall`}>
              <rect x="52" y="70" width="296" height="158" rx="2" />
            </clipPath>
            <g clipPath={`url(#${uid}-wall)`}>
              {[0, 1, 2, 3].map((row) =>
                [0, 1, 2, 3, 4].map((col) => {
                  const offset = row % 2 === 1 ? -36 : 0;
                  const bx = 54 + col * 74 + offset;
                  const by = 72 + row * 39;
                  const bw = 70;
                  const bh = 35;
                  const v = (row * 3 + col * 2) % 4;
                  const fill =
                    v === 0 ? '#ff9675' : v === 1 ? '#ffb68f' : v === 2 ? '#eb6d52' : '#ffa582';
                  return (
                    <g key={`${row}-${col}`}>
                      <rect x={bx} y={by} width={bw} height={bh} rx="2" fill={fill} stroke="#fff0de" strokeWidth="0.9" strokeOpacity="0.6" />
                      {/* Warm internal center translucency */}
                      <ellipse cx={bx + bw / 2} cy={by + bh / 2} rx={bw * 0.36} ry={bh * 0.32} fill="#fff3e0" opacity="0.35" />
                      {/* Natural mineral vein across brick */}
                      <path
                        d={`M${bx + 4},${by + 10 + (v * 4)} Q${bx + bw * 0.5},${by + 24 - v * 3} ${bx + bw - 4},${by + 14 + v * 2}`}
                        fill="none"
                        stroke={v % 2 === 0 ? '#fff5e8' : '#9c2d19'}
                        strokeWidth="1.8"
                        opacity="0.28"
                      />
                      {/* Top chamfer sheen */}
                      <rect x={bx + 2} y={by + 2} width={bw - 4} height="5" rx="1" fill="#ffffff" opacity="0.24" />
                    </g>
                  );
                })
              )}
            </g>
          </g>
        );

      case 'specialty-industrial-bulk':
      default:
        return (
          <g>
            {renderStudioShadow(156, 240, 78, 16, 1.05)}
            {renderStudioShadow(272, 239, 70, 14, 0.95)}
            {/* Heavy-duty woven PP / FIBC 1000 kg industrial bulk bag */}
            <g>
              {/* Four reinforced lifting loops */}
              <path d="M108,104 C102,72 118,68 128,74 C136,78 136,92 134,104" fill="none" stroke="#334155" strokeWidth="6.5" strokeLinecap="round" />
              <path d="M178,104 C176,90 176,78 184,74 C194,68 210,72 204,104" fill="none" stroke="#334155" strokeWidth="6.5" strokeLinecap="round" />
              {/* Bulging filled woven sack body */}
              <path
                d="M104,102 C92,148 92,196 102,232 C108,240 204,240 210,232 C220,196 220,148 208,102 Z"
                fill={`url(#${uid}-ceramic)`}
                stroke="#94a3b8"
                strokeWidth="1.5"
              />
              {/* Soft vertical fabric side shadows */}
              <path d="M104,102 C92,148 92,196 102,232 L116,235 C108,196 108,148 116,102 Z" fill="#cbd5e1" opacity="0.55" />
              <path d="M208,102 C220,148 220,196 210,232 L192,235 C202,196 202,148 194,102 Z" fill="#94a3b8" opacity="0.38" />
              {/* Subtle woven PP fabric bands */}
              <path d="M98,136 Q156,142 214,136" fill="none" stroke="#cbd5e1" strokeWidth="1" opacity="0.7" />
              <path d="M96,174 Q156,180 216,174" fill="none" stroke="#cbd5e1" strokeWidth="1" opacity="0.7" />
              <path d="M99,210 Q156,216 213,210" fill="none" stroke="#cbd5e1" strokeWidth="1" opacity="0.7" />
              {/* Open top duffle showing mixed white-pink rock salt */}
              <ellipse cx="156" cy="102" rx="52" ry="12" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.4" />
              <ellipse cx="156" cy="101" rx="42" ry="8" fill="#f1e4e0" />
              {/* Clean industrial stencil panel */}
              <rect x="114" y="148" width="84" height="40" rx="4" fill="#0f172a" opacity="0.06" stroke="#94a3b8" strokeWidth="0.6" />
              <text x="156" y="165" textAnchor="middle" fontSize="9.5" fontWeight="700" fontFamily="monospace" fill="#1e293b">
                FIBC · 1000 KG
              </text>
              <text x="156" y="179" textAnchor="middle" fontSize="7.8" fontFamily="monospace" fill="#475569">
                INDUSTRIAL GRADE
              </text>
            </g>
            {/* Mound of coarse unrefined white & pink industrial rock salt */}
            <path d="M206,236 Q244,174 276,166 Q308,174 338,236 Q272,248 206,236 Z" fill="#d5cbc8" opacity="0.65" />
            {grains
              .slice(0, 44)
              .map((g, i) => {
                const cx = 214 + g.x * 116;
                const dist = Math.abs(cx - 272) / 58;
                const topY = 166 + dist * dist * 58;
                const cy = topY + g.y * Math.max(8, 238 - topY);
                const s = 6.5 + g.r * 7.5;
                return { g, i, cx, cy, s };
              })
              .sort((a, b) => a.cy - b.cy)
              .map(({ g, i, cx, cy, s }) => {
                const c = g.shade === 0 ? '#f8fafc' : g.shade === 1 ? '#f2c4ba' : g.shade === 2 ? '#dce3eb' : '#d2b0a9';
                return renderCrystalFacet(i, cx, cy, s, g.rot, c, '#ffffff', '#8c7e7b', '#8793a0', 0.96, i % 6 === 0);
              })}
          </g>
        );
    }
  };

  return (
    <div
      className={`relative w-full h-full overflow-hidden select-none ${className}`}
      aria-label={`${item.name} visual illustration`}
    >
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full block"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label={`${item.name} (${item.id})`}
      >
        <defs>
          {/* Smooth studio cyclorama backdrop */}
          <radialGradient id={`${uid}-bg`} cx="50%" cy="32%" r="78%">
            <stop offset="0%" stopColor={p.bgTop} />
            <stop offset="56%" stopColor={p.bgMid} />
            <stop offset="100%" stopColor={p.bgBottom} />
          </radialGradient>

          {/* Soft tabletop sweep gradient */}
          <linearGradient id={`${uid}-floor`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={p.floorTop} stopOpacity="0" />
            <stop offset="22%" stopColor={p.floorTop} stopOpacity={p.isDarkBackdrop ? '0.88' : '0.85'} />
            <stop offset="100%" stopColor={p.floorBottom} stopOpacity="1" />
          </linearGradient>

          {/* Standard mineral body shading */}
          <linearGradient id={`${uid}-body`} x1="0.16" y1="0.08" x2="0.86" y2="0.94">
            <stop offset="0%" stopColor={p.light} />
            <stop offset="38%" stopColor={p.primary} />
            <stop offset="76%" stopColor={p.mid} />
            <stop offset="100%" stopColor={p.dark} />
          </linearGradient>

          {/* Soft directional mound shading */}
          <linearGradient id={`${uid}-mound`} x1="0.18" y1="0.12" x2="0.88" y2="0.88">
            <stop offset="0%" stopColor={p.light} />
            <stop offset="46%" stopColor={p.primary} />
            <stop offset="80%" stopColor={p.mid} />
            <stop offset="100%" stopColor={p.dark} />
          </linearGradient>

          {/* Cylindrical radial horizontal shading */}
          <linearGradient id={`${uid}-horiz`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={p.dark} />
            <stop offset="24%" stopColor={p.light} />
            <stop offset="58%" stopColor={p.primary} />
            <stop offset="84%" stopColor={p.mid} />
            <stop offset="100%" stopColor={p.deep} />
          </linearGradient>

          {/* Glowing salt lamp subsurface scattering gradient */}
          <radialGradient id={`${uid}-lamp`} cx="48%" cy="60%" r="58%">
            <stop offset="0%" stopColor={p.highlight} />
            <stop offset="26%" stopColor={p.accent} />
            <stop offset="58%" stopColor={p.primary} />
            <stop offset="85%" stopColor={p.mid} />
            <stop offset="100%" stopColor={p.dark} />
          </radialGradient>

          {/* Pigeon lamp radial subsurface glow centered inside proud chest */}
          <radialGradient id={`${uid}-pigeon`} cx="38%" cy="66%" r="64%">
            <stop offset="0%" stopColor="#fffef2" />
            <stop offset="24%" stopColor="#ffe082" />
            <stop offset="52%" stopColor="#ff9f38" />
            <stop offset="80%" stopColor="#de5a14" />
            <stop offset="100%" stopColor="#942b06" />
          </radialGradient>

          {/* Sphere lamp radial glow */}
          <radialGradient id={`${uid}-sphere`} cx="44%" cy="46%" r="58%">
            <stop offset="0%" stopColor="#fff9f0" />
            <stop offset="28%" stopColor="#ffc8a8" />
            <stop offset="60%" stopColor="#ff7c57" />
            <stop offset="88%" stopColor="#c93c22" />
            <stop offset="100%" stopColor="#7a1b0e" />
          </radialGradient>

          {/* Atmospheric lamp halo */}
          <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={p.primary} stopOpacity="0.62" />
            <stop offset="38%" stopColor={p.mid} stopOpacity="0.28" />
            <stop offset="72%" stopColor={p.dark} stopOpacity="0.08" />
            <stop offset="100%" stopColor={p.bgBottom} stopOpacity="0" />
          </radialGradient>

          {/* Turned hardwood base gradient */}
          <linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#1f0f07" />
            <stop offset="26%" stopColor="#5e341c" />
            <stop offset="56%" stopColor="#422211" />
            <stop offset="84%" stopColor="#291409" />
            <stop offset="100%" stopColor="#160a04" />
          </linearGradient>

          {/* Glazed white porcelain / woven bag gradient */}
          <linearGradient id={`${uid}-ceramic`} x1="0" y1="0" x2="1" y2="0.2">
            <stop offset="0%" stopColor="#e6e2e0" />
            <stop offset="28%" stopColor="#ffffff" />
            <stop offset="68%" stopColor="#f5f3f2" />
            <stop offset="100%" stopColor="#d2cbca" />
          </linearGradient>

          {/* Warm bamboo wood gradient */}
          <linearGradient id={`${uid}-bamboo`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#9c7043" />
            <stop offset="28%" stopColor="#e2bd93" />
            <stop offset="62%" stopColor="#c79a6b" />
            <stop offset="100%" stopColor="#855c33" />
          </linearGradient>

          {/* Brushed stainless steel & matte charcoal cap */}
          <linearGradient id={`${uid}-steel`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#64748b" />
            <stop offset="28%" stopColor="#e2e8f0" />
            <stop offset="56%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
          <linearGradient id={`${uid}-cap`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#0f172a" />
            <stop offset="26%" stopColor="#334155" />
            <stop offset="66%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#090d16" />
          </linearGradient>

          {/* Optical halite cube gradients */}
          <linearGradient id={`${uid}-ice-l`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f2f8fd" />
            <stop offset="100%" stopColor="#d2e3f2" />
          </linearGradient>
          <linearGradient id={`${uid}-ice-r`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#cde0ef" />
            <stop offset="100%" stopColor="#a6c1d8" />
          </linearGradient>

          {/* Smooth satin massage pebble gradient */}
          <radialGradient id={`${uid}-pebble`} cx="36%" cy="30%" r="72%">
            <stop offset="0%" stopColor={p.light} />
            <stop offset="44%" stopColor={p.primary} />
            <stop offset="80%" stopColor={p.mid} />
            <stop offset="100%" stopColor={p.dark} />
          </radialGradient>

          {/* Polished cooking slab top gradient */}
          <linearGradient id={`${uid}-slab`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor={p.accent} />
            <stop offset="48%" stopColor={p.light} />
            <stop offset="100%" stopColor={p.primary} />
          </linearGradient>

          {/* Soft studio blur filters */}
          <filter id={`${uid}-soft-xs`} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
          <filter id={`${uid}-soft`} x="-35%" y="-35%" width="170%" height="170%">
            <feGaussianBlur stdDeviation="7.5" />
          </filter>
          <filter id={`${uid}-bloom`} x="-45%" y="-45%" width="190%" height="190%">
            <feGaussianBlur stdDeviation="16" />
          </filter>

          {/* Subtle crystalline mineral noise texture for powder mounds */}
          <filter id={`${uid}-grain`} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" result="noise" />
            <feColorMatrix type="saturate" values="0" in="noise" result="gray" />
            <feComponentTransfer in="gray">
              <feFuncA type="linear" slope="0.28" />
            </feComponentTransfer>
          </filter>
        </defs>

        {/* Studio cyclorama backdrop */}
        <rect x="0" y="0" width="400" height="300" fill={`url(#${uid}-bg)`} />

        {/* Feathered studio tabletop floor plane */}
        <rect x="0" y="198" width="400" height="102" fill={`url(#${uid}-floor)`} />

        {/* Overhead softbox key-light reflection for daylight items */}
        {!p.isDarkBackdrop && (
          <ellipse cx="184" cy="24" rx="190" ry="56" fill="#ffffff" opacity="0.46" />
        )}

        {/* Item-specific handcrafted artwork */}
        {renderShape()}

        {/* Subtle bottom vignette scrim for crisp SKU / grain legibility */}
        {size !== 'thumb' && (
          <rect
            x="0"
            y="264"
            width="400"
            height="36"
            fill={p.isDarkBackdrop ? '#080403' : p.floorBottom}
            opacity={p.isDarkBackdrop ? 0.5 : 0.35}
          />
        )}
      </svg>

      {/* Subtle corner grain metadata on detail/card views */}
      {size !== 'thumb' && (
        <div
          className={`absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-medium pointer-events-none ${
            p.isDarkBackdrop ? 'text-amber-100/85' : 'text-slate-700/90'
          }`}
        >
          <span className="font-mono tracking-tight tabular-nums">{item.id}</span>
          <span className="truncate ml-3">{item.grainDetail}</span>
        </div>
      )}
    </div>
  );
};
