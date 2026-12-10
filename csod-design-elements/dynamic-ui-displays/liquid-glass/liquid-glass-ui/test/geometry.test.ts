import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  concentricRadius, resolveRadius, sdRoundedRect, sdCircle, shapePolygon, shapePath, rasterizePolygon,
  customPathTransform, hasAnalyticSDF, type Point,
} from '../src/core/geometry.ts';

const near = (a: number, b: number, eps: number, msg?: string) =>
  assert.ok(Math.abs(a - b) <= eps, `${msg ?? ''} expected ${b} ± ${eps}, got ${a}`);

test('concentric radius: inner = max(0, outer - padding)', () => {
  assert.equal(concentricRadius(28, 8), 20);
  assert.equal(concentricRadius(40, 24), 16);
  assert.equal(concentricRadius(6, 10), 0);
  // nesting composes: 40 -> pad 10 -> 30 -> pad 10 -> 20
  assert.equal(concentricRadius(concentricRadius(40, 10), 10), 20);
});

test('radius resolution: pills/circles use half the short side; corners clamp', () => {
  assert.equal(resolveRadius({ kind: 'pill' }, 120, 40), 20);
  assert.equal(resolveRadius({ kind: 'circle' }, 80, 80), 40);
  assert.equal(resolveRadius({ kind: 'squircle', radius: 500 }, 120, 40), 20);
  assert.equal(resolveRadius({ kind: 'squircle', radius: 12 }, 120, 40), 12);
});

test('exact rounded-rect SDF: interior, edges, corners', () => {
  const w = 200, h = 100, r = 20;
  near(sdRoundedRect(100, 50, w, h, r), -50, 1e-9, 'centre');
  near(sdRoundedRect(0, 50, w, h, r), 0, 1e-9, 'left edge');
  near(sdRoundedRect(100, 0, w, h, r), 0, 1e-9, 'top edge');
  near(sdRoundedRect(-10, 50, w, h, r), 10, 1e-9, 'outside left');
  // corner: the arc centre is at (20, 20); a point at 45 degrees on the arc is on the boundary
  near(sdRoundedRect(20 - 20 * Math.SQRT1_2, 20 - 20 * Math.SQRT1_2, w, h, r), 0, 1e-9, 'on corner arc');
  near(sdRoundedRect(0, 0, w, h, r), 20 * Math.SQRT2 - 20, 1e-9, 'box corner is outside the arc');
  near(sdCircle(3, 4, 0, 0, 5), 0, 1e-12);
});

test('squircle corner points lie exactly on |x/r|^n + |y/r|^n = 1', () => {
  for (const n of [2, 4, 5, 7.5]) {
    const w = 300, h = 180, r = 60;
    const pts = shapePolygon({ kind: 'squircle', radius: r, exponent: n }, w, h, 48);
    // top-left corner arc is centred at (r, r)
    const corner = pts.filter(([x, y]) => x <= r + 1e-9 && y <= r + 1e-9);
    assert.ok(corner.length > 40);
    for (const [x, y] of corner) near(Math.abs((x - r) / r) ** n + Math.abs((y - r) / r) ** n, 1, 1e-9, `n=${n}`);
  }
});

test('superellipse n=2 in a square is a circle', () => {
  const pts = shapePolygon({ kind: 'superellipse', exponent: 2 }, 100, 100, 32);
  for (const [x, y] of pts) near(Math.hypot(x - 50, y - 50), 50, 1e-9);
});

test('higher exponents fill more of the box (squarer)', () => {
  const area = (pts: Point[]) => Math.abs(pts.reduce((s, [x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return s + x * y2 - x2 * y; }, 0)) / 2;
  const a2 = area(shapePolygon({ kind: 'superellipse', exponent: 2 }, 100, 100, 64));
  const a4 = area(shapePolygon({ kind: 'superellipse', exponent: 4 }, 100, 100, 64));
  const a10 = area(shapePolygon({ kind: 'superellipse', exponent: 10 }, 100, 100, 64));
  near(a2, Math.PI * 2500, 5, 'circle area');
  assert.ok(a2 < a4 && a4 < a10 && a10 < 10000);
});

test('scanline rasteriser matches the polygon area', () => {
  const w = 240, h = 160, scale = 2;
  const pts = shapePolygon({ kind: 'squircle', radius: 50, exponent: 5 }, w, h, 64);
  const exact = Math.abs(pts.reduce((s, [x, y], i) => { const [x2, y2] = pts[(i + 1) % pts.length]; return s + x * y2 - x2 * y; }, 0)) / 2;
  const mask = rasterizePolygon(pts, w * scale, h * scale, scale);
  const filled = mask.reduce((s, v) => s + v, 0) / (scale * scale);
  near(filled, exact, exact * 0.003, 'area');
});

test('paths: exact arcs for circular shapes, polygon for squircles', () => {
  assert.match(shapePath({ kind: 'pill' }, 120, 40), /A20 20 0 0 1/);
  assert.match(shapePath({ kind: 'circle' }, 50, 50), /A25 25 0 1 1/);
  assert.doesNotMatch(shapePath({ kind: 'squircle', radius: 20, exponent: 5 }, 120, 60), /A/);
  assert.equal(hasAnalyticSDF({ kind: 'squircle', exponent: 2 }), true);
  assert.equal(hasAnalyticSDF({ kind: 'squircle', exponent: 5 }), false);
});

test('custom path transform: meet-fit centres the viewBox', () => {
  const [sx, sy, tx, ty] = customPathTransform({ kind: 'custom', viewBox: [0, 0, 100, 50] }, 400, 400);
  assert.equal(sx, 4); assert.equal(sy, 4); assert.equal(tx, 0); assert.equal(ty, 100);
  const s = customPathTransform({ kind: 'custom', viewBox: [10, 10, 100, 50], preserveAspectRatio: false }, 200, 200);
  assert.deepEqual(s, [2, 4, -20, -40]);
});
