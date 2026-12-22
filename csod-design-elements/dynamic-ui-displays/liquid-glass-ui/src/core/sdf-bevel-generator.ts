/**
 * Offscreen-canvas SDF bevel engine.
 *
 * Builds the displacement map that <feDisplacementMap> uses to refract whatever is
 * behind (or inside) a glass element. It replaces the v8 approach (static radial
 * gradients for highlights, and fractal noise for refraction) with a map computed
 * from the shape's signed distance field, so light bends perpendicular to the true
 * perimeter and the refraction bands run parallel to it, for any shape.
 *
 * Optics model, per map cell:
 *   d  = signed distance to the perimeter (negative inside)
 *   t  = -d (depth in from the edge); the bevel occupies 0 < t < bevel
 *   u  = 1 - t / bevel (0 at the inner edge of the bevel, 1 at the perimeter)
 *   h(u) = (1 - u^4)^(1/4)  surface height profile: a convex squircle cross-section
 *   theta = atan(|h'(u)|)   angle of the surface normal from the view axis
 *   Snell: theta_t = asin(sin(theta) / n), with n = 1 + 0.5|refraction|
 *   shift = bevel * h(u) * tan(theta - theta_t)   lateral offset of the refracted ray
 *   direction = -grad(d) for refraction > 0 (convex, magnifying), +grad(d) for < 0 (concave)
 * Flat interior cells (t >= bevel) get exactly zero displacement, which is what keeps
 * the optical centre perfectly clear.
 *
 * Channels: R, G = x, y displacement (0.5 = none), B = specular rim intensity, A = 255.
 */
import {
  type ShapeSpec,
  analyticSDF,
  hasAnalyticSDF,
  rasterizePolygon,
  shapePolygon,
  customPathTransform,
} from './geometry.ts';
import { signedDistanceFromMask } from './edt.ts';

export interface BevelOptions {
  width: number;
  height: number;
  shape: ShapeSpec;
  /** -1..1 (values up to ±2 allowed). Positive = convex, magnifying; negative = concave. */
  refraction: number;
  /** 0..1 strength of the specular rim. */
  reflection: number;
  /** Bevel width in px. Default: autoBevel(width, height). */
  bevelWidth?: number;
  /** Light direction in degrees: 0 = from the top, 90 = from the right, -45 = from the top-left (default). */
  lightAngle?: number;
  /** Map cells per element px. Default: as many as fit in maxMapSize on the long side, up to 1. */
  resolution?: number;
  /** Longest map side in cells when resolution is automatic. Default 640 (384 for polygon and custom shapes). */
  maxMapSize?: number;
  /** Extra resolution factor for custom SVG paths, which are rasterised and distance-transformed. Default 3. */
  supersample?: number;
  /**
   * Rasteriser for `custom` shapes: returns a gw x gh mask (1 = inside) sampled at `scale` cells per px.
   * The browser build supplies one based on Path2D; tests can pass their own.
   */
  rasterizeCustom?: (gw: number, gh: number, scale: number) => Uint8Array;
}

export interface BevelField {
  /** Map size in cells. */
  gw: number;
  gh: number;
  /** RGBA pixels, gw * gh * 4. */
  pixels: Uint8ClampedArray;
  /** feDisplacementMap `scale` in px (2 x the largest shift). */
  scale: number;
  /** Largest lateral shift in px. */
  maxShift: number;
  /** Bevel width actually used, px. */
  bevel: number;
  /** Cells per element px. */
  resolution: number;
  /** Unquantised sampling offsets per cell, px (what R and G encode). */
  dx: Float32Array;
  dy: Float32Array;
}

/**
 * Bevel width that grows with the element's area, so large blocks read as thick glass while
 * small controls are almost entirely curved, like a droplet. Capped at half the shorter side.
 *   bevel = min(min(w, h) / 2, 1.6 * sqrt(w * h)^0.55)
 * For example: a 24 x 24 thumb gets 9.2 px (77% of its half-height), a 64 x 28 toggle 12.3 px,
 * a 300 x 200 card 33 px and a 600 x 400 block 48 px.
 */
export function autoBevel(w: number, h: number): number {
  const s = Math.sqrt(Math.max(1, w * h));
  return Math.max(0, Math.min(Math.min(w, h) / 2, 1.6 * Math.pow(s, 0.55)));
}

export interface ShadowSpec {
  /** Blur radius, px. */
  blur: number;
  /** Vertical offset, px. */
  y: number;
  /** 0..1 */
  opacity: number;
}

/** Drop shadow that deepens with element area (thicker glass casts a softer, longer shadow). */
export function autoShadow(w: number, h: number): ShadowSpec {
  const s = Math.sqrt(Math.max(1, w * h));
  return {
    blur: 2 + 0.9 * Math.pow(s, 0.62),
    y: 1 + 0.32 * Math.pow(s, 0.62),
    opacity: Math.min(0.28, 0.1 + s / 3000),
  };
}

/** Surface height h(u) = (1 - u^4)^(1/4) and |dh/du|. */
function profile(u: number): [number, number] {
  const u4 = u * u * u * u;
  const base = Math.max(1e-9, 1 - u4);
  const h = Math.pow(base, 0.25);
  const slope = (u * u * u) * Math.pow(base, -0.75);
  return [h, slope];
}

/** Lateral shift of a ray refracted by the bevel at u, as a fraction of the bevel width. */
export function refractedShift(u: number, refraction: number): number {
  if (u <= 0 || refraction === 0) return 0;
  const n = 1 + 0.5 * Math.abs(refraction);
  const [h, slope] = profile(Math.min(u, 0.995));
  const theta = Math.atan(slope);
  const thetaT = Math.asin(Math.sin(theta) / n);
  return h * Math.tan(theta - thetaT);
}

const smoothstep = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Separable 3x3 box blur, in place, used to remove staircase noise from rasterised distance fields. */
function blur3(src: Float32Array, w: number, h: number): Float32Array {
  const tmp = new Float32Array(src.length), out = new Float32Array(src.length);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    tmp[i] = (src[y * w + Math.max(0, x - 1)] + src[i] + src[y * w + Math.min(w - 1, x + 1)]) / 3;
  }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    out[y * w + x] = (tmp[Math.max(0, y - 1) * w + x] + tmp[y * w + x] + tmp[Math.min(h - 1, y + 1) * w + x]) / 3;
  }
  return out;
}

/** Signed distance (px) and outward unit normal at element point (x, y). */
type Sampler = (x: number, y: number) => [number, number, number];

function analyticSampler(spec: ShapeSpec, w: number, h: number): Sampler {
  const sd = analyticSDF(spec, w, h);
  const e = 0.25;
  return (x, y) => {
    const d = sd(x, y);
    let gx = sd(x + e, y) - sd(x - e, y);
    let gy = sd(x, y + e) - sd(x, y - e);
    const len = Math.hypot(gx, gy) || 1;
    gx /= len; gy /= len;
    return [d, gx, gy];
  };
}

/**
 * Exact sampler for polygonal outlines (squircle and superellipse, whose polygon vertices lie
 * exactly on the curve). Inside the bevel band it measures the true distance to the nearest
 * segment and takes the normal from the closest point, so refraction follows the outline's
 * real normal; the only error is the chord sag between vertices (well under 0.05 px at 64
 * segments per corner). A cheap EDT at map resolution skips the flat interior and the outside.
 */
function polygonSampler(spec: ShapeSpec, w: number, h: number, res: number, bevel: number): Sampler {
  const pts = shapePolygon(spec, w, h, 64);
  const n = pts.length;
  const ax = new Float64Array(n), ay = new Float64Array(n), ex = new Float64Array(n), ey = new Float64Array(n), ll = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % n];
    ax[i] = x0; ay[i] = y0; ex[i] = x1 - x0; ey[i] = y1 - y0; ll[i] = ex[i] * ex[i] + ey[i] * ey[i] || 1;
  }
  const gw = Math.max(1, Math.ceil(w * res)), gh = Math.max(1, Math.ceil(h * res));
  const coarse = signedDistanceFromMask(rasterizePolygon(pts, gw, gh, res), gw, gh, res);
  const margin = 1.5 / res + 1;
  return (x, y) => {
    const c = coarse[Math.min(gh - 1, Math.floor(y * res)) * gw + Math.min(gw - 1, Math.floor(x * res))];
    if (c < -(bevel + margin) || c > margin) return [c, 0, 0];
    let best = Infinity, cx = 0, cy = 0, inside = false, si = 0;
    for (let i = 0; i < n; i++) {
      const t = Math.max(0, Math.min(1, ((x - ax[i]) * ex[i] + (y - ay[i]) * ey[i]) / ll[i]));
      const px = ax[i] + t * ex[i], py = ay[i] + t * ey[i];
      const d2 = (x - px) * (x - px) + (y - py) * (y - py);
      if (d2 < best) { best = d2; cx = px; cy = py; si = i; }
      // even-odd crossing test on the same pass
      const y0 = ay[i], y1 = ay[i] + ey[i];
      if ((y0 > y) !== (y1 > y) && x < ax[i] + ((y - y0) / ey[i]) * ex[i]) inside = !inside;
    }
    const d = Math.sqrt(best);
    let nx: number, ny: number;
    if (d > 1e-6) { nx = (inside ? cx - x : x - cx) / d; ny = (inside ? cy - y : y - cy) / d; }
    else { const L = Math.sqrt(ll[si]); nx = ey[si] / L; ny = -ex[si] / L; } // on the outline: segment normal (clockwise winding)
    return [inside ? -d : d, nx, ny];
  };
}

/** EDT sampler for custom SVG paths (rasterised by Path2D in the browser). */
function rasterSampler(opts: BevelOptions, G: number): Sampler {
  const { width: w, height: h } = opts;
  const gw = Math.max(1, Math.ceil(w * G)), gh = Math.max(1, Math.ceil(h * G));
  if (!opts.rasterizeCustom) throw new Error('liquid-glass-ui: custom shapes need a rasterizer (browser only)');
  const mask = opts.rasterizeCustom(gw, gh, G);
  const sd = blur3(signedDistanceFromMask(mask, gw, gh, G), gw, gh);
  const at = (cx: number, cy: number) => sd[Math.min(gh - 1, Math.max(0, cy)) * gw + Math.min(gw - 1, Math.max(0, cx))];
  // bilinear sample at element px (x, y): cell centres are at (i + .5) / G
  const bil = (x: number, y: number) => {
    const fx = x * G - 0.5, fy = y * G - 0.5;
    const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    return (at(x0, y0) * (1 - tx) + at(x0 + 1, y0) * tx) * (1 - ty) + (at(x0, y0 + 1) * (1 - tx) + at(x0 + 1, y0 + 1) * tx) * ty;
  };
  // gradient stencil: wider than the EDT staircase (about 1 cell) but well below the curvature
  // scale of the bevel, which keeps normals within a couple of degrees of the true ones
  const e = Math.max(1 / G, 1.5);
  return (x, y) => {
    const d = bil(x, y);
    let gx = bil(x + e, y) - bil(x - e, y);
    let gy = bil(x, y + e) - bil(x, y - e);
    const len = Math.hypot(gx, gy) || 1;
    gx /= len; gy /= len;
    return [d, gx, gy];
  };
}

/** Pure computation of the bevel map (no DOM, except rasterizeCustom for custom shapes). */
export function computeBevelField(opts: BevelOptions): BevelField {
  const w = Math.max(1, opts.width), h = Math.max(1, opts.height);
  const analytic = hasAnalyticSDF(opts.shape);
  const maxMap = opts.maxMapSize ?? (analytic ? 640 : 384);
  const res = opts.resolution ?? Math.min(1, maxMap / Math.max(w, h));
  const gw = Math.max(1, Math.ceil(w * res)), gh = Math.max(1, Math.ceil(h * res));
  const bevel = Math.min(Math.min(w, h) / 2, opts.bevelWidth ?? autoBevel(w, h));
  const sample = analytic
    ? analyticSampler(opts.shape, w, h)
    : opts.shape.kind === 'custom'
      ? rasterSampler({ ...opts, width: w, height: h }, res * (opts.supersample ?? 3))
      : polygonSampler(opts.shape, w, h, res, bevel);

  const a = ((opts.lightAngle ?? -45) * Math.PI) / 180;
  const Lx = Math.sin(a), Ly = -Math.cos(a);
  const sign = opts.refraction >= 0 ? -1 : 1;
  const refl = Math.max(0, Math.min(1, opts.reflection));

  const n = gw * gh;
  const dx = new Float32Array(n), dy = new Float32Array(n), spec = new Float32Array(n);
  let maxShift = 0;
  for (let gy = 0; gy < gh; gy++) {
    for (let gx = 0; gx < gw; gx++) {
      const x = (gx + 0.5) / res, y = (gy + 0.5) / res;
      const [d, nx, ny] = sample(x, y);
      const t = -d;
      if (t <= 0 || bevel <= 0) continue;
      const u = 1 - t / bevel;
      if (u <= 0) continue; // flat optical centre: exactly zero distortion
      const i = gy * gw + gx;
      const s = bevel * refractedShift(u, opts.refraction);
      dx[i] = sign * s * nx;
      dy[i] = sign * s * ny;
      if (s > maxShift) maxShift = s;
      if (refl > 0) {
        const ndl = nx * Lx + ny * Ly;
        const rim = smoothstep(0.35, 1, u) * Math.pow(u, 3);
        const lit = Math.pow(Math.max(0, ndl), 2) + 0.35 * Math.pow(Math.max(0, -ndl), 2);
        spec[i] = Math.min(1, refl * rim * lit * 1.6);
      }
    }
  }

  const scale = 2 * maxShift;
  const pixels = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    pixels[o] = scale ? Math.round(255 * (0.5 + dx[i] / scale)) : 128;
    pixels[o + 1] = scale ? Math.round(255 * (0.5 + dy[i] / scale)) : 128;
    pixels[o + 2] = Math.round(255 * spec[i]);
    pixels[o + 3] = 255;
  }
  return { gw, gh, pixels, scale, maxShift, bevel, resolution: res, dx, dy };
}

/* ------------------------------------------------------------ browser layer */

export interface BevelMap extends BevelField {
  /** data: URL of the map, ready for <feImage href>. */
  url: string;
}

function makeCanvas(w: number, h: number): HTMLCanvasElement | OffscreenCanvas {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

/** Path2D rasteriser for custom SVG paths (browser only). */
export function svgPathRasterizer(spec: ShapeSpec, w: number, h: number) {
  return (gw: number, gh: number, scale: number): Uint8Array => {
    const c = makeCanvas(gw, gh);
    const ctx = c.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
    const mask = new Uint8Array(gw * gh);
    if (!ctx || !spec.path) return mask;
    const [sx, sy, tx, ty] = customPathTransform(spec, w, h);
    ctx.setTransform(sx * scale, 0, 0, sy * scale, tx * scale, ty * scale);
    ctx.fillStyle = '#000';
    ctx.fill(new Path2D(spec.path));
    const data = ctx.getImageData(0, 0, gw, gh).data;
    for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3] >= 128 ? 1 : 0;
    return mask;
  };
}

function toDataURL(field: BevelField): string {
  const c = document.createElement('canvas');
  c.width = field.gw; c.height = field.gh;
  const ctx = c.getContext('2d');
  if (!ctx) return '';
  ctx.putImageData(new ImageData(field.pixels as Uint8ClampedArray<ArrayBuffer>, field.gw, field.gh), 0, 0);
  return c.toDataURL('image/png');
}

const cache = new Map<string, BevelMap>();
const CACHE_SIZE = 48;

/** Compute (or reuse) the bevel map for an element and encode it as a PNG data URL. */
export function generateBevelMap(opts: BevelOptions): BevelMap {
  const key = JSON.stringify([
    Math.round(opts.width), Math.round(opts.height), opts.shape,
    Math.round(opts.refraction * 100), Math.round(opts.reflection * 100),
    opts.bevelWidth == null ? null : Math.round(opts.bevelWidth * 10),
    Math.round(opts.lightAngle ?? -45), opts.resolution ?? null, opts.maxMapSize ?? null,
  ]);
  const hit = cache.get(key);
  if (hit) {
    cache.delete(key); cache.set(key, hit); // LRU touch
    return hit;
  }
  const field = computeBevelField({
    ...opts,
    rasterizeCustom: opts.rasterizeCustom ?? (opts.shape.kind === 'custom' ? svgPathRasterizer(opts.shape, opts.width, opts.height) : undefined),
  });
  const map: BevelMap = { ...field, url: toDataURL(field) };
  cache.set(key, map);
  if (cache.size > CACHE_SIZE) cache.delete(cache.keys().next().value as string);
  return map;
}
