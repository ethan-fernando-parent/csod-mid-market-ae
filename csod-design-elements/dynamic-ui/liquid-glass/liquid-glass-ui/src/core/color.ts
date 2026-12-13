/**
 * Edge-pixel colour extraction for <LiquidFrame>: finds the dominant colour in the
 * outer band of an image or video frame, so it can bleed into the glass rim and shadow.
 */

export type RGB = [number, number, number];

/**
 * Dominant colour of the border band of an RGBA buffer (pure, testable).
 * Pixels are bucketed at 4 bits per channel. Each pixel's vote is weighted toward
 * saturated, mid-luminance colours, so a photo's sky or foliage wins over near-white
 * or near-black edges. The result is the mean colour of the winning bucket.
 */
export function dominantEdgeColor(px: Uint8ClampedArray, w: number, h: number, band = 0.12): RGB {
  const bx = Math.max(1, Math.round(w * band)), by = Math.max(1, Math.round(h * band));
  const votes = new Map<number, { w: number; r: number; g: number; b: number }>();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (x >= bx && x < w - bx && y >= by && y < h - by) continue;
      const o = (y * w + x) * 4;
      if (px[o + 3] < 128) continue;
      const r = px[o], g = px[o + 1], b = px[o + 2];
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      const sat = max === 0 ? 0 : (max - min) / max;
      const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      const weight = 0.15 + sat * (1 - Math.abs(lum - 0.55) * 1.2);
      const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
      const v = votes.get(key) ?? { w: 0, r: 0, g: 0, b: 0 };
      v.w += weight; v.r += r * weight; v.g += g * weight; v.b += b * weight;
      votes.set(key, v);
    }
  }
  let best: { w: number; r: number; g: number; b: number } | undefined;
  for (const v of votes.values()) if (!best || v.w > best.w) best = v;
  if (!best || best.w === 0) return [255, 255, 255];
  return [Math.round(best.r / best.w), Math.round(best.g / best.w), Math.round(best.b / best.w)];
}

/** Relative luminance (WCAG) of an sRGB colour, 0..1. */
export function luminance([r, g, b]: RGB): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

export const rgbCss = ([r, g, b]: RGB, a = 1) => `rgba(${r},${g},${b},${a})`;

/** Parse rgb()/rgba() strings as returned by getComputedStyle. Returns [rgb, alpha] or null. */
export function parseCssRgb(s: string): [RGB, number] | null {
  const m = s.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)/);
  if (!m) return null;
  let a = m[4] === undefined ? 1 : parseFloat(m[4]);
  if (m[4]?.endsWith('%')) a /= 100;
  return [[+m[1], +m[2], +m[3]], a];
}

/**
 * Browser: dominant edge colour of an <img>, <video> or <canvas>. Returns null when the
 * pixels cannot be read (cross-origin media without CORS, or a video with no frame yet).
 */
export function extractEdgeColor(source: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement, band = 0.12): RGB | null {
  const S = 48;
  try {
    const c = document.createElement('canvas');
    c.width = S; c.height = S;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    if (source instanceof HTMLVideoElement && source.readyState < 2) return null;
    if (source instanceof HTMLImageElement && !(source.complete && source.naturalWidth)) return null;
    ctx.drawImage(source, 0, 0, S, S);
    return dominantEdgeColor(ctx.getImageData(0, 0, S, S).data, S, S, band);
  } catch {
    return null; // tainted canvas
  }
}
