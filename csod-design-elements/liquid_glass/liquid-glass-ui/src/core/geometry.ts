/**
 * Shape geometry for liquid-glass-ui.
 *
 * Everything here is pure (no DOM) so it can be unit-tested in Node.
 *
 * Coordinate system: element pixels, origin top-left, y down. "Signed distance"
 * is negative inside the shape, positive outside, zero on the perimeter.
 */

export type ShapeKind = 'squircle' | 'superellipse' | 'pill' | 'circle' | 'rect' | 'custom';

export interface ShapeSpec {
  kind: ShapeKind;
  /**
   * Corner radius in px for `squircle` and `rect`. Clamped to half the shorter side.
   * When omitted, the radius comes from the concentric context (or a default).
   */
  radius?: number;
  /**
   * Superellipse exponent n in |x/a|^n + |y/b|^n = 1.
   * `squircle`: exponent of each continuous corner (default 5, close to iOS corners; 2 = circular arc).
   * `superellipse`: exponent of the whole Lamé curve spanning the box (default 4).
   */
  exponent?: number;
  /** `custom`: SVG path data. */
  path?: string;
  /** `custom`: coordinate space of `path` as [minX, minY, width, height]. Defaults to the element box. */
  viewBox?: readonly [number, number, number, number];
  /** `custom`: keep the path's aspect ratio (centred, "meet") instead of stretching to the box. Default true. */
  preserveAspectRatio?: boolean;
}

export type Point = readonly [number, number];

export const DEFAULT_SQUIRCLE_EXPONENT = 5;
export const DEFAULT_SUPERELLIPSE_EXPONENT = 4;
export const DEFAULT_RADIUS = 24;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Concentric corner rule: a nested surface's radius is the parent's radius minus the gap between them. */
export function concentricRadius(outerRadius: number, padding: number): number {
  return Math.max(0, outerRadius - padding);
}

/** The effective corner radius of a shape in a w x h box. */
export function resolveRadius(spec: ShapeSpec, w: number, h: number): number {
  const half = Math.min(w, h) / 2;
  switch (spec.kind) {
    case 'pill':
    case 'circle':
      return half;
    case 'squircle':
    case 'rect':
      return clamp(spec.radius ?? DEFAULT_RADIUS, 0, half);
    case 'superellipse':
      return half;
    default:
      return clamp(spec.radius ?? DEFAULT_RADIUS, 0, half);
  }
}

/** True when the shape has a closed-form signed distance function (exact, no rasterisation needed). */
export function hasAnalyticSDF(spec: ShapeSpec): boolean {
  if (spec.kind === 'rect' || spec.kind === 'pill' || spec.kind === 'circle') return true;
  if (spec.kind === 'squircle' && (spec.exponent ?? DEFAULT_SQUIRCLE_EXPONENT) === 2) return true;
  if (spec.kind === 'superellipse' && (spec.exponent ?? DEFAULT_SUPERELLIPSE_EXPONENT) === 2) return true;
  return false;
}

/* ------------------------------------------------------------ exact SDFs */

/** Exact signed distance to a rounded rectangle of size w x h (corner radius r) at point (x, y). */
export function sdRoundedRect(x: number, y: number, w: number, h: number, r: number): number {
  const px = Math.abs(x - w / 2) - (w / 2 - r);
  const py = Math.abs(y - h / 2) - (h / 2 - r);
  const ox = Math.max(px, 0), oy = Math.max(py, 0);
  return Math.hypot(ox, oy) + Math.min(Math.max(px, py), 0) - r;
}

/** Exact signed distance to an axis-aligned ellipse is not closed-form; a circle is. */
export function sdCircle(x: number, y: number, cx: number, cy: number, r: number): number {
  return Math.hypot(x - cx, y - cy) - r;
}

/**
 * Exact signed distance for the analytic shapes (see hasAnalyticSDF).
 * Circles are centred in the box with radius min(w, h) / 2.
 */
export function analyticSDF(spec: ShapeSpec, w: number, h: number): (x: number, y: number) => number {
  if (spec.kind === 'circle') {
    const r = Math.min(w, h) / 2;
    return (x, y) => sdCircle(x, y, w / 2, h / 2, r);
  }
  if (spec.kind === 'superellipse') {
    // exponent 2 superellipse spanning the box is an ellipse; only exact for a circle box.
    const r = Math.min(w, h) / 2;
    return (x, y) => sdCircle(x, y, w / 2, h / 2, r);
  }
  const r = resolveRadius(spec, w, h);
  return (x, y) => sdRoundedRect(x, y, w, h, r);
}

/* ------------------------------------------------------------ outlines */

/** Signed power that keeps the sign: sgn(v)|v|^p. */
const spow = (v: number, p: number) => Math.sign(v) * Math.pow(Math.abs(v), p);

/**
 * Points of a superellipse quadrant |x/a|^n + |y/b|^n = 1 for t in [t0, t1].
 * Parametrised as x = a sgn(cos t)|cos t|^(2/n), y = b sgn(sin t)|sin t|^(2/n),
 * which lies exactly on the curve for every t.
 */
function superellipseArc(cx: number, cy: number, a: number, b: number, n: number, t0: number, t1: number, steps: number): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = t0 + (t1 - t0) * (i / steps);
    pts.push([cx + a * spow(Math.cos(t), 2 / n), cy + b * spow(Math.sin(t), 2 / n)]);
  }
  return pts;
}

/**
 * Outline polygon (clockwise in screen space) for squircle / superellipse / pill / circle / rect.
 * `custom` shapes have no polygon here: they are rasterised from their SVG path.
 */
export function shapePolygon(spec: ShapeSpec, w: number, h: number, stepsPerCorner = 32): Point[] {
  const H = Math.PI / 2;
  if (spec.kind === 'superellipse') {
    const n = spec.exponent ?? DEFAULT_SUPERELLIPSE_EXPONENT;
    const steps = stepsPerCorner * 4;
    // full curve, starting at angle -pi (left) going clockwise on screen
    return superellipseArc(w / 2, h / 2, w / 2, h / 2, n, -Math.PI, Math.PI, steps).slice(0, -1);
  }
  if (spec.kind === 'circle') {
    const r = Math.min(w, h) / 2;
    return superellipseArc(w / 2, h / 2, r, r, 2, -Math.PI, Math.PI, stepsPerCorner * 4).slice(0, -1);
  }
  const r = resolveRadius(spec, w, h);
  const n = spec.kind === 'squircle' ? spec.exponent ?? DEFAULT_SQUIRCLE_EXPONENT : 2;
  if (r <= 0) return [[0, 0], [w, 0], [w, h], [0, h]];
  // Each corner is a quarter superellipse of radius r centred r in from the corner.
  return [
    ...superellipseArc(r, r, r, r, n, -Math.PI, -H, stepsPerCorner),            // top-left
    ...superellipseArc(w - r, r, r, r, n, -H, 0, stepsPerCorner),               // top-right
    ...superellipseArc(w - r, h - r, r, r, n, 0, H, stepsPerCorner),            // bottom-right
    ...superellipseArc(r, h - r, r, r, n, H, Math.PI, stepsPerCorner),          // bottom-left
  ];
}

const f = (v: number) => (Math.round(v * 100) / 100).toString();

/** SVG path data for a polygon, in px. */
export function polygonToPath(pts: readonly Point[]): string {
  if (!pts.length) return '';
  return 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
}

/**
 * SVG path data for the shape outline in a w x h box.
 * Pills, circles and circular-cornered rects use exact arcs; superelliptic shapes use a dense polygon.
 */
export function shapePath(spec: ShapeSpec, w: number, h: number): string {
  if (spec.kind === 'custom') return spec.path ?? '';
  if (spec.kind === 'circle') {
    const r = Math.min(w, h) / 2, cx = w / 2, cy = h / 2;
    return `M${f(cx - r)} ${f(cy)}A${f(r)} ${f(r)} 0 1 1 ${f(cx + r)} ${f(cy)}A${f(r)} ${f(r)} 0 1 1 ${f(cx - r)} ${f(cy)}Z`;
  }
  const n = spec.kind === 'squircle' ? spec.exponent ?? DEFAULT_SQUIRCLE_EXPONENT : 2;
  if ((spec.kind === 'pill' || spec.kind === 'rect' || spec.kind === 'squircle') && n === 2) {
    const r = resolveRadius(spec, w, h);
    return `M${f(r)} 0H${f(w - r)}A${f(r)} ${f(r)} 0 0 1 ${f(w)} ${f(r)}V${f(h - r)}A${f(r)} ${f(r)} 0 0 1 ${f(w - r)} ${f(h)}`
      + `H${f(r)}A${f(r)} ${f(r)} 0 0 1 0 ${f(h - r)}V${f(r)}A${f(r)} ${f(r)} 0 0 1 ${f(r)} 0Z`;
  }
  return polygonToPath(shapePolygon(spec, w, h));
}

/**
 * Affine transform [scaleX, scaleY, translateX, translateY] that maps a custom path's
 * viewBox into a w x h box (centred "meet" when preserveAspectRatio, else stretched).
 */
export function customPathTransform(spec: ShapeSpec, w: number, h: number): [number, number, number, number] {
  const [vx, vy, vw, vh] = spec.viewBox ?? [0, 0, w, h];
  let sx = w / vw, sy = h / vh;
  if (spec.preserveAspectRatio !== false) {
    const s = Math.min(sx, sy);
    sx = sy = s;
  }
  const tx = (w - vw * sx) / 2 - vx * sx;
  const ty = (h - vh * sy) / 2 - vy * sy;
  return [sx, sy, tx, ty];
}

/* ------------------------------------------------------------ rasterising */

/**
 * Scanline-fill a polygon into a binary mask (1 = inside) of gw x gh cells,
 * sampling each cell at its centre. `scale` = grid cells per element px.
 * Exact for the given polygon: a cell is inside iff its centre is inside (even-odd rule).
 */
export function rasterizePolygon(pts: readonly Point[], gw: number, gh: number, scale: number): Uint8Array {
  const mask = new Uint8Array(gw * gh);
  const n = pts.length;
  const xs: number[] = [];
  for (let gy = 0; gy < gh; gy++) {
    const y = (gy + 0.5) / scale;
    xs.length = 0;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [xi, yi] = pts[i], [xj, yj] = pts[j];
      if ((yi > y) !== (yj > y)) xs.push(xi + (y - yi) * (xj - xi) / (yj - yi));
    }
    xs.sort((a, b) => a - b);
    for (let k = 0; k + 1 < xs.length; k += 2) {
      // cells whose centre (gx + .5) / scale lies in [xs[k], xs[k+1])
      const a = Math.max(0, Math.ceil(xs[k] * scale - 0.5));
      const b = Math.min(gw - 1, Math.ceil(xs[k + 1] * scale - 0.5) - 1);
      mask.fill(1, gy * gw + a, gy * gw + b + 1);
    }
  }
  return mask;
}
