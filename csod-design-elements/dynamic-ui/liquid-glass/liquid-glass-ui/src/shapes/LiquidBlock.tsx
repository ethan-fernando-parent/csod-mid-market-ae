import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import { LiquidShape, type LiquidShapeProps } from './LiquidShape.tsx';
import { luminance, parseCssRgb, type RGB } from '../core/color.ts';

export interface LiquidBlockProps extends LiquidShapeProps {
  /**
   * 'auto' samples what is behind the block and switches between dark text on a light veil
   * and light text on a dark veil as it scrolls over content. 'light' and 'dark' fix the
   * backdrop tone instead.
   */
  contrast?: 'auto' | 'light' | 'dark';
  /** 0..1 how strongly the veil frosts the backdrop for legibility. Default 0.5. */
  legibility?: number;
}

type Tone = 'light' | 'dark';

/** Effective background colour of an element: the first ancestor with an opaque-enough background-color. */
function backgroundOf(el: Element | null): RGB | null {
  for (let n: Element | null = el; n; n = n.parentElement) {
    const c = parseCssRgb(getComputedStyle(n).backgroundColor);
    if (c && c[1] > 0.5) return c[0];
  }
  return null;
}

/** Colour of a media element at viewport point (x, y), or null if its pixels cannot be read. */
function mediaPixel(el: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement, x: number, y: number): RGB | null {
  try {
    const r = el.getBoundingClientRect();
    const c = document.createElement('canvas');
    c.width = c.height = 1;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    const sw = el instanceof HTMLImageElement ? el.naturalWidth : el instanceof HTMLVideoElement ? el.videoWidth : el.width;
    const shh = el instanceof HTMLImageElement ? el.naturalHeight : el instanceof HTMLVideoElement ? el.videoHeight : el.height;
    if (!sw || !shh) return null;
    ctx.drawImage(el, ((x - r.left) / r.width) * sw, ((y - r.top) / r.height) * shh, 1, 1, 0, 0, 1, 1);
    const d = ctx.getImageData(0, 0, 1, 1).data;
    return [d[0], d[1], d[2]];
  } catch {
    return null;
  }
}

/**
 * Mean luminance and spread of what sits behind `root`, sampled on a 3 x 3 grid with
 * document.elementsFromPoint (the block itself is skipped). Media are read per pixel
 * when same-origin; everything else uses its computed background colour.
 */
export function sampleBackdrop(root: HTMLElement): { mean: number; spread: number } | null {
  const r = root.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const lum: number[] = [];
  for (const fy of [0.18, 0.5, 0.82]) {
    for (const fx of [0.15, 0.5, 0.85]) {
      const x = r.left + r.width * fx, y = r.top + r.height * fy;
      if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
      // walk down the stack at this point: the first media element or solid background wins
      let c: RGB | null = null;
      for (const e of document.elementsFromPoint(x, y)) {
        if (e === root || root.contains(e)) continue;
        if (e instanceof HTMLImageElement || e instanceof HTMLVideoElement || e instanceof HTMLCanvasElement) {
          c = mediaPixel(e, x, y);
          if (c) break;
          continue;
        }
        const bg = parseCssRgb(getComputedStyle(e).backgroundColor);
        if (bg && bg[1] > 0.5) { c = bg[0]; break; }
      }
      lum.push(luminance(c ?? backgroundOf(document.body) ?? [255, 255, 255]));
    }
  }
  if (!lum.length) return null;
  const mean = lum.reduce((a, b) => a + b, 0) / lum.length;
  const spread = Math.sqrt(lum.reduce((a, b) => a + (b - mean) ** 2, 0) / lum.length);
  return { mean, spread };
}

/**
 * Content container with high-legibility adaptive contrast. Over light content it uses
 * dark ink on a white veil, and over dark media it uses white ink on a smoky veil. The
 * veil thickens when the backdrop is busy (high luminance spread). It re-samples on
 * scroll, resize and every 800 ms (for video), with hysteresis so it doesn't flicker
 * at the threshold. Text colour is exposed as the CSS variable --lg-fg.
 */
export const LiquidBlock = forwardRef<HTMLElement, LiquidBlockProps>(function LiquidBlock(
  { contrast = 'auto', legibility = 0.5, style, padding = 24, radius, shape = 'squircle', ...props },
  ref,
) {
  const local = useRef<HTMLElement | null>(null);
  const [tone, setTone] = useState<Tone>(contrast === 'dark' ? 'dark' : 'light');
  const [spread, setSpread] = useState(0);

  const sample = useCallback(() => {
    if (contrast !== 'auto' || !local.current) return;
    const s = sampleBackdrop(local.current);
    if (!s) return;
    setSpread(s.spread);
    // relative luminance: mid-grey (#777) is about 0.18, so switch around there, with hysteresis
    setTone(t => (t === 'light' ? (s.mean < 0.14 ? 'dark' : 'light') : (s.mean > 0.24 ? 'light' : 'dark')));
  }, [contrast]);

  useEffect(() => {
    if (contrast !== 'auto') { setTone(contrast); return; }
    let raf = 0;
    const queue = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; sample(); }); };
    queue();
    addEventListener('scroll', queue, { capture: true, passive: true });
    addEventListener('resize', queue);
    const iv = setInterval(queue, 800);
    return () => { removeEventListener('scroll', queue, { capture: true }); removeEventListener('resize', queue); clearInterval(iv); cancelAnimationFrame(raf); };
  }, [contrast, sample]);

  const L = Math.max(0, Math.min(1, legibility));
  const busy = Math.min(1, spread * 3);
  const veilAlpha = (0.08 + 0.32 * L + 0.22 * busy * L).toFixed(3);
  const veil = tone === 'light'
    ? `linear-gradient(160deg, rgba(255,255,255,${veilAlpha}), rgba(255,255,255,${(+veilAlpha * 0.7).toFixed(3)}))`
    : `linear-gradient(160deg, rgba(16,20,28,${veilAlpha}), rgba(16,20,28,${(+veilAlpha * 0.8).toFixed(3)}))`;
  const fg = tone === 'light' ? '#141414' : '#ffffff';

  return (
    <LiquidShape
      ref={el => { local.current = el; if (typeof ref === 'function') ref(el); else if (ref) ref.current = el; }}
      shape={shape}
      radius={radius}
      padding={padding}
      veil={veil}
      data-lg-tone={tone}
      style={{ color: fg, transition: 'color .45s ease', ['--lg-fg' as string]: fg, ...style }}
      {...props}
    />
  );
});
