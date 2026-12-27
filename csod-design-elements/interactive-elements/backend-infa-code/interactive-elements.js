/* interactive-elements: the shared core of the interactive proposal elements. The glass, type, looks and controls are the
   approved display-cards-stack ones, so an element and a display card look like one set. Load in this order:
     ../../display-cards-stack/container-library/{liquid-controls,container-library,stat-container-cards/stat-container-cards}.js
     interactive-elements.js, then the <element>/<element>.js files you use (and the matching .css files).

     const e = csod.interactive.mount(el, 'roi-calculator', { look: 'light', data: {...}, design: {...} });
     e.state();                          // what the visitor has chosen, as plain JSON
     e.set({ data, design }); e.setLook('dark'); e.replay(); e.destroy();
     el.addEventListener('csod:interactive', ev => ev.detail);   // { name, state } after every change
     csod.interactive.elements           // name -> label, sample data, tuning ranges

   data is plain JSON merged over the sample, so pass only what differs. Text is escaped; **double asterisks** mark emphasis.
   The glass never changes size while something moves: every part that switches reserves its tallest state. */
(function () {
'use strict';
var C = window.csod || {};
if (!C.cardSet || !C.containerTypes) throw new Error('interactive-elements.js needs container-library.js and stat-container-cards.js first');
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, uid = 0, E = {};
/* the approved looks, with the same clear-glass buttons as the number cards */
var S = C.cardSet('interactiveCards', { light: { buttonColor: '#0f7a4f', buttonVariant: 'glass' }, dark: { shellPadding: 40, buttonVariant: 'glass' }, clean: { buttonColor: '#0f7a4f', buttonVariant: 'glass' } });
/* tokens these elements add to the engine's. Each is a design option and a --ie-* CSS variable */
var OWN = { heroSize: 72, rowGap: 12, chartHeight: 232, playTime: 7, tileRadius: 20, tilePadding: 22, tileOpacity: .5, linkWidth: 3, cellHeight: 36, cellGap: 5, cellRadius: 10, cellOpacity: .42, barHeight: 44, scanTime: .42 };
var PX = { heroSize: 1, rowGap: 1, tileRadius: 1, tilePadding: 1, linkWidth: 1, cellHeight: 1, cellGap: 1, cellRadius: 1, barHeight: 1 };

/* ---------------------------------------------------------------- helpers for the elements */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b class="em">$1</b>'); }
function plain(s) { return String(s == null ? '' : s).replace(/\*\*/g, ''); }
function arr(a) { return Array.isArray(a) ? a : []; }
function num(v) { v = +v; return isFinite(v) ? v : 0; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function $$(r, s) { return [].slice.call(r.querySelectorAll(s)); }
function fmt(v, f) {
  v = num(v); var a = Math.abs(v), n = function (d) { return a.toLocaleString('en-AU', { maximumFractionDigits: d }); };
  var t = f === 'money' ? '$' + n(0) : f === 'moneyShort' ? '$' + (a >= 1e6 ? +(a / 1e6).toFixed(1) + 'M' : a >= 1e3 ? +(a / 1e3).toFixed(a < 1e4 ? 1 : 0) + 'K' : n(0)) : f === 'percent' ? n(0) + '%' : f === 'hours' ? n(0) + ' hrs' : f === 'times' ? n(1) + ' times' : f === 'months' ? n(1) + (a === 1 ? ' month' : ' months') : n(1);
  return (v < 0 && /[1-9]/.test(t) ? '\u2212' : '') + t;
}
/* numbers, field names, + - * / and brackets. No eval */
function calc(src, vars) {
  var t = String(src).match(/\d+\.?\d*|[A-Za-z_]\w*|[-+*\/()]/g) || [], i = 0;
  function atom() { var k = t[i++]; if (k === '(') { var v = sum(); i++; return v; } if (k === '-') return -atom(); if (/^\d/.test(k || '')) return +k; if (!(k in vars)) throw new Error('csod.interactive: the formula "' + src + '" uses "' + k + '", which has no value'); return num(vars[k]); }
  function prod() { var v = atom(); while (t[i] === '*' || t[i] === '/') { var o = t[i++], b = atom(); v = o === '*' ? v * b : b ? v / b : 0; } return v; }
  function sum() { var v = prod(); while (t[i] === '+' || t[i] === '-') { var o = t[i++], b = prod(); v = o === '+' ? v + b : v - b; } return v; }
  return num(sum());
}
/* value drivers: { label, monthly: formula, months: how long it runs }. Returns the total after m months */
function earned(driver, vars, m) { return calc(driver.monthly, vars) * Math.min(m, driver.months || Infinity); }

function head(d, right) {
  var h = '<header class="cl-head" data-a>' + (d.kicker ? '<p class="cl-kick">' + esc(d.kicker.replace(/(^|\s)(\S)/g, function (m, a, b) { return a + b.toUpperCase(); })) + '</p>' : '') + '<h2 class="cl-h">' + md(d.title) + '</h2>' + (d.sub ? '<p class="cl-sub">' + md(d.sub) + '</p>' : '') + '</header>';
  return right ? '<div class="ie-top">' + h + '<div class="ie-ctl" data-a>' + right + '</div></div>' : h;
}
function sides(l, r, cls) { return '<div class="cl-side' + (cls ? ' ' + cls : '') + '" data-a><div>' + l + '</div><div>' + r + '</div></div>'; }
function fig(label, cls) { return '<div class="ie-fig' + (cls ? ' ' + cls : '') + '"><p class="ie-lab">' + esc(label) + '</p><p class="cl-fig">\u00a0</p></div>'; }
function note(d) { return d.note ? '<p class="cl-note" data-a>' + md(d.note) + '</p>' : ''; }
function table(cols, rows, cap) {
  return '<table class="cl-table"><caption class="cl-sr">' + esc(cap) + '</caption><thead><tr>' + cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td>' + esc(c) + '</td>' : '<th scope="row">' + esc(c) + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
}
/* a chart with the approved "View table" pill; the engine moves the pill into the title row and swaps the two in place */
function plot(title) { return '<header class="cl-head"><h3 class="cl-h3">' + esc(title) + '</h3></header><div class="cl-plot"><button type="button" class="cl-tbtn" data-glass aria-pressed="false"><span>View table</span></button><div class="cl-stack"><div class="cl-chart"><div class="cl-line ie-chart"></div></div><div class="cl-tview" inert></div></div></div>'; }

/* a liquid-glass control that follows the current design */
function control(x, slot, name, props, live) {
  slot.classList.add('cl-liq', 'cl-' + name);
  function now() { var D = x.design(); return Object.assign({ intensity: D.glassIntensity }, live && live(D)); }
  var g = C.liquidGlass.mount(slot, name, Object.assign(now(), props));
  slot.dataset.theme = x.design().theme;
  x.off.push(g.destroy); x.redraw.push(function () { g.set(now()); });
  return g;
}
function range(s) { return '<div class="ie-range"><p><span>' + esc(s.label) + '</span><output></output></p><div class="slot"></div></div>'; }
function wireRange(x, box, s, value, change) {
  var out = box.querySelector('output');
  var g = control(x, box.querySelector('.slot'), 'GlassSlider', { min: num(s.min), max: num(s.max), step: num(s.step) || 1, value: value, 'aria-label': s.label, tint: 'var(--cl-accent)', onChange: change });
  return { set: function (v) { var t = fmt(v, s.format); out.textContent = t; g.set({ value: v, 'aria-valuetext': t }); } };
}
function wireSwitch(x, slot, label, on, change, disabled) {
  var g = control(x, slot, 'GlassSwitch', { checked: on, disabled: !!disabled, 'aria-label': label, tint: 'var(--cl-switchColor)', onChange: change });
  return { set: function (v) { g.set({ checked: v }); } };
}
function wireSegs(x, slot, options, i, label, change) {
  var g = control(x, slot, 'GlassSegmented', { options: options, value: i, 'aria-label': label, onChange: change });
  return { set: function (n) { g.set({ value: n }); } };
}
function wireButton(x, slot, text, click) {
  var g = control(x, slot, 'GlassButton', { children: text, onClick: click }, function (D) { return { variant: D.buttonVariant, size: 'md', thickness: D.glassThickness, tint: /^(filled|tinted)/.test(D.buttonVariant) ? 'var(--cl-buttonColor)' : undefined }; });
  return { set: function (t) { g.set({ children: t }); } };
}
/* tabs with arrow keys */
function tabs(list, pick) {
  list.forEach(function (b, i) {
    b.addEventListener('click', function () { pick(i); });
    b.addEventListener('keydown', function (e) { var s = /Right|Down/.test(e.key) ? 1 : /Left|Up/.test(e.key) ? -1 : 0; if (!/^Arrow/.test(e.key) || !s) return; e.preventDefault(); e.stopPropagation(); var n = (i + s + list.length) % list.length; pick(n); list[n].focus(); });
  });
}
function choose(list, panels, i) {
  list.forEach(function (b, j) { b.setAttribute('aria-selected', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
  panels.forEach(function (p, j) { p.classList.toggle('on', i === j); p.inert = i !== j; });
}

function niceMax(v) { if (v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].filter(function (q) { return m <= q + 1e-9; })[0] * p; }
/* month chart. spec: { months, max, series: [{ name, color, at(m), base(m), area, step, label }], rule: { value, label }, head: month, ghost, dots: [{ m, label, on }], point: { m, v, label }, xLabel(m), rows(m) }
   Series sit on one money axis. Crosshair and tooltip follow the pointer; onMove makes the plot itself a time control. */
function chart(x, box, onMove) {
  var spec = null, W = 0, H = 0, L = 56, R = 14, T = 24, B = 30, id = 'ie' + (++uid), drag = false;
  function X(m) { return L + (W - L - R) * m / spec.months; }
  function Y(v) { return T + (H - T - B) * (1 - v / spec.max); }
  function month(e) { var r = box.getBoundingClientRect(); return clamp((e.clientX - r.left - L) / (W - L - R) * spec.months, 0, spec.months); }
  function path(f, step, to) {
    var p = '', last = 0;
    for (var m = 0; m <= to + 1e-9; m = m + .5 > to && m < to ? to : m + .5) { var v = f(m); if (step && m && Math.abs(v - last) > .5) p += 'L' + X(m).toFixed(1) + ' ' + Y(last).toFixed(1); p += (m ? 'L' : 'M') + X(m).toFixed(1) + ' ' + Y(v).toFixed(1); last = v; if (m === to) break; }
    return p;
  }
  function back(f, to) { var p = ''; for (var i = 24; i >= 0; i--) { var m = to * i / 24; p += 'L' + X(m).toFixed(1) + ' ' + Y(f(m)).toFixed(1); } return p + 'Z'; }
  function draw(s) {
    if (s) spec = s; if (!spec) return; W = box.clientWidth; H = box.clientHeight; if (!W || !H) return;
    var h = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(spec.title) + '">', n = 4, i, every = W < 420 || spec.months > 12 ? 6 : 3; if (spec.months > 24) every = W < 420 ? 12 : 6; else if (W < 340 && spec.months > 12) every = spec.months / 2;
    for (i = 0; i <= n; i++) { var v = spec.max * i / n; h += '<line class="g" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '"/><text class="ax" x="' + (L - 10) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + fmt(v, 'moneyShort') + '</text>'; }
    for (i = 0; i <= spec.months; i += every) h += '<text class="ax" x="' + X(i) + '" y="' + (H - 6) + '" text-anchor="' + (i === 0 ? 'start' : i === spec.months ? 'end' : 'middle') + '">' + esc(spec.xLabel(i)) + '</text>';
    var to = spec.head == null ? spec.months : spec.head;
    spec.series.forEach(function (q, k) {
      var base = q.base || function () { return 0; };
      if (q.area) { if (spec.head != null) h += '<path d="' + path(q.at, false, spec.months) + back(base, spec.months) + '" style="fill:' + q.color + ';opacity:.12"/>'; if (to > 0) h += '<path d="' + path(q.at, false, to) + back(base, to) + '" style="fill:' + q.color + ';opacity:' + (q.solid ? .72 : 'var(--cl-areaOpacity)') + '"/>'; }
      if (to > 0) h += '<path class="ln" pathLength="1" d="' + path(q.at, q.step, to) + '" style="stroke:' + q.color + '"/>';
    });
    if (spec.rule) h += '<line class="ref" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(spec.rule.value) + '" y2="' + Y(spec.rule.value) + '"/><text class="reft halo" text-anchor="end" x="' + (W - R - 4) + '" y="' + (Y(spec.rule.value) - 8) + '">' + esc(spec.rule.label) + '</text>';
    arr(spec.dots).forEach(function (q) { h += '<g class="ie-dot' + (q.on ? ' on' : '') + '" data-tip="' + esc(q.tip) + '" data-tipl="' + esc(q.label) + '"><circle cx="' + X(q.m) + '" cy="' + Y(0) + '" r="7"/><circle class="hit" cx="' + X(q.m) + '" cy="' + Y(0) + '" r="14"/></g>'; });
    if (spec.head != null) h += '<line class="ie-now" x1="' + X(to) + '" x2="' + X(to) + '" y1="' + (T - 10) + '" y2="' + Y(0) + '"/><circle class="ie-knob" cx="' + X(to) + '" cy="' + (T - 10) + '" r="7"/>';
    if (spec.point) { var right = X(spec.point.m) > W * .62; h += '<circle class="pt" cx="' + X(spec.point.m) + '" cy="' + Y(spec.point.v) + '" r="6" style="fill:var(--cl-ink)"/><text class="reft halo ink" x="' + (X(spec.point.m) + (right ? -12 : 12)) + '" y="' + (Y(spec.point.v) + 20) + '" text-anchor="' + (right ? 'end' : 'start') + '">' + esc(spec.point.label) + '</text>'; }
    box.innerHTML = h + '<line class="xh" y1="' + T + '" y2="' + Y(0) + '" style="visibility:hidden"/></svg>';
  }
  function off() { var l = box.querySelector('.xh'); if (l) l.style.visibility = 'hidden'; x.untip(); }
  box.addEventListener('pointermove', function (e) {
    if (!spec) return; if (drag) { onMove(month(e)); return; } if (e.target.closest('.ie-dot')) { var q = box.querySelector('.xh'); if (q) q.style.visibility = 'hidden'; return; }
    var m = Math.round(month(e)), l = box.querySelector('.xh'); if (!l) return; l.setAttribute('x1', X(m)); l.setAttribute('x2', X(m)); l.style.visibility = ''; x.tip(e.clientX, e.clientY + 14, spec.tipTitle ? spec.tipTitle(m) : 'Month ' + m, spec.rows(m));
  });
  box.addEventListener('pointerleave', function () { if (!drag) off(); });
  if (onMove) {
    box.classList.add('drag');
    box.addEventListener('pointerdown', function (e) { if (e.button) return; drag = true; box.setPointerCapture(e.pointerId); off(); onMove(month(e)); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (t) { box.addEventListener(t, function () { drag = false; }); });
  }
  x.watch(box, function () { draw(); }); x.redraw.push(function () { requestAnimationFrame(function () { draw(); }); });
  return { draw: draw };
}
/* a figure that glides to its new value */
function glide(x, node, f) {
  var now = null, raf = 0; x.off.push(function () { cancelAnimationFrame(raf); });
  return function (to, instant) {
    cancelAnimationFrame(raf); var from = now; if (from == null || instant || reduce || from === to) { now = to; node.textContent = f(to); return; }
    var t0 = performance.now(); (function step(t) { var p = clamp((t - t0) / 320, 0, 1), e = 1 - Math.pow(1 - p, 3); now = from + (to - from) * e; node.textContent = f(p < 1 ? now : to); if (p < 1) raf = requestAnimationFrame(step); else now = to; })(t0);
  };
}
var DAY = 864e5;
/* dates are kept in UTC so daylight saving never moves a day */
function date(s) { var p = String(s).split('-'); return new Date(Date.UTC(+p[0], (+p[1] || 1) - 1, +p[2] || 1)); }
function addDays(d, n) { return new Date(d.getTime() + n * DAY); }
function addMonths(d, n) { return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1)); }
function show(d, o) { return d.toLocaleDateString('en-AU', Object.assign({ timeZone: 'UTC' }, o)).replace(',', ''); }

/* ---------------------------------------------------------------- type and drawing helpers shared by the elements */
/* headers and labels: every main word capitalised, as in "Return on Investment" */
var SMALL = /^(a|an|and|as|at|but|by|for|from|in|of|on|or|per|the|to|vs|with)$/i;
function titleCase(s) { var w = String(s == null ? '' : s).split(' '); return w.map(function (q, i) { return i && i < w.length - 1 && SMALL.test(q) ? q.toLowerCase() : q.replace(/^([^A-Za-z0-9]*)([a-z])/, function (m, a, b) { return a + b.toUpperCase(); }); }).join(' '); }
function mix(a, b, p) {
  if (typeof b === 'number') return typeof a === 'number' ? a + (b - a) * p : b;
  if (Array.isArray(b)) return b.map(function (q, i) { return mix(a && a[i], q, p); });
  if (b && typeof b === 'object') { var o = {}; Object.keys(b).forEach(function (k) { o[k] = mix(a && a[k], b[k], p); }); return o; }
  return b;
}
function tx(x, y, cls, s, end) { return '<text class="' + cls + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (end ? ' text-anchor="' + end + '"' : '') + '>' + esc(s) + '</text>'; }
/* keep labels at least `gap` apart and inside lo..hi, moving each as little as possible */
function spread(ys, gap, lo, hi) {
  var o = ys.map(function (y, i) { return i; }).sort(function (a, b) { return ys[a] - ys[b]; }), r = ys.slice(), i;
  o.forEach(function (k, n) { r[k] = Math.max(r[k], n ? r[o[n - 1]] + gap : lo); });
  for (i = o.length - 1; i >= 0; i--) r[o[i]] = Math.min(r[o[i]], i === o.length - 1 ? hi : r[o[i + 1]] - gap);
  return r;
}

/* ---------------------------------------------------------------- navigation bars: the approved navigation-bar-ui, stretched to the column */
var NAV = { navOpacity: .3, navBlur: 14, navRefraction: .65, navShadow: .5, navRadius: 16, navPadding: 5, navGap: 2, navItemPadX: 10, navItemPadY: 9, navFontSize: 14, navFontWeight: 500, navStiffness: 75, navDamping: 15, navElasticity: .6, navMagnet: .25, navLabelLag: 3, navShine: .85, navDividerOpacity: .22,
  navIntelFill: .92, navIntelGlow: .75, navIntelGlowSize: 18, navIntelSpeed: 6, navIntelRing: 1, navIntelRingSpeed: 2.4, navIntelRingWidth: 1.6, navIntelTwinkle: .9 };
/* d: { intelligence: [...], selectOn }. names: option -> label, when they differ */
function wireNav(x, slot, options, d, label, change, names) {
  if (!C.mountNavBar) throw new Error('This element needs navigation-bar-ui.js first');
  var el = document.createElement('nav'), timer = 0, last = null; slot.append(el); slot.classList.add('ie-nav');
  function look() { var D = x.design(), o = { layout: D.navShape === 'pill' ? 'pill' : 'rounded-rectangle', ink: D.ink, accent: D.theme === 'dark' ? D.ink : D.accentText, glow: D.theme === 'dark' ? .15 : .5, tint: D.theme === 'dark' ? '#48484e' : '#ffffff' }; Object.keys(NAV).forEach(function (k) { o[k.charAt(3).toLowerCase() + k.slice(4)] = D[k]; }); slot.dataset.theme = D.theme; return o; }
  var bar = C.mountNavBar(el, Object.assign(look(), { items: options.map(function (s) { return { id: s, label: names ? names[s] : s }; }), active: '', title: '', label: label, intelligence: options.filter(function (s) { return arr(d.intelligence).indexOf(s) >= 0; }), onSelect: function (id) { clearTimeout(timer); change(id); } }));
  if (d.selectOn === 'hover') {
/* only real movement counts, so a page that scrolls or redraws under a still pointer never changes the choice */
    var over = null; el.addEventListener('pointermove', function (e) { var b = e.pointerType === 'mouse' && (e.movementX || e.movementY) && e.target.closest('.nv-item'); if (!b || b === over) return; over = b; clearTimeout(timer); if (b.dataset.id !== last) timer = setTimeout(function () { change(b.dataset.id); }, 140); });
    el.addEventListener('pointerleave', function () { over = null; clearTimeout(timer); });
  }
  x.off.push(function () { clearTimeout(timer); bar.destroy(); }); x.redraw.push(function () { bar.set(look()); });
  return { set: function (id) { if (id !== last) { last = id; bar.select(id); } } };
}
function months(n) { return n + (n === 1 ? '-Month' : '-Months'); }

/* ---------------------------------------------------------------- registry */
function merge(a, b) { return Object.assign({}, a, b); }
function define(name, o) {
  E[name] = o;
  C.containerTypes['ie-' + name] = { name: 'ie-' + name, group: 'Numbers', set: 'Interactive elements', label: o.label, use: o.use, data: o.data, render: o.render,
    wire: function (root, d, x) { var host = null; x.emit = function (state) { x.last = state; if (x.live) { host = host || root.closest('.ie-host'); if (host) host.dispatchEvent(new CustomEvent('csod:interactive', { bubbles: true, detail: { name: name, state: state } })); } }; root.ieState = function () { return x.last; }; x.redraw.push(function () { requestAnimationFrame(function () { $$(root, '.ie-tile.ag-glass').forEach(function (t) { t.dataset.theme = x.design().theme; }); }); }); o.wire(root, d, x); x.live = true; } };
}
function mount(el, name, opts) {
  if (!E[name]) throw new Error('csod.interactive: "' + name + '" is not loaded. Add ' + name + '/' + name + '.js to the page');
  opts = opts || {}; var look = opts.look || 'light', own = merge(opts.design), data = merge(opts.data);
  function design() { return Object.assign({}, C.containerDefaults().design, OWN, E[name].own, S.design({ look: look }), E[name].design, own); }
  function paint(D) { Object.keys(Object.assign({}, OWN, E[name].own)).forEach(function (k) { el.style.setProperty('--ie-' + k, D[k] + (PX[k] ? 'px' : '')); }); }
  var D = design(); el.classList.add('ie-host', 'ie-' + name); paint(D);
  var m = C.mountContainer(el, { type: 'ie-' + name, data: data, design: D });
  function put(k) { D = design(); if (k !== 1) E[name].scale.forEach(function (q) { D[q] = +(D[q] * k).toFixed(2); }); paint(D); m.set({ design: D }); }
  /* full-screen display: one scale for the whole design, so it fills the window in the proportions it was designed in */
  function full() { return E[name].scale && D.display === 'full' && innerWidth > 900; }
  function redo() {
    D = design(); if (!full()) { put(1); return; } var room = innerHeight - 2 * D.screenMargin, wide = el.clientWidth / 1150, k = 1, shell = el.firstElementChild; el.classList.add('measure');
    for (var i = 0; i < 4; i++) { put(k); k = clamp(k * room / shell.offsetHeight, .72, clamp(wide, .72, 1.7)); }
    put(k); if (shell.offsetHeight > room + 1 && k > .72) put(k * .985); el.classList.remove('measure');
  }
  var sizing = 0; function resized() { if (D.display === 'full') { cancelAnimationFrame(sizing); sizing = requestAnimationFrame(redo); } } addEventListener('resize', resized);
  if (D.display === 'full') { redo(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(resized); }
  return { el: el, name: name, replay: m.replay,
    state: function () { var r = el.querySelector('.cl'); return r && r.ieState ? JSON.parse(JSON.stringify(r.ieState())) : null; },
    set: function (n) { n = n || {}; if (n.design) { own = merge(own, n.design); redo(); } if (n.data) { data = merge(data, n.data); m.set({ data: n.data }); resized(); } },
    /* replaces every design override at once, which is what a tuning panel needs */
    redesign: function (n) { own = merge(n); redo(); },
    setLook: function (l) { look = l; redo(); },
    design: function () { return merge(D); },
    destroy: function () { removeEventListener('resize', resized); m.destroy(); el.classList.remove('ie-host', 'ie-' + name); } };
}
C.interactive = { mount: mount, define: define, elements: E, looks: S.looks, own: OWN,
  kit: { esc: esc, md: md, plain: plain, arr: arr, num: num, clamp: clamp, $$: $$, fmt: fmt, calc: calc, earned: earned, head: head, sides: sides, fig: fig, note: note, table: table, plot: plot, control: control, range: range, wireRange: wireRange, wireSwitch: wireSwitch, wireSegs: wireSegs, wireButton: wireButton, tabs: tabs, choose: choose, niceMax: niceMax, chart: chart, glide: glide, date: date, addDays: addDays, addMonths: addMonths, show: show, reduce: reduce,
  titleCase: titleCase, mix: mix, tx: tx, spread: spread, NAV: NAV, wireNav: wireNav, months: months } };
})();
