import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import type { ToolEngineProps } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/format';

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return { r: 56, g: 189, b: 248 };
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

export function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((x) => clamp(Math.round(x), 0, 255).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const hn = (((h % 360) + 360) % 360) / 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;
  if (sn === 0) {
    const v = Math.round(ln * 255);
    return { r: v, g: v, b: v };
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = ln < 0.5 ? ln * (1 + sn) : ln + sn - ln * sn;
  const p = 2 * ln - q;
  return {
    r: Math.round(hue2rgb(p, q, hn + 1 / 3) * 255),
    g: Math.round(hue2rgb(p, q, hn) * 255),
    b: Math.round(hue2rgb(p, q, hn - 1 / 3) * 255),
  };
}

export function relativeLuminance(r: number, g: number, b: number): number {
  const [rs, gs, bs] = [r, g, b].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function contrastRatio(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  const l1 = relativeLuminance(rgb1.r, rgb1.g, rgb1.b);
  const l2 = relativeLuminance(rgb2.r, rgb2.g, rgb2.b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const CSS_NAMED_COLORS: Record<string, string> = {
  coral: '#FF7F50',
  slateblue: '#6A5ACD',
  teal: '#008080',
  crimson: '#DC143C',
  dodgerblue: '#1E90FF',
  mediumseagreen: '#3CB371',
  rebeccapurple: '#663399',
  goldenrod: '#DAA520',
  tomato: '#FF6347',
  indigo: '#4B0082',
  cyan: '#00FFFF',
  gold: '#FFD700',
};

export interface CssGenParams {
  hex: string;
  bgHex: string;
  paramA: number;
  paramB: number;
  paramC: number;
  paramD: number;
  direction: 'up' | 'down' | 'left' | 'right' | 'row' | 'column';
  align: 'center' | 'space-between' | 'flex-start' | 'flex-end';
}

export function buildCssPresetOutput(preset: string, p: CssGenParams): string {
  const rgb = hexToRgb(p.hex);
  switch (preset) {
    case 'css-linear-gradient':
      return `background: linear-gradient(${p.paramA}deg, ${p.hex}, ${p.bgHex});`;
    case 'css-radial-gradient':
      return `background: radial-gradient(circle at center, ${p.hex} ${clamp(p.paramB, 0, 100)}%, ${p.bgHex} 100%);`;
    case 'css-border-radius':
      return `border-radius: ${p.paramD}px ${p.paramB}px ${p.paramC}px ${p.paramA}px;`;
    case 'css-glassmorphism': {
      const alpha = (clamp(p.paramB, 4, 60) / 100).toFixed(2);
      return `background: rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha});\nbackdrop-filter: blur(${p.paramC}px);\n-webkit-backdrop-filter: blur(${p.paramC}px);\nborder: 1px solid rgba(255, 255, 255, 0.14);\nborder-radius: ${p.paramD}px;`;
    }
    case 'css-text-shadow':
      return `text-shadow: ${p.paramA}px ${p.paramB}px ${p.paramC}px ${p.hex};`;
    case 'css-aspect-ratio-box': {
      const w = Math.max(1, p.paramA);
      const h = Math.max(1, p.paramB);
      const pct = ((h / w) * 100).toFixed(2);
      return `.aspect-box {\n  aspect-ratio: ${w} / ${h};\n  width: 100%;\n}\n\n/* Legacy padding fallback */\n.aspect-box-legacy {\n  position: relative;\n  width: 100%;\n  padding-bottom: ${pct}%;\n}`;
    }
    case 'css-triangle-gen': {
      const sz = clamp(p.paramC, 8, 80);
      if (p.direction === 'down') {
        return `width: 0;\nheight: 0;\nborder-left: ${sz}px solid transparent;\nborder-right: ${sz}px solid transparent;\nborder-top: ${Math.round(sz * 1.4)}px solid ${p.hex};`;
      }
      if (p.direction === 'left') {
        return `width: 0;\nheight: 0;\nborder-top: ${sz}px solid transparent;\nborder-bottom: ${sz}px solid transparent;\nborder-right: ${Math.round(sz * 1.4)}px solid ${p.hex};`;
      }
      if (p.direction === 'right') {
        return `width: 0;\nheight: 0;\nborder-top: ${sz}px solid transparent;\nborder-bottom: ${sz}px solid transparent;\nborder-left: ${Math.round(sz * 1.4)}px solid ${p.hex};`;
      }
      return `width: 0;\nheight: 0;\nborder-left: ${sz}px solid transparent;\nborder-right: ${sz}px solid transparent;\nborder-bottom: ${Math.round(sz * 1.4)}px solid ${p.hex};`;
    }
    case 'css-grid-columns': {
      const cols = clamp(p.paramA, 1, 8);
      const minPx = clamp(p.paramB, 80, 420);
      const gap = clamp(p.paramC, 0, 48);
      return `.grid-container {\n  display: grid;\n  grid-template-columns: repeat(auto-fit, minmax(${minPx}px, 1fr));\n  /* Fixed ${cols}-column variant: repeat(${cols}, minmax(0, 1fr)) */\n  gap: ${gap}px;\n}`;
    }
    case 'css-flex-layout': {
      const dir = p.direction === 'column' ? 'column' : 'row';
      const gap = clamp(p.paramC, 0, 48);
      return `.flex-container {\n  display: flex;\n  flex-direction: ${dir};\n  justify-content: ${p.align};\n  align-items: center;\n  gap: ${gap}px;\n}`;
    }
    case 'css-filter-builder': {
      const blur = clamp(p.paramA, 0, 20);
      const bright = clamp(p.paramB, 20, 200);
      const contrast = clamp(p.paramC, 20, 200);
      const gray = clamp(p.paramD, 0, 100);
      return `filter: blur(${blur}px) brightness(${bright}%) contrast(${contrast}%) grayscale(${gray}%);`;
    }
    case 'css-scrollbar-styler': {
      const width = clamp(p.paramA, 4, 18);
      const radius = clamp(p.paramD, 0, 16);
      return `* {\n  scrollbar-width: thin;\n  scrollbar-color: ${p.hex} ${p.bgHex};\n}\n\n*::-webkit-scrollbar {\n  width: ${width}px;\n  height: ${width}px;\n}\n*::-webkit-scrollbar-track {\n  background: ${p.bgHex};\n}\n*::-webkit-scrollbar-thumb {\n  background-color: ${p.hex};\n  border-radius: ${radius}px;\n}`;
    }
    case 'css-keyframe-fade': {
      const ms = clamp(p.paramA, 100, 2000);
      const y = clamp(p.paramB, 0, 64);
      return `@keyframes arnzoFadeSlide {\n  from {\n    opacity: 0;\n    transform: translateY(${y}px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n\n.fade-enter {\n  animation: arnzoFadeSlide ${ms}ms cubic-bezier(0.16, 1, 0.3, 1) forwards;\n}`;
    }
    case 'css-transform-builder': {
      const tx = clamp(p.paramA, -80, 80);
      const ty = clamp(p.paramB, -80, 80);
      const rot = clamp(p.paramC, -180, 180);
      const scale = (clamp(p.paramD, 50, 180) / 100).toFixed(2);
      return `transform: translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(${scale});`;
    }
    case 'tailwind-arbitrary-color': {
      const op = clamp(p.paramA, 5, 100);
      return `<!-- Tailwind v4 arbitrary hex & alpha utilities -->\n<div class="bg-[${p.hex}]/${op} text-[${p.hex}] border border-[${p.hex}]/30">\n  Arbitrary Theme Token (${p.hex})\n</div>\n\n/* CSS @theme custom token */\n@theme {\n  --color-brand: ${p.hex};\n}`;
    }
    case 'css-box-shadow':
    default:
      return `box-shadow: ${p.paramA}px ${p.paramB}px ${p.paramC}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.45);\nborder-radius: ${p.paramD}px;`;
  }
}

export const CSS_GEN_PRESETS = new Set([
  'css-box-shadow',
  'css-text-shadow',
  'css-linear-gradient',
  'css-radial-gradient',
  'css-border-radius',
  'css-glassmorphism',
  'css-aspect-ratio-box',
  'css-triangle-gen',
  'css-grid-columns',
  'css-flex-layout',
  'css-filter-builder',
  'css-scrollbar-styler',
  'css-keyframe-fade',
  'css-transform-builder',
  'tailwind-arbitrary-color',
]);

export const CSS_UNIT_PRESETS = new Set([
  'px-to-rem',
  'rem-to-px',
  'px-to-em',
  'em-to-px',
  'px-to-pt',
  'pt-to-px',
  'px-to-vw',
  'vw-to-px',
  'css-clamp-calculator',
]);

export default function ColorCssEngine({ tool }: ToolEngineProps) {
  const preset = tool.presetKey ?? tool.id;

  const [hex, setHex] = useState('#38BDF8');
  const [bgHex, setBgHex] = useState('#0B0D10');
  const [pxValue, setPxValue] = useState('16');
  const [rootPx, setRootPx] = useState('16');
  const [viewportPx, setViewportPx] = useState('1440');

  // Versatile CSS generator parameters adjusted sensibly per preset
  const [paramA, setParamA] = useState(0);
  const [paramB, setParamB] = useState(12);
  const [paramC, setParamC] = useState(28);
  const [paramD, setParamD] = useState(14);
  const [direction, setDirection] = useState<'up' | 'down' | 'left' | 'right' | 'row' | 'column'>('up');
  const [align, setAlign] = useState<'center' | 'space-between' | 'flex-start' | 'flex-end'>('space-between');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    if (preset === 'rem-to-px' || preset === 'em-to-px') setPxValue('1.5');
    else if (preset === 'vw-to-px') setPxValue('5');
    else if (preset === 'pt-to-px') setPxValue('12');
    else setPxValue('16');

    if (preset === 'css-linear-gradient') {
      setParamA(135);
      setBgHex('#6366F1');
    } else if (preset === 'css-radial-gradient') {
      setParamB(0);
      setBgHex('#0B0D10');
    } else if (preset === 'css-border-radius') {
      setParamA(16);
      setParamB(16);
      setParamC(16);
      setParamD(16);
    } else if (preset === 'css-glassmorphism') {
      setParamB(16);
      setParamC(16);
      setParamD(14);
    } else if (preset === 'css-aspect-ratio-box') {
      setParamA(16);
      setParamB(9);
    } else if (preset === 'css-triangle-gen') {
      setDirection('up');
      setParamC(28);
    } else if (preset === 'css-grid-columns') {
      setParamA(3);
      setParamB(140);
      setParamC(12);
    } else if (preset === 'css-flex-layout') {
      setDirection('row');
      setAlign('space-between');
      setParamC(12);
    } else if (preset === 'css-filter-builder') {
      setParamA(0);
      setParamB(110);
      setParamC(115);
      setParamD(0);
    } else if (preset === 'css-scrollbar-styler') {
      setParamA(8);
      setParamD(8);
      setBgHex('#14181F');
    } else if (preset === 'css-keyframe-fade') {
      setParamA(320);
      setParamB(12);
    } else if (preset === 'css-transform-builder') {
      setParamA(8);
      setParamB(-4);
      setParamC(6);
      setParamD(105);
    } else if (preset === 'tailwind-arbitrary-color') {
      setParamA(90);
    } else if (preset === 'dark-surface-delta') {
      setHex('#171C24');
      setBgHex('#0B0D10');
    } else {
      setParamA(0);
      setParamB(12);
      setParamC(28);
      setParamD(14);
      setBgHex('#0B0D10');
    }
  }, [preset]);

  const rgb = useMemo(() => hexToRgb(hex), [hex]);
  const hsl = useMemo(() => rgbToHsl(rgb.r, rgb.g, rgb.b), [rgb]);
  const bgRgb = useMemo(() => hexToRgb(bgHex), [bgHex]);

  const cmyk = useMemo(() => {
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;
    const k = 1 - Math.max(r, g, b);
    if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
    return {
      c: Math.round(((1 - r - k) / (1 - k)) * 100),
      m: Math.round(((1 - g - k) / (1 - k)) * 100),
      y: Math.round(((1 - b - k) / (1 - k)) * 100),
      k: Math.round(k * 100),
    };
  }, [rgb]);

  const hsv = useMemo(() => {
    const r = rgb.r / 255;
    const g = rgb.g / 255;
    const b = rgb.b / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const s = max === 0 ? 0 : (max - min) / max;
    return { h: hsl.h, s: Math.round(s * 100), v: Math.round(max * 100) };
  }, [rgb, hsl.h]);

  const contrast = useMemo(() => contrastRatio(hex, bgHex), [hex, bgHex]);
  const fgLum = useMemo(() => relativeLuminance(rgb.r, rgb.g, rgb.b), [rgb]);
  const bgLum = useMemo(() => relativeLuminance(bgRgb.r, bgRgb.g, bgRgb.b), [bgRgb]);

  const monochromaticScale = useMemo(() => {
    const stops = [
      { stop: 50, l: 96 },
      { stop: 100, l: 90 },
      { stop: 200, l: 80 },
      { stop: 300, l: 68 },
      { stop: 400, l: 56 },
      { stop: 500, l: hsl.l },
      { stop: 600, l: Math.max(12, hsl.l - 10) },
      { stop: 700, l: Math.max(8, hsl.l - 20) },
      { stop: 800, l: Math.max(6, hsl.l - 30) },
      { stop: 900, l: Math.max(4, hsl.l - 38) },
    ];
    return stops.map((s) => {
      const c = hslToRgb(hsl.h, hsl.s, s.l);
      return { stop: s.stop, hex: rgbToHex(c.r, c.g, c.b) };
    });
  }, [hsl]);

  const paletteSwatches = useMemo(() => {
    const comp = hslToRgb((hsl.h + 180) % 360, hsl.s, hsl.l);
    const ana1 = hslToRgb((hsl.h + 30) % 360, hsl.s, hsl.l);
    const ana2 = hslToRgb((hsl.h + 330) % 360, hsl.s, hsl.l);
    const tri1 = hslToRgb((hsl.h + 120) % 360, hsl.s, hsl.l);
    const tri2 = hslToRgb((hsl.h + 240) % 360, hsl.s, hsl.l);
    return [
      { label: 'Base', hex: hex.toUpperCase() },
      { label: 'Complement', hex: rgbToHex(comp.r, comp.g, comp.b) },
      { label: 'Analogous +30°', hex: rgbToHex(ana1.r, ana1.g, ana1.b) },
      { label: 'Analogous -30°', hex: rgbToHex(ana2.r, ana2.g, ana2.b) },
      { label: 'Triadic +120°', hex: rgbToHex(tri1.r, tri1.g, tri1.b) },
      { label: 'Triadic +240°', hex: rgbToHex(tri2.r, tri2.g, tri2.b) },
    ];
  }, [hex, hsl]);

  const handleCopy = async (val: string, key: string) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1500);
    }
  };

  if (CSS_UNIT_PRESETS.has(preset)) {
    const v = parseFloat(pxValue) || 0;
    const root = Math.max(1, parseFloat(rootPx) || 16);
    const vp = Math.max(1, parseFloat(viewportPx) || 1440);
    const rows = [
      { label: 'PX → REM', val: `${Number((v / root).toFixed(4))}rem` },
      { label: 'REM → PX', val: `${Number((v * root).toFixed(2))}px` },
      { label: 'PX → EM', val: `${Number((v / root).toFixed(4))}em` },
      { label: 'EM → PX', val: `${Number((v * root).toFixed(2))}px` },
      { label: 'PX → PT (72 DPI)', val: `${Number((v * 0.75).toFixed(2))}pt` },
      { label: 'PT → PX (96 DPI)', val: `${Number((v / 0.75).toFixed(2))}px` },
      { label: 'PX → VW', val: `${Number(((v / vp) * 100).toFixed(4))}vw` },
      { label: 'VW → PX', val: `${Number(((v * vp) / 100).toFixed(2))}px` },
      {
        label: 'Fluid CSS clamp()',
        val: `clamp(${Number((v * 0.85).toFixed(2))}px, ${Number(((v / vp) * 100).toFixed(3))}vw + 0.5rem, ${Number((v * 1.35).toFixed(2))}px)`,
      },
    ];

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-4">
          <div>
            <label htmlFor="css-val" className="block text-xs text-[#94A3B8] mb-1.5">
              Input value
            </label>
            <input
              id="css-val"
              type="number"
              step="any"
              value={pxValue}
              onChange={(e) => setPxValue(e.target.value)}
              className="w-full rounded-lg bg-[#0E1116] border border-white/[0.1] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#F8FAFC]"
            />
          </div>
          <div>
            <label htmlFor="css-root" className="block text-xs text-[#94A3B8] mb-1.5">
              Root / parent font-size (px)
            </label>
            <input
              id="css-root"
              type="number"
              value={rootPx}
              onChange={(e) => setRootPx(e.target.value)}
              className="w-full rounded-lg bg-[#0E1116] border border-white/[0.1] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#F8FAFC]"
            />
          </div>
          <div>
            <label htmlFor="css-vp" className="block text-xs text-[#94A3B8] mb-1.5">
              Viewport width (px)
            </label>
            <input
              id="css-vp"
              type="number"
              value={viewportPx}
              onChange={(e) => setViewportPx(e.target.value)}
              className="w-full rounded-lg bg-[#0E1116] border border-white/[0.1] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#F8FAFC]"
            />
          </div>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-[#14181F] border border-white/[0.08] divide-y divide-white/[0.06]">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between gap-4 px-5 py-3">
              <span className="text-xs text-[#94A3B8]">{r.label}</span>
              <div className="flex items-center gap-2.5">
                <code className="font-mono text-sm tabular-nums text-[#38BDF8]">{r.val}</code>
                <button
                  type="button"
                  onClick={() => handleCopy(r.val, r.label)}
                  className="text-[#64748B] hover:text-white"
                  aria-label={`Copy ${r.label}`}
                >
                  {copiedKey === r.label ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (CSS_GEN_PRESETS.has(preset)) {
    const cssRule = buildCssPresetOutput(preset, {
      hex,
      bgHex,
      paramA,
      paramB,
      paramC,
      paramD,
      direction,
      align,
    });

    const controls = (() => {
      if (preset === 'css-linear-gradient') {
        return [
          { label: 'Gradient angle (deg)', val: paramA, set: setParamA, min: 0, max: 360 },
        ];
      }
      if (preset === 'css-radial-gradient') {
        return [
          { label: 'Inner stop position (%)', val: paramB, set: setParamB, min: 0, max: 85 },
        ];
      }
      if (preset === 'css-border-radius') {
        return [
          { label: 'Top-left (px)', val: paramD, set: setParamD, min: 0, max: 64 },
          { label: 'Top-right (px)', val: paramB, set: setParamB, min: 0, max: 64 },
          { label: 'Bottom-right (px)', val: paramC, set: setParamC, min: 0, max: 64 },
          { label: 'Bottom-left (px)', val: paramA, set: setParamA, min: 0, max: 64 },
        ];
      }
      if (preset === 'css-glassmorphism') {
        return [
          { label: 'Surface opacity (%)', val: paramB, set: setParamB, min: 5, max: 50 },
          { label: 'Backdrop blur (px)', val: paramC, set: setParamC, min: 0, max: 32 },
          { label: 'Border radius (px)', val: paramD, set: setParamD, min: 0, max: 36 },
        ];
      }
      if (preset === 'css-aspect-ratio-box') {
        return [
          { label: 'Ratio width', val: paramA, set: setParamA, min: 1, max: 32 },
          { label: 'Ratio height', val: paramB, set: setParamB, min: 1, max: 32 },
        ];
      }
      if (preset === 'css-triangle-gen') {
        return [{ label: 'Triangle half-size (px)', val: paramC, set: setParamC, min: 10, max: 64 }];
      }
      if (preset === 'css-grid-columns') {
        return [
          { label: 'Fixed columns count', val: paramA, set: setParamA, min: 1, max: 6 },
          { label: 'Min track width (px)', val: paramB, set: setParamB, min: 80, max: 280 },
          { label: 'Grid gap (px)', val: paramC, set: setParamC, min: 0, max: 32 },
        ];
      }
      if (preset === 'css-flex-layout') {
        return [{ label: 'Flex gap (px)', val: paramC, set: setParamC, min: 0, max: 36 }];
      }
      if (preset === 'css-filter-builder') {
        return [
          { label: 'Blur (px)', val: paramA, set: setParamA, min: 0, max: 12 },
          { label: 'Brightness (%)', val: paramB, set: setParamB, min: 40, max: 180 },
          { label: 'Contrast (%)', val: paramC, set: setParamC, min: 40, max: 180 },
          { label: 'Grayscale (%)', val: paramD, set: setParamD, min: 0, max: 100 },
        ];
      }
      if (preset === 'css-scrollbar-styler') {
        return [
          { label: 'Scrollbar width (px)', val: paramA, set: setParamA, min: 4, max: 16 },
          { label: 'Thumb radius (px)', val: paramD, set: setParamD, min: 0, max: 16 },
        ];
      }
      if (preset === 'css-keyframe-fade') {
        return [
          { label: 'Duration (ms)', val: paramA, set: setParamA, min: 120, max: 1500 },
          { label: 'Slide offset Y (px)', val: paramB, set: setParamB, min: 0, max: 48 },
        ];
      }
      if (preset === 'css-transform-builder') {
        return [
          { label: 'Translate X (px)', val: paramA, set: setParamA, min: -60, max: 60 },
          { label: 'Translate Y (px)', val: paramB, set: setParamB, min: -60, max: 60 },
          { label: 'Rotate (deg)', val: paramC, set: setParamC, min: -180, max: 180 },
          { label: 'Scale (%)', val: paramD, set: setParamD, min: 60, max: 150 },
        ];
      }
      if (preset === 'tailwind-arbitrary-color') {
        return [{ label: 'Background alpha (%)', val: paramA, set: setParamA, min: 5, max: 100 }];
      }
      return [
        { label: 'Horizontal offset (px)', val: paramA, set: setParamA, min: -40, max: 40 },
        { label: 'Vertical offset (px)', val: paramB, set: setParamB, min: -40, max: 40 },
        { label: 'Blur radius (px)', val: paramC, set: setParamC, min: 0, max: 64 },
        ...(preset !== 'css-text-shadow'
          ? [{ label: 'Border radius (px)', val: paramD, set: setParamD, min: 0, max: 48 }]
          : []),
      ];
    })();

    const renderPreview = () => {
      if (preset === 'css-text-shadow') {
        return (
          <div
            className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-[#F8FAFC]"
            style={{ textShadow: `${paramA}px ${paramB}px ${paramC}px ${hex}` }}
          >
            ARNZO Tools Preview
          </div>
        );
      }
      if (preset === 'css-triangle-gen') {
        const sz = clamp(paramC, 10, 56);
        const h = Math.round(sz * 1.4);
        const style: Record<string, string | number> = { width: 0, height: 0 };
        if (direction === 'down') {
          style.borderLeft = `${sz}px solid transparent`;
          style.borderRight = `${sz}px solid transparent`;
          style.borderTop = `${h}px solid ${hex}`;
        } else if (direction === 'left') {
          style.borderTop = `${sz}px solid transparent`;
          style.borderBottom = `${sz}px solid transparent`;
          style.borderRight = `${h}px solid ${hex}`;
        } else if (direction === 'right') {
          style.borderTop = `${sz}px solid transparent`;
          style.borderBottom = `${sz}px solid transparent`;
          style.borderLeft = `${h}px solid ${hex}`;
        } else {
          style.borderLeft = `${sz}px solid transparent`;
          style.borderRight = `${sz}px solid transparent`;
          style.borderBottom = `${h}px solid ${hex}`;
        }
        return <div style={style} aria-label="CSS triangle preview" />;
      }
      if (preset === 'css-aspect-ratio-box') {
        const ratio = Math.max(0.25, Math.min(3, paramA / Math.max(1, paramB)));
        const boxW = ratio >= 1 ? 200 : Math.round(140 * ratio);
        const boxH = Math.round(boxW / ratio);
        return (
          <div
            className="rounded-lg bg-[#14181F] border border-[#38BDF8]/50 flex items-center justify-center font-mono text-xs text-[#38BDF8]"
            style={{ width: `${boxW}px`, height: `${Math.min(180, Math.max(40, boxH))}px` }}
          >
            {paramA} / {paramB}
          </div>
        );
      }
      if (preset === 'css-grid-columns') {
        const cols = clamp(paramA, 1, 6);
        return (
          <div
            className="w-full max-w-md"
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
              gap: `${clamp(paramC, 0, 24)}px`,
            }}
          >
            {Array.from({ length: cols * 2 }, (_, i) => (
              <div
                key={i}
                className="h-12 rounded-md bg-[#14181F] border border-white/15 flex items-center justify-center font-mono text-xs text-[#CBD5E1]"
              >
                {i + 1}
              </div>
            ))}
          </div>
        );
      }
      if (preset === 'css-flex-layout') {
        return (
          <div
            className="w-full max-w-md min-h-[120px] rounded-lg border border-dashed border-white/15 p-3"
            style={{
              display: 'flex',
              flexDirection: direction === 'column' ? 'column' : 'row',
              justifyContent: align,
              alignItems: 'center',
              gap: `${clamp(paramC, 0, 24)}px`,
            }}
          >
            {['A', 'B', 'C'].map((item) => (
              <div
                key={item}
                className="px-4 py-2 rounded-md bg-[#14181F] border border-[#38BDF8]/40 font-mono text-xs text-[#38BDF8]"
              >
                Item {item}
              </div>
            ))}
          </div>
        );
      }
      if (preset === 'css-scrollbar-styler') {
        return (
          <div
            className="w-full max-w-sm h-32 overflow-y-auto rounded-lg border border-white/10 p-3 space-y-2 text-xs text-[#94A3B8]"
            style={{ scrollbarColor: `${hex} ${bgHex}`, scrollbarWidth: 'thin' }}
          >
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="rounded bg-[#14181F] px-3 py-1.5">
                Scrollable preview row #{i + 1}
              </div>
            ))}
          </div>
        );
      }
      if (preset === 'tailwind-arbitrary-color') {
        return (
          <div
            className="rounded-xl px-6 py-4 font-mono text-sm font-semibold border"
            style={{
              backgroundColor: `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${clamp(paramA, 5, 100) / 100})`,
              borderColor: hex,
              color: fgLum > 0.35 ? '#081018' : '#F8FAFC',
            }}
          >
            bg-[{hex}]/{clamp(paramA, 5, 100)}
          </div>
        );
      }

      const bgStyle =
        preset === 'css-linear-gradient'
          ? `linear-gradient(${paramA}deg, ${hex}, ${bgHex})`
          : preset === 'css-radial-gradient'
          ? `radial-gradient(circle at center, ${hex} ${clamp(paramB, 0, 85)}%, ${bgHex} 100%)`
          : preset === 'css-glassmorphism'
          ? `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(clamp(paramB, 5, 50) / 100).toFixed(2)})`
          : '#14181F';

      return (
        <div
          className="w-52 h-28 flex items-center justify-center text-xs font-semibold text-white border border-white/15 transition-all"
          style={{
            background: bgStyle,
            backdropFilter: preset === 'css-glassmorphism' ? `blur(${paramC}px)` : undefined,
            borderRadius:
              preset === 'css-border-radius'
                ? `${paramD}px ${paramB}px ${paramC}px ${paramA}px`
                : `${paramD}px`,
            boxShadow:
              preset === 'css-box-shadow'
                ? `${paramA}px ${paramB}px ${paramC}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.45)`
                : undefined,
            filter:
              preset === 'css-filter-builder'
                ? `blur(${paramA}px) brightness(${paramB}%) contrast(${paramC}%) grayscale(${paramD}%)`
                : undefined,
            transform:
              preset === 'css-transform-builder'
                ? `translate(${paramA}px, ${paramB}px) rotate(${paramC}deg) scale(${(paramD / 100).toFixed(2)})`
                : undefined,
          }}
        >
          {preset === 'css-filter-builder' ? 'Filtered Card' : 'Preview'}
        </div>
      );
    };

    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#94A3B8]">Primary Color</span>
            <input
              type="color"
              aria-label="Primary CSS color"
              value={/^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#38BDF8'}
              onChange={(e) => setHex(e.target.value.toUpperCase())}
              className="h-7 w-12 bg-transparent cursor-pointer"
            />
          </div>

          {(preset.includes('gradient') || preset === 'css-scrollbar-styler') && (
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#94A3B8]">
                {preset === 'css-scrollbar-styler' ? 'Track Color' : 'Secondary Stop'}
              </span>
              <input
                type="color"
                aria-label="Secondary CSS color"
                value={/^#[0-9a-fA-F]{6}$/.test(bgHex) ? bgHex : '#0B0D10'}
                onChange={(e) => setBgHex(e.target.value.toUpperCase())}
                className="h-7 w-12 bg-transparent cursor-pointer"
              />
            </div>
          )}

          {preset === 'css-triangle-gen' && (
            <div className="space-y-1.5">
              <span className="block text-xs text-[#94A3B8]">Direction</span>
              <div className="grid grid-cols-4 gap-1.5">
                {(['up', 'down', 'left', 'right'] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => setDirection(dir)}
                    className={`rounded-md py-1.5 text-xs capitalize border ${
                      direction === dir
                        ? 'border-[#38BDF8]/60 bg-[#38BDF8]/10 text-[#F8FAFC]'
                        : 'border-white/[0.08] bg-[#0E1116] text-[#8A94A6]'
                    }`}
                  >
                    {dir}
                  </button>
                ))}
              </div>
            </div>
          )}

          {preset === 'css-flex-layout' && (
            <div className="space-y-3">
              <div>
                <span className="block text-xs text-[#94A3B8] mb-1.5">flex-direction</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['row', 'column'] as const).map((dir) => (
                    <button
                      key={dir}
                      type="button"
                      onClick={() => setDirection(dir)}
                      className={`rounded-md py-1.5 text-xs border ${
                        direction === dir
                          ? 'border-[#38BDF8]/60 bg-[#38BDF8]/10 text-[#F8FAFC]'
                          : 'border-white/[0.08] bg-[#0E1116] text-[#8A94A6]'
                      }`}
                    >
                      {dir}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="block text-xs text-[#94A3B8] mb-1.5">justify-content</span>
                <select
                  aria-label="Flex justify-content"
                  value={align}
                  onChange={(e) => setAlign(e.target.value as typeof align)}
                  className="w-full rounded-lg bg-[#0E1116] border border-white/[0.1] px-3 py-2 text-xs text-[#F8FAFC]"
                >
                  <option value="space-between">space-between</option>
                  <option value="center">center</option>
                  <option value="flex-start">flex-start</option>
                  <option value="flex-end">flex-end</option>
                </select>
              </div>
            </div>
          )}

          {controls.map((ctrl) => (
            <div key={ctrl.label}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-[#94A3B8]">{ctrl.label}</span>
                <span className="font-mono tabular-nums text-[#E6E9EF]">{ctrl.val}</span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                value={ctrl.val}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className="w-full accent-[#38BDF8]"
              />
            </div>
          ))}
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl bg-[#0B0D10] border border-white/[0.08] p-8 flex items-center justify-center min-h-[220px]">
            {renderPreview()}
          </div>

          <div className="rounded-xl bg-[#14181F] border border-white/[0.08] p-4 flex items-start justify-between gap-3">
            <pre className="font-mono text-xs text-[#E6E9EF] whitespace-pre-wrap">{cssRule}</pre>
            <button
              type="button"
              onClick={() => handleCopy(cssRule, 'css-rule')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#38BDF8] px-3 py-1.5 text-xs font-semibold text-[#081018] shrink-0"
            >
              {copiedKey === 'css-rule' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedKey === 'css-rule' ? 'Copied' : 'Copy CSS'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Color converter, contrast checker, relative luminance, named colors & monochromatic scale mode
  const formats = [
    { label: 'HEX', val: hex.toUpperCase() },
    { label: 'RGB', val: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { label: 'HSL', val: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
    { label: 'HSV / HSB', val: `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)` },
    { label: 'CMYK', val: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)` },
    { label: 'W3C Luminance', val: `L = ${fgLum.toFixed(4)} (delta ${Math.abs(fgLum - bgLum).toFixed(4)})` },
  ];

  const randomizeHex = () => {
    const bytes = new Uint8Array(3);
    window.crypto.getRandomValues(bytes);
    setHex(rgbToHex(bytes[0], bytes[1], bytes[2]));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#94A3B8]">Foreground / Primary Color</span>
            <button
              type="button"
              onClick={randomizeHex}
              className="inline-flex items-center gap-1 text-xs text-[#38BDF8] hover:underline"
            >
              <RefreshCw className="h-3 w-3" />
              Randomize
            </button>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="color"
              aria-label="Primary color picker"
              value={/^#[0-9a-fA-F]{6}$/.test(hex) ? hex : '#38BDF8'}
              onChange={(e) => setHex(e.target.value.toUpperCase())}
              className="h-11 w-16 rounded-lg bg-transparent border border-white/[0.1] cursor-pointer"
            />
            <input
              type="text"
              aria-label="HEX color code"
              value={hex}
              onChange={(e) => {
                const raw = e.target.value.trim().toLowerCase();
                if (CSS_NAMED_COLORS[raw]) setHex(CSS_NAMED_COLORS[raw]);
                else setHex(e.target.value);
              }}
              placeholder="#38BDF8 or CSS name (e.g. coral)"
              className="flex-1 rounded-lg bg-[#0E1116] border border-white/[0.1] px-3.5 py-2.5 font-mono text-sm uppercase text-[#F8FAFC]"
            />
          </div>

          {preset === 'css-named-colors' && (
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(CSS_NAMED_COLORS).map(([name, val]) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setHex(val)}
                  className="rounded-md border border-white/[0.08] bg-[#0E1116] px-2 py-1 text-[11px] font-mono text-[#CBD5E1] hover:border-[#38BDF8]/40"
                >
                  {name}
                </button>
              ))}
            </div>
          )}

          <div className="pt-3 border-t border-white/[0.06] space-y-2">
            <span className="block text-xs font-medium text-[#94A3B8]">
              {preset === 'dark-surface-delta' ? 'Elevated Surface vs Base Contrast' : 'WCAG Contrast Background'}
            </span>
            <div className="flex items-center gap-3">
              <input
                type="color"
                aria-label="Background contrast color"
                value={/^#[0-9a-fA-F]{6}$/.test(bgHex) ? bgHex : '#0B0D10'}
                onChange={(e) => setBgHex(e.target.value.toUpperCase())}
                className="h-9 w-12 rounded bg-transparent border border-white/[0.1] cursor-pointer"
              />
              <input
                type="text"
                aria-label="Background HEX color code"
                value={bgHex}
                onChange={(e) => setBgHex(e.target.value)}
                className="flex-1 rounded-lg bg-[#0E1116] border border-white/[0.1] px-3 py-2 font-mono text-xs uppercase text-[#F8FAFC]"
              />
            </div>
            <div className="rounded-lg p-3.5 border border-white/[0.08] space-y-1" style={{ backgroundColor: bgHex, color: hex }}>
              <div className="text-sm font-semibold">Sample Preview Text (Aa Bb)</div>
              <div className="text-xs font-mono tabular-nums">
                Ratio {contrast.toFixed(2)}:1 · AA {contrast >= 4.5 ? 'Pass' : 'Fail'} · AAA {contrast >= 7 ? 'Pass' : 'Fail'}
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl bg-[#14181F] border border-white/[0.08] divide-y divide-white/[0.06]">
            {formats.map((f) => (
              <div key={f.label} className="flex items-center justify-between gap-4 px-5 py-3">
                <span className="text-xs text-[#94A3B8]">{f.label}</span>
                <div className="flex items-center gap-2.5">
                  <code className="font-mono text-sm text-[#F8FAFC]">{f.val}</code>
                  <button
                    type="button"
                    onClick={() => handleCopy(f.val, f.label)}
                    className="text-[#64748B] hover:text-white"
                    aria-label={`Copy ${f.label}`}
                  >
                    {copiedKey === f.label ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-3">
            <h3 className="text-xs font-medium text-[#94A3B8]">
              {preset === 'monochromatic-scale' || preset === 'color-tints-generator' || preset === 'color-shades-generator'
                ? '50–900 Tints & Shades Scale (click to copy)'
                : 'Harmonic Color Palette (click to copy)'}
            </h3>
            {preset === 'monochromatic-scale' || preset === 'color-tints-generator' || preset === 'color-shades-generator' ? (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {monochromaticScale.map((step) => (
                  <button
                    key={step.stop}
                    type="button"
                    onClick={() => handleCopy(step.hex, `stop-${step.stop}`)}
                    className="rounded-lg bg-[#0E1116] border border-white/[0.08] p-2 text-left hover:border-white/25"
                  >
                    <div className="h-6 w-full rounded mb-1.5 border border-white/10" style={{ backgroundColor: step.hex }} />
                    <div className="text-[11px] text-[#8A94A6]">{step.stop}</div>
                    <div className="font-mono text-xs text-[#F8FAFC]">
                      {copiedKey === `stop-${step.stop}` ? 'Copied' : step.hex}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {paletteSwatches.map((sw) => (
                  <button
                    key={sw.label}
                    type="button"
                    onClick={() => handleCopy(sw.hex, sw.label)}
                    className="flex items-center gap-2.5 rounded-lg bg-[#0E1116] border border-white/[0.08] p-2.5 text-left hover:border-white/25"
                  >
                    <span className="h-7 w-7 rounded shrink-0 border border-white/15" style={{ backgroundColor: sw.hex }} />
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#8A94A6] truncate">{sw.label}</div>
                      <div className="font-mono text-xs text-[#F8FAFC]">
                        {copiedKey === sw.label ? 'Copied' : sw.hex}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
