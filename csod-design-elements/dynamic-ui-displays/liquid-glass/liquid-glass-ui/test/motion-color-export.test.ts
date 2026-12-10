import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Spring, dampingRatio, stretchFromVelocity } from '../src/core/spring.ts';
import { dominantEdgeColor, luminance, parseCssRgb } from '../src/core/color.ts';
import { toCSSTokens, toJSX } from '../src/core/export.ts';
import { DEFAULT_MATERIAL, resolveMaterial } from '../src/core/material.ts';

function run(cfg: { stiffness: number; damping: number }, hz: number, seconds: number) {
  const s = new Spring(0, cfg);
  s.target = 100;
  let peak = 0;
  for (let t = 0; t < seconds; t += 1 / hz) { s.step(1 / hz); peak = Math.max(peak, s.value); }
  return { value: s.value, peak };
}

test('spring settles on the target', () => {
  assert.equal(run({ stiffness: 320, damping: 26 }, 60, 3).value, 100);
});

test('under-damped springs overshoot; critically damped ones do not', () => {
  const bouncy = { stiffness: 300, damping: 8 };
  const critical = { stiffness: 300, damping: 2 * Math.sqrt(300) };
  assert.ok(dampingRatio(bouncy) < 1 && Math.abs(dampingRatio(critical) - 1) < 1e-9);
  assert.ok(run(bouncy, 60, 2).peak > 110);
  assert.ok(run(critical, 60, 2).peak <= 100.0001);
});

test('spring is frame-rate independent (60 Hz vs 144 Hz)', () => {
  const a = new Spring(0, { stiffness: 320, damping: 20 }); a.target = 1;
  const b = new Spring(0, { stiffness: 320, damping: 20 }); b.target = 1;
  for (let i = 0; i < 30; i++) a.step(1 / 60);    // 0.5 s
  for (let i = 0; i < 72; i++) b.step(1 / 144);   // 0.5 s
  assert.ok(Math.abs(a.value - b.value) < 2e-3, `${a.value} vs ${b.value}`);
});

test('velocity stretch preserves area and respects elasticity', () => {
  const [x, y] = stretchFromVelocity(2000, 1);
  assert.ok(Math.abs(x * y - 1) < 1e-12 && x > 1.5);
  assert.deepEqual(stretchFromVelocity(2000, 0), [1, 1]);
  assert.ok(stretchFromVelocity(400, 1)[0] < stretchFromVelocity(1200, 1)[0]);
});

test('dominant edge colour ignores the centre and prefers saturated pixels', () => {
  const w = 40, h = 40, px = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const o = (y * w + x) * 4;
    const edge = x < 5 || y < 5 || x >= 35 || y >= 35;
    const grey = (x + y) % 3 === 0; // a third of the edge is grey
    const c = edge ? (grey ? [200, 200, 200] : [250, 70, 22]) : [10, 120, 255];
    px.set([...c, 255], o);
  }
  const [r, g, b] = dominantEdgeColor(px, w, h, 0.125);
  assert.ok(r > 230 && g < 90 && b < 40, `got ${r},${g},${b}`);
});

test('luminance and CSS colour parsing', () => {
  assert.equal(luminance([255, 255, 255]), 1);
  assert.equal(luminance([0, 0, 0]), 0);
  assert.deepEqual(parseCssRgb('rgba(250, 70, 22, 0.5)'), [[250, 70, 22], 0.5]);
  assert.deepEqual(parseCssRgb('rgb(1 2 3 / 40%)'), [[1, 2, 3], 0.4]);
});

test('material resolution: props > provider > defaults', () => {
  const m = resolveMaterial({ blur: 9, opacity: undefined }, { blur: 3, opacity: 0.2 });
  assert.equal(m.blur, 9);
  assert.equal(m.opacity, 0.2);
  assert.equal(m.stiffness, DEFAULT_MATERIAL.stiffness);
});

test('export: JSX names the archetype and carries every non-default value; CSS tokens are complete', () => {
  const material = { ...DEFAULT_MATERIAL, refraction: 1.2, tintColor: '#FA4616' };
  const jsx = toJSX({ archetype: 'frame', shape: 'squircle', radius: 30, exponent: 5, material });
  assert.match(jsx, /^<LiquidFrame/);
  assert.match(jsx, /refraction=\{1\.2\}/);
  assert.match(jsx, /tintColor="#FA4616"/);
  assert.match(jsx, /radius=\{30\}/);
  assert.doesNotMatch(jsx, /stiffness=/, 'defaults omitted');
  assert.match(toJSX({ archetype: 'toggle', shape: 'pill', material }), /^<LiquidToggle[\s\S]*\/>$/);
  assert.match(toJSX({ archetype: 'block', shape: 'custom', path: 'M0 0Z', viewBox: [0, 0, 10, 10], material }), /path="M0 0Z"[\s\S]*viewBox=\{\[0,0,10,10\]\}/);
  const css = toCSSTokens({ archetype: 'block', shape: 'squircle', radius: 30, exponent: 5, material });
  for (const k of ['--lg-tint', '--lg-opacity', '--lg-refraction', '--lg-blur', '--lg-reflection', '--lg-glow', '--lg-spring-stiffness', '--lg-spring-damping', '--lg-elasticity', '--lg-radius', '--lg-exponent'])
    assert.ok(css.includes(k + ':'), k);
});
