import { test } from 'node:test';
import assert from 'node:assert/strict';
import { rasterizePolygon, shapePolygon, sdCircle, sdRoundedRect } from '../src/core/geometry.ts';
import { signedDistanceFromMask } from '../src/core/edt.ts';
import { autoBevel, autoShadow, computeBevelField, refractedShift } from '../src/core/sdf-bevel-generator.ts';

/** Max |EDT - exact| over cells within `band` px of the perimeter. */
function edtError(pts: ReturnType<typeof shapePolygon>, w: number, h: number, scale: number, exact: (x: number, y: number) => number, band: number) {
  const gw = w * scale, gh = h * scale;
  const sd = signedDistanceFromMask(rasterizePolygon(pts, gw, gh, scale), gw, gh, scale);
  let max = 0;
  for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
    const x = (gx + 0.5) / scale, y = (gy + 0.5) / scale;
    const e = exact(x, y);
    if (Math.abs(e) > band) continue;
    max = Math.max(max, Math.abs(sd[gy * gw + gx] - e));
  }
  return max;
}

test('EDT signed distance matches the exact circle SDF to within 0.5 / scale px', () => {
  const w = 160, h = 160, r = 70;
  const pts = shapePolygon({ kind: 'circle' }, w - 20, h - 20, 256).map(([x, y]) => [x + 10, y + 10] as const);
  for (const scale of [1, 2, 4]) {
    const err = edtError(pts, w, h, scale, (x, y) => sdCircle(x, y, 80, 80, r), 30);
    assert.ok(err <= 0.5 / scale + 0.08, `scale ${scale}: max error ${err.toFixed(3)} px`);
  }
});

test('EDT signed distance matches the exact rounded-rect SDF (bevel band)', () => {
  const w = 240, h = 140, r = 30;
  const pts = shapePolygon({ kind: 'rect', radius: r }, w, h, 128);
  const err = edtError(pts, w, h, 2, (x, y) => sdRoundedRect(x, y, w, h, r), 40);
  assert.ok(err <= 0.33, `max error ${err.toFixed(3)} px`);
});

test('flat optical centre: exactly zero displacement and no specular', () => {
  const f = computeBevelField({ width: 300, height: 200, shape: { kind: 'rect', radius: 24 }, refraction: 1, reflection: 1, resolution: 1 });
  const o = (100 * f.gw + 150) * 4;
  assert.deepEqual([...f.pixels.slice(o, o + 4)], [128, 128, 0, 255]);
  // every cell deeper than the bevel is neutral
  let bad = 0;
  for (let y = 0; y < f.gh; y++) for (let x = 0; x < f.gw; x++) {
    const d = Math.min(x + 0.5, y + 0.5, f.gw - x - 0.5, f.gh - y - 0.5);
    const i = (y * f.gw + x) * 4;
    if (d > f.bevel + 30 && (f.pixels[i] !== 128 || f.pixels[i + 1] !== 128)) bad++;
  }
  assert.equal(bad, 0);
});

test('refraction is perpendicular to the perimeter: left edge pushes along x only', () => {
  const f = computeBevelField({ width: 300, height: 200, shape: { kind: 'rect', radius: 24 }, refraction: 1, reflection: 0, resolution: 1 });
  // the Snell shift concentrates near the rim, so probe a quarter of the bevel in from the edge
  const y = 100, x = Math.round(f.bevel * 0.25);
  const i = (y * f.gw + x) * 4;
  assert.ok(f.pixels[i] > 150, `convex: samples inward (+x), R=${f.pixels[i]}`);
  assert.ok(Math.abs(f.pixels[i + 1] - 128) <= 1, `no vertical component, G=${f.pixels[i + 1]}`);
  const g = computeBevelField({ width: 300, height: 200, shape: { kind: 'rect', radius: 24 }, refraction: -1, reflection: 0, resolution: 1 });
  assert.ok(g.pixels[i] < 116, `concave flips direction, R=${g.pixels[i]}`);
});

/** Worst angle (deg) between the map's displacement and the inward normal of a Lamé curve, at two bevel depths. */
function lameNormalError(f: ReturnType<typeof computeBevelField>, w: number, h: number, n: number) {
  const a = w / 2, b = h / 2;
  let worst = 0, checked = 0;
  for (const depth of [0.15, 0.45]) for (const t of [0.35, 0.6, 0.785, 1.0, 1.25, 2.2, 3.5, 4.4, 5.6]) {
    // boundary point, then step inward along the exact normal to the middle of the bevel
    const bx = a * Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** (2 / n), by = b * Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** (2 / n);
    let nx = (n * Math.sign(bx) * Math.abs(bx) ** (n - 1)) / a ** n, ny = (n * Math.sign(by) * Math.abs(by) ** (n - 1)) / b ** n;
    const len = Math.hypot(nx, ny); nx /= len; ny /= len;
    const px = a + bx - nx * f.bevel * depth, py = b + by - ny * f.bevel * depth;
    const i = Math.floor(py) * f.gw + Math.floor(px);
    const dx = f.dx[i], dy = f.dy[i];
    if (Math.hypot(dx, dy) < 1e-4) continue;
    // convex: displacement points inward, i.e. along -normal
    const cos = (dx * -nx + dy * -ny) / Math.hypot(dx, dy);
    worst = Math.max(worst, (Math.acos(Math.min(1, cos)) * 180) / Math.PI);
    checked++;
  }
  return { worst, checked };
}

test('superellipse refraction follows the true normal of the Lamé curve (exact polygon distance)', () => {
  for (const n of [3, 4, 6]) {
    const f = computeBevelField({ width: 300, height: 200, shape: { kind: 'superellipse', exponent: n }, refraction: 1, reflection: 0, resolution: 1 });
    const { worst, checked } = lameNormalError(f, 300, 200, n);
    assert.ok(checked >= 16, `n=${n}: checked ${checked} points`);
    assert.ok(worst < 2, `n=${n}: worst angular error ${worst.toFixed(2)} deg`);
  }
});

test('custom-path (EDT) engine: normals within 3 degrees on a superellipse outline', () => {
  const n = 4, w = 300, h = 200;
  const f = computeBevelField({
    width: w, height: h, shape: { kind: 'custom', path: 'unused in tests' }, refraction: 1, reflection: 0, resolution: 1,
    rasterizeCustom: (gw, gh, scale) => rasterizePolygon(shapePolygon({ kind: 'superellipse', exponent: n }, w, h, 128), gw, gh, scale),
  });
  const { worst, checked } = lameNormalError(f, w, h, n);
  assert.ok(checked >= 16);
  assert.ok(worst < 3, `worst angular error ${worst.toFixed(2)} deg`);
});

test('zero refraction gives an identity map', () => {
  const f = computeBevelField({ width: 120, height: 60, shape: { kind: 'pill' }, refraction: 0, reflection: 0 });
  assert.equal(f.scale, 0);
  for (let i = 0; i < f.pixels.length; i += 4) { assert.equal(f.pixels[i], 128); assert.equal(f.pixels[i + 1], 128); }
});

test('custom shapes use the supplied rasteriser', () => {
  let called = 0;
  const f = computeBevelField({
    width: 100, height: 100, shape: { kind: 'custom', path: 'M0 0H100V100H0Z' }, refraction: 1, reflection: 0,
    rasterizeCustom: (gw, gh, scale) => { called++; return rasterizePolygon(shapePolygon({ kind: 'circle' }, 100, 100, 64), gw, gh, scale); },
  });
  assert.equal(called, 1);
  assert.ok(f.maxShift > 0);
});

test('bevel scales with area: droplet-like on small controls, thick glass on big blocks', () => {
  const ratio = (w: number, h: number) => autoBevel(w, h) / (Math.min(w, h) / 2);
  assert.ok(Math.abs(autoBevel(24, 24) - 9.2) < 0.1);
  assert.ok(autoBevel(600, 400) > autoBevel(300, 200) && autoBevel(300, 200) > autoBevel(64, 30));
  assert.ok(ratio(38, 26) > 0.75, `thumb ratio ${ratio(38, 26)}`);
  assert.ok(ratio(600, 400) < 0.3, `block ratio ${ratio(600, 400)}`);
  assert.ok(autoBevel(10, 400) <= 5, 'never wider than half the short side');
  assert.ok(autoShadow(600, 400).blur > autoShadow(64, 30).blur && autoShadow(600, 400).y > autoShadow(64, 30).y);
});

test('Snell shift: zero at the flat interior, grows across the bevel, stays finite at the rim', () => {
  assert.equal(refractedShift(0, 1), 0);
  assert.ok(refractedShift(0.5, 1) > refractedShift(0.2, 1));
  assert.ok(Number.isFinite(refractedShift(1, 2)) && refractedShift(1, 2) < 1);
  assert.ok(refractedShift(0.7, 2) > refractedShift(0.7, 0.5), 'higher index bends more');
});
