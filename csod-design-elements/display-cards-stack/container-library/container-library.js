/* container-library: ready-made proposal containers in liquid glass.
   Load liquid-controls.js first: the container is its GlassCard and the sliders, switches, tabs, menus and sheets are its
   components. With design.controls set to 'flat' the controls are plain. standard-container-card.js is only needed for
   design.shell 'standard'. csod.containerLooks holds whole looks: clean (the default), glass, site, dark, cornerstone.

     const c = csod.mountContainer(el, { type: 'stat-row', data: {...}, design: {...}, card: {...} });
     c.set({ data, design, card }); c.replay(); c.options(); c.destroy();
     csod.containerDefaults({ design: {...}, card: {...} });   // shared by every container mounted afterwards
     csod.containerTypes                                        // the catalog: name, group (Text, Charts, Numbers, Diagrams), set, when to use it, sample data

   data is plain JSON. Text is escaped; **double asterisks** mark emphasis. The glass never changes size while something
   animates: anything that opens or switches reserves its tallest state first. */
(function () {
'use strict';
var C = window.csod = window.csod || {};
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
var uid = 0;

/* ------------------------------------------------------------------ design tokens */
var BASE = {
  /* the container itself. 'liquid' is GlassCard from Liquid Glass for the Web; 'standard' is the approved standard-container-card */
  shell: 'liquid', theme: 'light', shellOpacity: .62, shellBlur: 28, shellSaturate: 1.9, shellBrightness: 1.04, shellRefraction: 5, shellBevel: 1, shellRadius: 32, shellPadding: 36,
  shellTint: '#ffffff', shellTintOpacity: 0, shellShadow: .08, shellWidth: 1148,
  /* type */ font: 'system', kickerSize: 15, titleSize: 52, headingSize: 32, bodySize: 17, labelSize: 13, figureSize: 52,
  titleWeight: 600, figureWeight: 600, valueWeight: 600, lineHeight: 1.47, titleTracking: -.6, bodyTracking: -.25, measure: 64,
  /* layout */ align: 'left', valign: 'center', gap: 28, itemGap: 14, itemPadding: 18, splitRatio: .5,
  /* inner surface */ inner: 'hairline', innerOpacity: .5, innerTint: 0, tableRow: 13, tableButtonFill: .5, tableButtonLift: 3, tableButtonGrow: 1.07, innerRadius: 18, lineOpacity: .1, innerShadow: .06,
  /* colour */ ink: '#1d1d1f', muted: '#3a3a3c', figureColor: '#1d1d1f', accent: '#0088ff', accentText: '#00408a', buttonColor: '#0071e3', switchColor: '#34c759',
  series1: '#0088ff', series2: '#e8590c', series3: '#8a5cc2', series4: '#1f9d55',
  /* charts */ chartHeight: 280, barSize: 28, barRadius: 6, lineWidth: 2.5, pointSize: 10, areaOpacity: .3, gridOpacity: .1, lineSmooth: 1,
  valueLabels: true, legend: true, tableToggle: true,
  /* chart frame */ barCaps: 'flat', gridStyle: 'solid', legendPos: 'top', outlineRadius: 0, outlineOpacity: 0,
  /* chart glass */ markOpacity: .88, markShine: .5, markEdge: .7, markGlow: .22, dimOpacity: .28,
  /* pie, donut */ sliceGap: 1.25, sliceLift: 6, donutThickness: 40, recessDepth: .16, recessOpacity: .45,
  /* columns, bars */ clusterGap: 4, stackGap: 2, railOpacity: .06, pillOpacity: .7, pillRadius: 14, pillTint: 0,
  /* funnel */ funnelGap: 3, funnelCurve: .45, funnelTaper: .08,
  /* spheres */ nodeSize: 20, stemWidth: 2, nodeRing: 1, nodeGlow: .5, beforeColor: '#8e8e93',
  /* waffle */ waffleSize: 26, waffleGap: 5, waffleRadius: 7,
  /* bullet */ bulletHeight: 30, bulletBar: .42, targetWidth: 3, rangeStrength: .3,
  /* sparklines, small multiples */ sparkWidth: 120, sparkHeight: 36, multiplesCols: 3, multipleHeight: 92,
  /* waterfall, variance */ gainColor: '#0088ff', lossColor: '#e8590c', totalColor: '#6e6e73', bridgeOpacity: .45, flyLabel: 190,
  /* sankey */ sankeyHeight: 400, ribbonOpacity: .34, ribbonHover: .72, ribbonCurve: .5, flowNodeWidth: 16, flowNodeGap: 20, flowColor: '#6e6e73',
  /* controls */ controls: 'liquid', glassIntensity: 5, glassThickness: 1, controlOpacity: .66, controlBlur: 6, controlText: 15, controlShadow: 1, segmentHeight: 36, tabHeight: 44,
  buttonVariant: 'filled', buttonSize: 'lg', blockHeight: 60, menuWidth: 240, sheetOpacity: .92, sheetBlur: 28, tileBlur: 6, glassQuality: 'auto', trackSize: 6, thumbSize: 24,
  /* motion */ reveal: true, revealShift: 16, revealTime: .6, stagger: 70, countUp: true, countTime: 1.2, openTime: .45, hoverLift: 2
};
/* whole looks: each lists only what differs from the defaults above */
var LOOKS = {
  site: {},
  dark: { theme: 'dark', ink: '#f5f5f7', muted: '#c7c7cc', figureColor: '#f5f5f7', accent: '#0091ff', accentText: '#6cb8ff', switchColor: '#30d158', series1: '#0091ff', series3: '#a06cd5', shellBrightness: .96, shellSaturate: 1.6, innerOpacity: .4, lineOpacity: .18, gridOpacity: .18, gainColor: '#0091ff', totalColor: '#aeaeb2', flowColor: '#aeaeb2', beforeColor: '#aeaeb2', markShine: .35, markEdge: .45, recessDepth: .4, railOpacity: .14, controlOpacity: .5, controlBlur: 8 },
  cornerstone: { shell: 'standard', font: 'brand', titleSize: 44, headingSize: 28, bodySize: 18, labelSize: 14, figureSize: 48, titleWeight: 700, figureWeight: 700, valueWeight: 700, lineHeight: 1.5, titleTracking: 0, bodyTracking: 0, innerRadius: 16, lineOpacity: .16, innerShadow: .08,
    ink: '#141414', muted: '#4a4643', figureColor: '#FA4616', accent: '#FA4616', accentText: '#B83200', buttonColor: '#B83200', switchColor: '#FA4616', series1: '#FA4616', series2: '#2B6CB0', series3: '#0F9D8A', series4: '#8A5CC2',
    barSize: 24, barRadius: 4, lineWidth: 2, pointSize: 9, areaOpacity: .24, gridOpacity: .12, gainColor: '#2B6CB0', lossColor: '#FA4616', totalColor: '#6b6560', flowColor: '#6b6560', beforeColor: '#8b847e', segmentHeight: 40, tabHeight: 48, blockHeight: 64, trackSize: 8 }
};
var CLEAN = {
  shellOpacity: .94, shellBlur: 24, shellSaturate: 1.3, shellBrightness: 1.02, shellRefraction: 3, shellRadius: 24, shellPadding: 40, shellShadow: .05,
  font: 'inter', kickerSize: 14, titleSize: 44, headingSize: 24, bodySize: 16, labelSize: 13, figureSize: 40, figureWeight: 400, valueWeight: 500, lineHeight: 1.5, titleTracking: -.35, bodyTracking: -.1,
  gap: 26, innerTint: .04, controlText: 14, segmentHeight: 28, tabHeight: 40, buttonSize: 'md', controlShadow: .4, innerRadius: 14, lineOpacity: .09, innerShadow: 0,
  ink: '#111318', muted: '#6b7280', figureColor: '#111318', accent: '#1fa971', accentText: '#0f7a4f', buttonColor: '#111318', switchColor: '#1fa971', series1: '#1fa971', series2: '#8b63f7', series3: '#f0485c', series4: '#e08600',
  barSize: 14, barRadius: 7, barCaps: 'round', lineWidth: 2.5, pointSize: 10, areaOpacity: .16, gridOpacity: .2, gridStyle: 'dashed', legendPos: 'bottom', outlineRadius: 8, outlineOpacity: .18,
  markOpacity: 1, markShine: 0, markEdge: 0, markGlow: 0, sliceGap: 3, sliceLift: 5, donutThickness: 26, recessDepth: 0, recessOpacity: 0, clusterGap: 6, railOpacity: .06, pillOpacity: 1, pillTint: .1,
  nodeSize: 18, nodeRing: 3, nodeGlow: 0, stemWidth: 2, beforeColor: '#b3b8c2', waffleRadius: 6, bulletHeight: 26, rangeStrength: .16, gainColor: '#1fa971', lossColor: '#e08600', totalColor: '#9aa1ad', bridgeOpacity: .3, ribbonOpacity: .22, ribbonHover: .6, flowNodeWidth: 10, flowColor: '#9aa1ad'
};
(function () { var old = {}; Object.keys(CLEAN).forEach(function (k) { old[k] = BASE[k]; }); Object.keys(LOOKS).forEach(function (n) { LOOKS[n] = Object.assign({}, old, LOOKS[n]); }); Object.assign(BASE, CLEAN); })();
LOOKS = Object.assign({ clean: {}, glass: { theme: 'dark', shellOpacity: .42, shellBlur: 18, shellSaturate: 1.4, shellBrightness: .82, shellRadius: 18, shellPadding: 32, titleWeight: 700, figureWeight: 700, valueWeight: 600,
  ink: '#ffffff', muted: '#d3d9e6', figureColor: '#ffffff', accent: '#4f9cf5', accentText: '#a9cdff', buttonColor: '#2f6fd6', switchColor: '#2fae66', series1: '#4f9cf5', series2: '#c88f00', series3: '#b57bf0', series4: '#2fae66', lineOpacity: .2, innerOpacity: .35, innerTint: 0, controlOpacity: .3, controlBlur: 10,
  gridOpacity: .2, gridStyle: 'solid', outlineOpacity: .4, sliceGap: 1.5, donutThickness: 48, areaOpacity: .3, railOpacity: .16, pillOpacity: .35, pillTint: .2, rangeStrength: .34, beforeColor: '#c3cad8', gainColor: '#2fae66', lossColor: '#c88f00', totalColor: '#aeb7c8', flowColor: '#aeb7c8', ribbonOpacity: .4, ribbonHover: .85 } }, LOOKS);
var FONTS = { inter: "'Inter Library','Inter Variable',Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif", system: "-apple-system,BlinkMacSystemFont,'SF Pro Text','SF Pro Display',Inter,'Segoe UI','Helvetica Neue',Arial,sans-serif", brand: "'Salesforce Sans',Arial,Helvetica,sans-serif" };
var SHELL = { minHeight: 0, padding: 40 };
var shared = { design: {}, card: {} };
var PX = { tableRow: 1, tableButtonLift: 1, kickerSize: 1, titleSize: 1, headingSize: 1, bodySize: 1, labelSize: 1, figureSize: 1, gap: 1, itemGap: 1, itemPadding: 1,
  innerRadius: 1, chartHeight: 1, barSize: 1, barRadius: 1, lineWidth: 1, pointSize: 1, trackSize: 1, thumbSize: 1, controlBlur: 1, controlText: 1, segmentHeight: 1, tabHeight: 1, blockHeight: 1, sheetBlur: 1, tileBlur: 1, revealShift: 1, hoverLift: 1, titleTracking: 1, bodyTracking: 1, shellBlur: 1, shellRadius: 1, shellPadding: 1, shellWidth: 1, sliceGap: 1, sliceLift: 1, donutThickness: 1, clusterGap: 1, stackGap: 1, pillRadius: 1, nodeSize: 1, stemWidth: 1, waffleSize: 1, waffleGap: 1, waffleRadius: 1, bulletHeight: 1, targetWidth: 1, sparkWidth: 1, sparkHeight: 1, multipleHeight: 1, flyLabel: 1, sankeyHeight: 1, outlineRadius: 1, nodeRing: 1 };
var UNIT = { measure: 'ch', revealTime: 's', openTime: 's', stagger: 'ms' };
var ATTR = { barCaps: 1, gridStyle: 1, legendPos: 1, shell: 1, theme: 1, font: 1, controls: 1, align: 1, valign: 1, inner: 1, valueLabels: 1, legend: 1, tableToggle: 1, reveal: 1 };

/* ------------------------------------------------------------------ helpers */
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function md(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b class="em">$1</b>'); }
function arr(a) { return Array.isArray(a) ? a : []; }
function num(v) { v = +v; return isFinite(v) ? v : 0; }
function fmt(v, f) {
  v = num(v); var neg = v < 0 ? '\u2212' : '', a = Math.abs(v);
  var n = function (d) { return a.toLocaleString('en-AU', { maximumFractionDigits: d }); };
  if (f === 'money') return neg + '$' + n(0);
  if (f === 'moneyShort') return neg + '$' + (a >= 1e6 ? +(a / 1e6).toFixed(1) + 'M' : a >= 1e4 ? Math.round(a / 1e3) + 'K' : n(0));
  if (f === 'percent') return neg + n(1) + '%';
  if (f === 'hours') return neg + n(0) + ' hrs';
  if (f === 'times') return neg + n(1) + '\u00d7';
  return neg + n(1);
}
function A(html, cls) { return '<div data-a' + (cls ? ' class="' + cls + '"' : '') + '>' + html + '</div>'; }
function count(v) { return '<span class="cl-fig" data-count>' + esc(v) + '</span>'; }
function head(d, tag) {
  if (!d.kicker && !d.title && !d.sub) return '';
  tag = tag || 'h2';
  return '<header class="cl-head" data-a>' + (d.kicker ? '<p class="cl-kick">' + esc(d.kicker) + '</p>' : '') +
    (d.title ? '<' + tag + ' class="cl-h">' + md(d.title) + '</' + tag + '>' : '') + (d.sub ? '<p class="cl-sub">' + md(d.sub) + '</p>' : '') + '</header>';
}
function note(d) { return d.note ? '<p class="cl-note" data-a>' + md(d.note) + '</p>' : ''; }
function table(cols, rows, cap) {
  return '<table class="cl-table"><caption class="cl-sr">' + esc(cap || 'Data') + '</caption><thead><tr>' + cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
    rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return i ? '<td>' + md(c) + '</td>' : '<th scope="row">' + md(c) + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
}
/* chart + its table view share one grid cell, so switching between them never resizes the glass */
function plot(chart, tbl) {
  return '<div class="cl-plot" data-a><button type="button" class="cl-tbtn" data-glass aria-pressed="false"><span>View table</span></button><div class="cl-stack"><div class="cl-chart">' + chart + '</div><div class="cl-tview" inert>' + tbl + '</div></div></div>';
}
function legend(names, line) {
  return names.length < 2 ? '' : '<div class="cl-legend">' + names.map(function (n, i) { return '<span data-k="' + i + '"><i class="' + (line ? 'rule' : '') + '" style="background:var(--s' + (i % 4 + 1) + ')"></i>' + esc(n) + '</span>'; }).join('') + '</div>';
}
function tip(label, value) { return ' data-tip="' + esc(value) + '" data-tipl="' + esc(label) + '" tabindex="0" role="img" aria-label="' + esc(label + ': ' + value) + '"'; }
function niceMax(v) { if (v <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 4 ? 4 : m <= 5 ? 5 : m <= 6 ? 6 : m <= 8 ? 8 : 10) * p; }

/* gridline positions as fractions of the maximum, so every tick is a round number */
function ticks(max) { var m = max / Math.pow(10, Math.floor(Math.log10(max))), n = Math.abs(m - 1) < .01 || Math.abs(m - 5) < .01 || Math.abs(m - 2.5) < .01 ? 5 : Math.abs(m - 6) < .01 ? 3 : 4, r = []; for (var i = 0; i <= n; i++) r.push(i / n); return r; }

/* small arithmetic parser for the calculator: numbers, input names, + - * / and brackets. No eval. */
function calc(src, vars) {
  var t = String(src).match(/\d+\.?\d*|[A-Za-z_]\w*|[-+*\/()]/g) || [], i = 0;
  function atom() {
    var k = t[i++];
    if (k === '(') { var v = sum(); i++; return v; }
    if (k === '-') return -atom();
    if (/^\d/.test(k || '')) return +k;
    return num(vars[k]);
  }
  function prod() { var v = atom(); while (t[i] === '*' || t[i] === '/') { var o = t[i++], b = atom(); v = o === '*' ? v * b : b ? v / b : 0; } return v; }
  function sum() { var v = prod(); while (t[i] === '+' || t[i] === '-') { var o = t[i++], b = prod(); v = o === '+' ? v + b : v - b; } return v; }
  return num(sum());
}
/* hold a node at the tallest height any of its states needs */
function reserve(x, node, measure) {
  var last = 0;
  function go() { var w = node.clientWidth; if (!w || w === last) return; last = w; node.style.minHeight = ''; node.style.minHeight = Math.ceil(measure()) + 'px'; }
  x.watch(node, go); x.redraw.push(function () { last = 0; go(); });
}
function select(list, i, attr) { list.forEach(function (b, j) { b.setAttribute(attr, String(i === j)); if (attr === 'aria-selected') b.tabIndex = i === j ? 0 : -1; }); }
function panels(list, i) { list.forEach(function (p, j) { p.classList.toggle('on', i === j); p.inert = i !== j; }); }
function arrows(list, pick) {
  list.forEach(function (b, i) {
    b.addEventListener('click', function () { pick(i); });
    b.addEventListener('keydown', function (e) {
      var s = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!s) return; e.preventDefault(); e.stopPropagation(); var n = (i + s + list.length) % list.length; pick(n); list[n].focus();
    });
  });
}
function $$(r, s) { return [].slice.call(r.querySelectorAll(s)); }

/* ---- the real Liquid Glass components, placed over their plain equivalents (see liquid-controls.js) */
function liq(x) { return !!C.liquidGlass && x.design().controls === 'liquid'; }
/* mount a component after `ref`; `live` maps the current design to props, so sliders in the preview reach it */
function place(x, ref, name, props, live) {
  var h = document.createElement('div'); h.className = 'cl-liq cl-' + name;
  if (ref.hasAttribute('data-a')) { h.setAttribute('data-a', ''); h.style.setProperty('--i', ref.style.getPropertyValue('--i')); }
  ref.after(h);
  function now() { var D = x.design(); return Object.assign({ intensity: D.glassIntensity }, live && live(D)); }
  var g = C.liquidGlass.mount(h, name, Object.assign(now(), props));
  x.off.push(g.destroy); x.redraw.push(function () { g.set(now()); });
  return g;
}
/* a glass segmented control or tab bar standing in for a plain .cl-tabs row; the plain row returns when it would not fit */
function segs(x, flat, labels, i, pick, name) {
  if (!liq(x)) return { set: function () {} };
  var nav = name === 'GlassNav', o = nav ? { items: labels.map(function (l) { return { label: l }; }), activeIndex: i } : { options: labels, value: i };
  o['aria-label'] = flat.getAttribute('aria-label') || 'Views'; o.onChange = pick;
  var g = place(x, flat, name || 'GlassSegmented', o), box = flat.parentNode;
  function fit() { var t = g.el.firstElementChild; if (!t || !box.clientWidth) return; var no = t.offsetWidth > box.clientWidth + 1 || [].some.call(t.children, function (b) { return b.hasAttribute('data-ag-item') && b.scrollWidth > b.offsetWidth + 1; }); g.el.classList.toggle('off', no); g.el.inert = no; flat.classList.toggle('off', !no); }
  flat.classList.add('off'); x.watch(box, fit); x.redraw.push(function () { requestAnimationFrame(fit); });
  return { set: function (n) { g.set(nav ? { activeIndex: n } : { value: n }); } };
}
function slider(x, input, s, set, block) {
  if (!liq(x)) return { set: function () {} };
  var p = { min: num(s.min), max: num(s.max), step: num(s.step) || 1, value: num(s.value), id: input.id, 'aria-label': s.label, tint: 'var(--cl-accent)', onChange: set };
  if (block) { p.showThumb = false; p.label = s.label; }
  input.removeAttribute('id'); input.classList.add('off');
  var g = place(x, input, 'GlassSlider', p);
  return { set: function (v, text) { g.set({ value: v, 'aria-valuetext': text }); } };
}
function toggle(x, label) {
  if (!liq(x)) return;
  var i = label.querySelector('input'); label.classList.add('liq');
  var g = place(x, label.querySelector('i'), 'GlassSwitch', { checked: i.checked, disabled: i.disabled, tint: 'var(--cl-switchColor)', 'aria-label': i.getAttribute('aria-label') || label.textContent.trim(),
    onChange: function (v) { i.checked = v; i.dispatchEvent(new Event('change', { bubbles: true })); } });
  i.addEventListener('change', function () { g.set({ checked: i.checked }); });
}
function btnLook(D) { return { variant: D.buttonVariant, size: D.buttonSize, thickness: D.glassThickness, tint: /^(filled|tinted)/.test(D.buttonVariant) ? 'var(--cl-buttonColor)' : undefined }; }
/* tabs of any kind driving a stack of panels */
function deck(root, x, name, then) {
  var flat = root.querySelector('.cl-tabs'), b = $$(flat, '[role=tab]'), p = $$(root, '.cl-pan'), g;
  function pick(i) { select(b, i, 'aria-selected'); panels(p, i); if (g) g.set(i); if (then) then(i); }
  g = segs(x, flat, b.map(function (t) { return t.textContent; }), 0, pick, name); arrows(b, pick); pick(0);
}
function tabRow(labels, name) { return '<div class="cl-tabs" role="tablist" aria-label="' + esc(name || 'Views') + '" data-a>' + labels.map(function (l) { return '<button type="button" role="tab">' + esc(l) + '</button>'; }).join('') + '</div>'; }
function pans(list) { return '<div class="cl-stack cl-pans" data-a>' + list.map(function (h) { return '<div class="cl-pan" role="tabpanel">' + h + '</div>'; }).join('') + '</div>'; }

/* segmented bar with an optional marker, used by funding-bar and roi-calculator */
function segBar(parts, marker, f) {
  var total = parts.reduce(function (a, p) { return a + Math.max(0, num(p.value)); }, 0), max = Math.max(total, marker ? num(marker.value) : 0) || 1;
  return '<div class="cl-seg">' + (marker ? '<div class="cl-mark" style="left:' + num(marker.value) / max * 100 + '%"><span>' + esc(marker.label) + ' ' + fmt(marker.value, f) + '</span></div>' : '') +
    '<div class="cl-segt">' + parts.map(function (p, i) { return num(p.value) > 0 ? '<i class="gm cl-grow" style="width:' + num(p.value) / max * 100 + '%;--c:var(--s' + (i % 4 + 1) + ')"' + tip(p.label, fmt(p.value, f)) + '></i>' : ''; }).join('') + '</div></div>' +
    '<div class="cl-keys">' + parts.map(function (p, i) { return '<span><i style="background:var(--s' + (i % 4 + 1) + ')"></i>' + esc(p.label) + ' <b>' + fmt(p.value, f) + '</b></span>'; }).join('') + '</div>';
}

/* ------------------------------------------------------------------ the catalog */
var T = {};
function def(name, group, label, use, data, render, wire) { T[name] = { name: name, group: group, label: label, use: use, data: data, render: render, wire: wire }; }

/* ---- Text */
def('hero-statement', 'Text', 'Hero statement', 'Open a proposal or chapter: who the customer is and the figures that size them.', {
  kicker: 'Current state', title: 'Bramble Australia',
  body: 'A growth-driven, family-owned logistics business operating across Victoria and South-East Queensland, evaluating a unified platform to govern safety and training compliance.',
  stats: [{ value: '1,300', label: 'FTE' }, { value: '9', label: 'Sites (VIC & SEQ)' }, { value: '3', label: 'Acquisitions' }]
}, function (d) {
  return head({ kicker: d.kicker, title: d.title }, 'h1') + (d.body ? '<p class="cl-lead" data-a>' + md(d.body) + '</p>' : '') +
    (arr(d.stats).length ? '<div class="cl-cols cl-stats">' + arr(d.stats).map(function (s) { return A('<div class="cl-inline">' + count(s.value) + '<span>' + esc(s.label) + '</span></div>', 'cl-item'); }).join('') + '</div>' : '');
});

def('split-thesis', 'Text', 'Split thesis', 'Head a chapter: the title on the left, the argument in one sentence on the right.', {
  kicker: 'Problem', title: 'Problem identification', sub: 'What does the current infrastructure mean downstream?',
  body: 'Bramble has scaled to **1,300 staff** through M&A, but spreadsheets and a free LMS were built for static course storage, not for governing live compliance, harmonising **three acquisitions** or reskilling **400 workers**.'
}, function (d) { return '<div class="cl-two cl-ruled">' + head(d) + '<p class="cl-lead" data-a>' + md(d.body) + '</p></div>'; });

def('text-columns', 'Text', 'Text columns', 'Explain two to four related points in short paragraphs, side by side.', {
  title: 'Operational reality', columns: [
    { title: 'Three acquired businesses', body: 'Each one runs its own role structures, training programs and pay frameworks.' },
    { title: 'Nine warehouse sites', body: 'There is no single, consolidated view of employee licences and certifications.' },
    { title: 'Floor-promoted supervisors', body: 'Leaders move up from the warehouse floor without formal leadership training.' }]
}, function (d) { return head(d) + '<div class="cl-cols">' + arr(d.columns).map(function (c) { return A('<h3 class="cl-h3">' + md(c.title) + '</h3><p>' + md(c.body) + '</p>', 'cl-item'); }).join('') + '</div>'; });

def('numbered-steps', 'Text', 'Numbered steps', 'Set out actions that happen in order, such as execution steps or next steps.', {
  title: 'Execution steps', steps: ['Load all 1,300 staff from the HRIS with role, site and licence needs', 'Migrate legacy spreadsheets and free LMS records', 'Automate assignments, renewals and **60-day expiry alerts**', 'Build and rehearse the **retailer audit report**']
}, function (d) { return head(d) + '<ol class="cl-steps">' + arr(d.steps).map(function (s, i) { return '<li class="cl-item" data-a><span class="cl-n">' + (i + 1) + '</span><span>' + md(s) + '</span></li>'; }).join('') + '</ol>'; });

def('before-after', 'Text', 'Before and after', 'Pair each problem with what replaces it.', {
  title: 'Challenges solved', from: 'Today', to: 'With one platform', rows: [
    { from: 'No single view of licences', to: 'Role and site assignments, 60-day expiry alerts, evidence on demand' },
    { from: 'Three acquisitions, different roles', to: 'Common role definitions and one onboarding path' },
    { from: 'Untrained supervisors', to: 'A frontline leader program tied to shift outcomes' }]
}, function (d) {
  return head(d) + '<div class="cl-ba"><div class="cl-barow cl-bah" data-a><span>' + esc(d.from) + '</span><i></i><span>' + esc(d.to) + '</span></div>' + arr(d.rows).map(function (r) {
    return '<div class="cl-barow cl-item" data-a><span class="was">' + md(r.from) + '</span><i class="cl-arr" aria-hidden="true"></i><span class="now">' + md(r.to) + '</span></div>'; }).join('') + '</div>';
});

def('callout', 'Text', 'Callout', 'Give one conclusion the whole container, such as a break-even point.', {
  kicker: 'Break-even', body: 'Retaining just **22 warehouse workers a year** covers the entire annual platform subscription, before counting robotics hiring savings or retail audit protection.', source: 'Illustrative planning model'
}, function (d) { return (d.kicker ? '<p class="cl-kick" data-a>' + esc(d.kicker) + '</p>' : '') + '<p class="cl-big" data-a>' + md(d.body) + '</p>' + (d.source ? '<p class="cl-note" data-a>' + esc(d.source) + '</p>' : ''); });

def('question-prompt', 'Text', 'Question prompt', 'Close a chapter with a discovery question and one next step.', {
  kicker: 'Diagnostic check', body: 'Where is the sharpest operational friction today: protecting the retail audit, absorbing 38% turnover, or preparing 400 roles for robotics?', action: 'Open the ROI calculator', href: '#'
}, function (d) {
  var h = /^(https?:|mailto:|#|\.{0,2}\/)/i.test(d.href || '') ? d.href : '#';
  return '<div class="cl-prompt"><div data-a>' + (d.kicker ? '<p class="cl-kick">' + esc(d.kicker) + '</p>' : '') + '<p class="cl-lead">' + md(d.body) + '</p></div>' + (d.action ? '<a class="cl-btn" data-a href="' + esc(h) + '">' + esc(d.action) + '</a>' : '') + '</div>';
}, function (root, d, x) {
  var a = root.querySelector('.cl-btn'); if (!a || !liq(x)) return;
  a.classList.add('off'); place(x, a, 'GlassButton', { href: a.getAttribute('href'), children: String(d.action) }, btnLook);
});

/* ---- Numbers */
def('stat-row', 'Numbers', 'Stat row', 'Two to five headline figures that count up as they come into view.', {
  title: 'Bramble at a glance', stats: [{ value: '1,300', label: 'Staff', note: 'Across Victoria and South-East Queensland' }, { value: '38%', label: 'Annual warehouse turnover', note: 'About 380 leavers a year' }, { value: '400', label: 'Roles in scope', note: 'Changing over the next 18 months' }]
}, function (d) { return head(d) + '<div class="cl-cols">' + arr(d.stats).map(function (s) { return A('<div>' + count(s.value) + '</div><h3 class="cl-h3">' + esc(s.label) + '</h3>' + (s.note ? '<p>' + md(s.note) + '</p>' : ''), 'cl-item'); }).join('') + '</div>'; });

def('value-flow', 'Numbers', 'Value flow', 'Show how one figure leads to the next: savings, cost, surplus.', {
  title: 'How the case adds up', steps: [{ label: 'Savings unlocked', value: '$460,000', note: 'Hard cash savings a year' }, { label: 'Fund the investment', value: '$132,500', note: 'Year-one platform cost' }, { label: 'Surplus left over', value: '$327,500', note: 'Savings cover the cost 3.5\u00d7' }], note: 'Illustrative planning model.'
}, function (d) { var s = arr(d.steps); return head(d) + '<div class="cl-flow">' + s.map(function (p, i) { return (i ? '<i class="cl-link" aria-hidden="true"></i>' : '') + A('<h3 class="cl-h3">' + esc(p.label) + '</h3><div' + (i === s.length - 1 ? ' class="hot"' : '') + '>' + count(p.value) + '</div><p>' + md(p.note || '') + '</p>', 'cl-item'); }).join('') + '</div>' + note(d); });

/* ---- Charts: shared glass marks. Every mark is a translucent body, a specular layer and a crisp edge, each on its own slider */
function sv(i) { return 'var(--s' + (i % 4 + 1) + ')'; }
/* colour identifies at most four parts; anything beyond that is folded into one */
function fold(p) { p = arr(p); return p.length <= 4 ? p : p.slice(0, 3).concat({ label: 'Other', value: p.slice(3).reduce(function (a, q) { return a + num(q.value); }, 0) }); }
function short(f) { return f === 'money' ? 'moneyShort' : f; }
function signed(v, f) { v = num(v); return (v > 0 ? '+' : '') + (f === 'percent' ? fmt(v, 'number') + ' pts' : fmt(v, short(f))); }
function tipRows(label, rows) { return tip(label, rows.map(function (r) { return r[1] + ' ' + r[0]; }).join(', ')) + ' data-rows="' + esc(JSON.stringify(rows)) + '"'; }
function defs(id) {
  return '<defs><linearGradient id="' + id + 'v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".42" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".28"/></linearGradient>' +
    '<radialGradient id="' + id + 'r" cx=".34" cy=".26" r=".8"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".28" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".35"/></radialGradient></defs>';
}
function gpath(p, c, id, at, cls) { return '<g class="gk ' + (cls || '') + '" style="--c:' + c + '"' + (at || '') + '><path class="b" d="' + p + '"/><path class="sh" d="' + p + '" fill="url(#' + id + 'v)"/><path class="e" d="' + p + '"/></g>'; }
function ball(cx, cy, r, c, id, at, cls) { var q = '" cx="' + cx + '" cy="' + cy + '" r="' + r + '"'; return '<g class="gk ball cl-pop ' + (cls || '') + '" style="--c:' + c + '"' + (at || '') + '><circle class="b' + q + '/><circle class="sh' + q + ' fill="url(#' + id + 'r)"/><circle class="e' + q + '/></g>'; }
/* redraw an svg whenever its box or the design changes */
function sketch(x, host, f) { function go() { var w = host.clientWidth, h = host.clientHeight; if (w && h) host.innerHTML = '<svg width="' + w + '" height="' + h + '" role="group">' + f(w, h, x.design()) + '</svg>'; } x.watch(host, go); x.redraw.push(go); }
/* push labels apart so none overlap, keeping their order */
function spread(ys, gap, lo, hi) {
  var o = ys.map(function (y, i) { return { y: y, i: i }; }).sort(function (a, b) { return a.y - b.y; }), r = [], k;
  o.forEach(function (q, i) { q.y = Math.max(q.y, i ? o[i - 1].y + gap : lo); });
  for (k = o.length - 1; k >= 0; k--) o[k].y = Math.min(o[k].y, k === o.length - 1 ? hi : o[k + 1].y - gap);
  o.forEach(function (q) { r[q.i] = q.y; }); return r;
}
/* monotone curve: it never overshoots a data point. s = 0 gives straight lines */
function curve(P, s) {
  var n = P.length, m = [], d = [], i, r; if (!n) return ''; r = 'M' + P[0][0] + ' ' + P[0][1];
  for (i = 0; i < n - 1; i++) d[i] = (P[i + 1][1] - P[i][1]) / ((P[i + 1][0] - P[i][0]) || 1);
  for (i = 0; i < n; i++) m[i] = i === 0 ? d[0] || 0 : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]);
  for (i = 0; i < n - 1; i++) { var h = (P[i + 1][0] - P[i][0]) / 3 * s; r += s ? 'C' + (P[i][0] + h) + ' ' + (P[i][1] + m[i] * h) + ' ' + (P[i + 1][0] - h) + ' ' + (P[i + 1][1] - m[i + 1] * h) + ' ' + P[i + 1][0] + ' ' + P[i + 1][1] : 'L' + P[i + 1][0] + ' ' + P[i + 1][1]; }
  return r;
}
function sector(c, r0, r1, a0, a1) {
  a1 = Math.min(a1, a0 + Math.PI * 2 - 1e-4); var big = a1 - a0 > Math.PI ? 1 : 0, p = function (r, a) { return (c + r * Math.sin(a)) + ' ' + (c - r * Math.cos(a)); };
  return 'M' + p(r1, a0) + 'A' + r1 + ' ' + r1 + ' 0 ' + big + ' 1 ' + p(r1, a1) + (r0 ? 'L' + p(r0, a1) + 'A' + r0 + ' ' + r0 + ' 0 ' + big + ' 0 ' + p(r0, a0) : 'L' + c + ' ' + c) + 'Z';
}
function total(p) { return p.reduce(function (a, q) { return a + Math.max(0, num(q.value)); }, 0) || 1; }
function pct(v, t) { return Math.round(v / t * 100) + '%'; }
function keyList(p, d, tot) { return '<ul class="cl-list">' + p.map(function (q, i) { return '<li data-k="' + i + '"><i class="gm" style="--c:' + sv(i) + '"></i><b>' + (d.show === 'share' ? pct(num(q.value), tot) : fmt(q.value, d.format)) + '</b><span>' + esc(q.label) + '</span></li>'; }).join('') + '</ul>'; }
function shares(p, d) { var t = total(p); return table([d.category || 'Part', d.measure || 'Value', 'Share'], p.map(function (q) { return [q.label, fmt(q.value, d.format), pct(num(q.value), t)]; }), d.title); }
function seriesTable(d) { var s = arr(d.series), f = d.format; return table([d.category || 'Category'].concat(s.map(function (q) { return q.name; })), arr(d.labels).map(function (l, i) { return [l].concat(s.map(function (q) { return fmt(arr(q.values)[i], f); })); }), d.title); }

/* ---- Charts, traditional */
function round(hole) {
  return { render: function (d) {
    var p = fold(d.parts);
    return head(d) + plot('<div class="cl-pie" data-dim><div class="cl-disc"><div class="cl-svg"></div>' + (hole ? '<div class="cl-recess"><div><b>' + esc(d.centre) + '</b><span>' + esc(d.centreLabel) + '</span></div></div>' : '') + '</div>' + keyList(p, d, total(p)) + '</div>', shares(p, d)) + note(d);
  }, wire: function (root, d, x) {
    var p = fold(d.parts), tot = total(p), id = 'cl' + (++uid);
    sketch(x, root.querySelector('.cl-svg'), function (W, H, D) {
      var c = W / 2, R = c - (hole ? 10 : 30), r0 = hole ? Math.max(R * .2, R - D.donutThickness) : 0, a = 0, h = defs(id);
      p.forEach(function (q, i) {
        var v = Math.max(0, num(q.value)), b = a + v / tot * Math.PI * 2, m = (a + b) / 2; if (!v) return;
        h += '<g data-k="' + i + '" class="slice" style="--dx:' + Math.sin(m).toFixed(3) + ';--dy:' + (-Math.cos(m)).toFixed(3) + '"' + tip(q.label, fmt(v, d.format) + ' (' + pct(v, tot) + ')') + '>' + gpath(sector(c, r0, R, a, b), sv(i), id) +
          (!hole && v / tot >= .03 ? '<text class="cl-val" x="' + (c + (R + (Math.abs(Math.sin(m)) > .35 ? 9 : 14)) * Math.sin(m)) + '" y="' + (c - (R + 14) * Math.cos(m) + 5) + '" text-anchor="' + (Math.sin(m) > .35 ? 'start' : Math.sin(m) < -.35 ? 'end' : 'middle') + '">' + pct(v, tot) + '</text>' : '') + '</g>'; a = b;
      });
      return '<g class="spin">' + h + '</g>';
    });
  } };
}
var PIE = round(false), DONUT = round(true);
def('pie-chart', 'Charts', 'Pie chart', 'Show how a whole divides into two to four parts, as translucent glass slices.', {
  title: 'Who the platform supports', sub: '1,300 staff by role', parts: [{ label: 'Warehouse floor', value: 1000 }, { label: 'Supervisors', value: 130 }, { label: 'Drivers and dispatch', value: 100 }, { label: 'Office and support', value: 70 }], note: 'Illustrative split of 1,300 staff.'
}, PIE.render, PIE.wire);

def('donut-chart', 'Charts', 'Donut chart', 'The same breakdown around a frosted centre that carries the one figure that matters.', {
  title: 'How much of the workforce is audit-ready?', sub: 'Licence and training records across 1,300 staff', centre: '78%', centreLabel: 'current', parts: [{ label: 'Current', value: 1014 }, { label: 'Expires within 60 days', value: 169 }, { label: 'Overdue', value: 117 }], note: 'Illustrative figures.'
}, DONUT.render, DONUT.wire);

def('clustered-column-chart', 'Charts', 'Clustered column chart', 'Compare two to four states side by side in each category, such as current and future.', {
  title: 'Current state against future state', sub: 'Share of staff or records on track', format: 'percent', labels: ['Licences', 'Renewals', 'Induction', 'Leaders'], series: [{ name: 'Current state', values: [44, 62, 48, 20] }, { name: 'Future state', values: [100, 95, 85, 80] }], note: 'Illustrative targets.'
}, function (d) {
  var s = arr(d.series).slice(0, 4), f = d.format, max = niceMax(Math.max.apply(0, [].concat.apply([0], s.map(function (q) { return arr(q.values).map(num); }))));
  return head(d) + plot('<div data-dim>' + legend(s.map(function (q) { return q.name; })) + '<div class="cl-colw clus"><div class="cl-grid">' + colGrid(max, f) + '</div><div class="cl-colsb">' + arr(d.labels).map(function (l, i) {
    return '<div class="c"' + tipRows(l, s.map(function (q, k) { return [fmt(arr(q.values)[i], f), q.name, k]; })) + '>' + s.map(function (q, k) { var v = Math.max(0, num(arr(q.values)[i])); return '<i class="gm cl-growy" data-k="' + k + '" style="--c:' + sv(k) + ';height:' + v / max * 100 + '%"><b class="cl-val">' + fmt(v, short(f)) + '</b></i>'; }).join('') + '</div>'; }).join('') +
    '</div></div>' + xax(d.labels) + '</div>', seriesTable(d)) + note(d);
});
function xax(l) { return '<div class="cl-xax">' + arr(l).map(function (q) { return '<span>' + esc(q) + '</span>'; }).join('') + '</div>'; }

function hbars(b, f) {
  var max = Math.max.apply(0, b.map(function (q) { return num(q.value); }).concat(0)) || 1;
  return '<div class="cl-bars">' + b.map(function (q) { var t = fmt(q.value, f); return '<div class="cl-bar"' + tip(q.label, t) + '><span class="l">' + esc(q.label) + '</span><span class="t"><span class="rail"><i class="gm cl-grow" style="--c:var(--s1);width:' + Math.max(0, num(q.value)) / max * 100 + '%"></i></span><b class="cl-vpill cl-val">' + t + '</b></span></div>'; }).join('') + '</div>';
}
def('bar-chart', 'Charts', 'Horizontal bar chart', 'Rank categories that need long, readable labels, with each value in a pill on the right.', {
  title: 'Where the administration hours go', sub: 'Hours a month for a two-person team', format: 'hours', bars: [{ label: 'Chasing licence renewals across nine sites', value: 64 }, { label: 'Keying new starters into three sets of records', value: 52 }, { label: 'Reconciling training spreadsheets', value: 41 }, { label: 'Preparing evidence for retail audits', value: 33 }, { label: 'Answering supervisors\u2019 status requests', value: 18 }], note: 'Illustrative estimate of 208 hours a month.'
}, function (d) {
  var b = arr(d.bars).slice(); if (d.ranked !== false) b.sort(function (p, q) { return num(q.value) - num(p.value); });
  return head(d) + plot(hbars(b, d.format),
    table([d.category || 'Category', d.measure || 'Value'], b.map(function (q) { return [q.label, fmt(q.value, d.format)]; }), d.title)) + note(d);
});

def('multi-line-chart', 'Charts', 'Multi-line chart', 'Follow two to four trends over the same period. Hover or use the arrow keys to read every line at once.', {
  title: 'Three businesses, converging on one standard', sub: 'Compliance training complete, by month after launch', format: 'percent', labels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12'],
  series: [{ name: 'Entity A', values: [56, 60, 67, 74, 80, 84, 88, 91, 93, 95, 96, 97] }, { name: 'Entity B', values: [31, 34, 41, 50, 58, 66, 72, 77, 81, 85, 88, 90] }, { name: 'Entity C', values: [44, 45, 47, 53, 61, 65, 70, 72, 75, 78, 80, 82] }], note: 'Illustrative trajectory.'
}, lineRender, lineWire);

def('stacked-column-chart', 'Charts', 'Stacked column chart', 'Show a total per period or site and the parts that make it up.', {
  title: 'People trained in the first year', sub: 'By quarter and program', labels: ['Q1', 'Q2', 'Q3', 'Q4'], series: [{ name: 'Compliance', values: [420, 380, 300, 200] }, { name: 'Onboarding', values: [95, 95, 95, 95] }, { name: 'Robotics pathways', values: [0, 60, 130, 210] }], note: 'Illustrative rollout.'
}, function (d) {
  var s = arr(d.series).slice(0, 4), f = d.format, L = arr(d.labels), sums = L.map(function (l, i) { return s.reduce(function (a, q) { return a + Math.max(0, num(arr(q.values)[i])); }, 0); }), max = niceMax(Math.max.apply(0, sums.concat(0)));
  var t = table([d.category || 'Period'].concat(s.map(function (q) { return q.name; }), 'Total'), L.map(function (l, i) { return [l].concat(s.map(function (q) { return fmt(arr(q.values)[i], f); }), fmt(sums[i], f)); }), d.title);
  return head(d) + plot('<div data-dim>' + legend(s.map(function (q) { return q.name; })) + '<div class="cl-colw"><div class="cl-grid">' + colGrid(max, f) + '</div><div class="cl-colsb">' + L.map(function (l, i) {
    return '<div class="c"' + tipRows(l, s.map(function (q, k) { return [fmt(arr(q.values)[i], f), q.name, k]; }).concat([[fmt(sums[i], f), 'Total', -1]])) + '><div class="cl-pile cl-growy" style="height:' + sums[i] / max * 100 + '%"><b class="cl-val">' + fmt(sums[i], short(f)) + '</b>' + s.map(function (q, k) { var v = Math.max(0, num(arr(q.values)[i])); return v ? '<i class="gm" data-k="' + k + '" style="--c:' + sv(k) + ';flex-grow:' + v + '"></i>' : ''; }).join('') + '</div></div>'; }).join('') +
    '</div></div>' + xax(L) + '</div>', t) + note(d);
});

def('funnel-chart', 'Charts', 'Funnel', 'Follow a group through each stage and show where people drop off.', {
  title: 'From first day to first anniversary', sub: 'A year of new warehouse starters', stages: [{ label: 'Onboarding', value: 380 }, { label: 'Active', value: 342 }, { label: 'Certified', value: 289 }, { label: 'Retained', value: 236 }], note: 'About 380 starters a year. 62% are retained at 38% turnover; the stages between are illustrative.'
}, function (d) {
  var s = arr(d.stages), a = s[0] ? num(s[0].value) : 1;
  return head(d) + plot('<div class="cl-funnel cl-svg" data-dim></div>', table([d.category || 'Stage', d.measure || 'People', 'Of the first stage', 'Drop-off'], s.map(function (q, i) { return [q.label, fmt(q.value, d.format), pct(num(q.value), a || 1), i ? pct(num(s[i - 1].value) - num(q.value), num(s[i - 1].value) || 1) : '\u2013']; }), d.title)) + note(d);
}, function (root, d, x) {
  var s = arr(d.stages), n = s.length, id = 'cl' + (++uid), max = Math.max.apply(0, s.map(function (q) { return num(q.value); }).concat(1));
  sketch(x, root.querySelector('.cl-funnel'), function (W, H, D) {
    var wide = W >= 560, top = wide ? 66 : 0, len = (wide ? W : H) / n, girth = wide ? H - top - 4 : W * .5, mid = wide ? top + girth / 2 : W - girth / 2, g = D.funnelGap / 2, h = defs(id), pills = '';
    s.forEach(function (q, i) {
      var v = num(q.value), nx = i < n - 1 ? num(s[i + 1].value) : v * (1 - D.funnelTaper), a = i * len + (i ? g : 0), b = (i + 1) * len - (i < n - 1 ? g : 0), p = v / max * girth / 2, r = nx / max * girth / 2, k = (b - a) * D.funnelCurve, P;
      P = wide ? 'M' + a + ' ' + (mid - p) + 'C' + (a + k) + ' ' + (mid - p) + ' ' + (b - k) + ' ' + (mid - r) + ' ' + b + ' ' + (mid - r) + 'V' + (mid + r) + 'C' + (b - k) + ' ' + (mid + r) + ' ' + (a + k) + ' ' + (mid + p) + ' ' + a + ' ' + (mid + p) + 'Z'
        : 'M' + (mid - p) + ' ' + a + 'C' + (mid - p) + ' ' + (a + k) + ' ' + (mid - r) + ' ' + (b - k) + ' ' + (mid - r) + ' ' + b + 'H' + (mid + r) + 'C' + (mid + r) + ' ' + (b - k) + ' ' + (mid + p) + ' ' + (a + k) + ' ' + (mid + p) + ' ' + a + 'Z';
      h += '<g data-k="' + i + '"' + tip(q.label, fmt(v, d.format) + (i ? ', ' + pct(v, num(s[0].value) || 1) + ' of the first stage' : '')) + '>' + gpath(P, 'color-mix(in srgb,var(--s1) ' + Math.round(100 - 38 * i / Math.max(1, n - 1)) + '%,#0b1220)', id, '', 'cl-fade" data-n="' + i) +
        '<text class="nm" x="' + (wide ? a + 2 : 0) + '" y="' + (wide ? 16 : a + len / 2 - 6) + '">' + esc(q.label) + '</text><text class="big" x="' + (wide ? a + 2 : 0) + '" y="' + (wide ? 46 : a + len / 2 + 20) + '">' + fmt(v, d.format) + '</text></g>';
      if (i) { var u = num(s[i - 1].value), t = '\u2212' + pct(u - v, u || 1), X = wide ? i * len : mid, Y = wide ? mid : i * len; pills += '<g class="fp cl-val"><rect x="' + (X - 27) + '" y="' + (Y - 14) + '" width="54" height="28" rx="14"/><text x="' + X + '" y="' + (Y + 5) + '" text-anchor="middle">' + t + '</text></g>'; }
    });
    return h + pills;
  });
});

/* ---- Charts, modern */
def('waffle-chart', 'Charts', 'Waffle chart', 'Make a percentage countable: a hundred glass tiles, one for each per cent.', {
  title: '38 in every 100 warehouse workers leave each year', sub: 'Each tile is one worker in a hundred', parts: [{ label: 'Leave within the year', value: 38 }, { label: 'Stay', value: 62, rest: true }]
}, function (d) {
  var p = fold(d.parts), tot = total(p), raw = p.map(function (q) { return Math.max(0, num(q.value)) / tot * 100; }), n = raw.map(Math.floor), left = 100 - n.reduce(function (a, b) { return a + b; }, 0), k = -1, h = '', i;
  raw.map(function (v, j) { return [v - n[j], j]; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, left).forEach(function (q) { n[q[1]]++; });
  var ends = [], a = 0; n.forEach(function (v) { a += v; ends.push(a); });
  for (i = 0; i < 100; i++) { k = ends.findIndex(function (e) { return i < e; }); if (k < 0) k = p.length - 1; if (!p[k]) break; h += '<i class="gm cl-pop' + (p[k].rest ? ' rest' : '') + '" data-k="' + k + '" data-tipl="' + esc(p[k].label) + '" data-tip="' + n[k] + '%" style="--c:' + sv(k) + ';--k:' + i + '"></i>'; }
  return head(d) + plot('<div class="cl-pie cl-wafw" data-dim><div class="cl-waffle" role="img" aria-label="' + esc(p.map(function (q, j) { return q.label + ' ' + n[j] + '%'; }).join(', ')) + '">' + h + '</div><ul class="cl-list big">' + p.map(function (q, j) { return '<li data-k="' + j + '"><i class="gm' + (q.rest ? ' rest' : '') + '" style="--c:' + sv(j) + '"></i><b class="cl-fig">' + n[j] + '%</b><span>' + esc(q.label) + '</span></li>'; }).join('') + '</ul></div>', shares(p, d)) + note(d);
});

def('slope-dumbbell-chart', 'Charts', 'Slope and dumbbell', 'Show before and after across several measures. Switch between the slope view and the dumbbell view.', {
  title: 'What changes in the first year', format: 'percent', from: 'Before', to: 'After', rows: [{ label: 'Audit evidence', from: 44, to: 98 }, { label: 'Renewals on time', from: 62, to: 95 }, { label: 'Induction on time', from: 48, to: 85 }, { label: 'Leaders trained', from: 20, to: 80 }, { label: 'First-year stay', from: 62, to: 72 }], note: 'Illustrative targets.'
}, function (d) {
  var f = d.format;
  return '<div class="cl-headrow">' + head(d) + tabRow(['Slope', 'Dumbbell'], 'Chart view') + '</div>' + plot('<div class="cl-legend"><span><i class="dot was"></i>' + esc(d.from) + '</span><span><i class="dot"></i>' + esc(d.to) + '</span></div>' + pans(['<div class="cl-svg cl-sd" data-dim style="--rows:' + arr(d.rows).length + '"></div>', '<div class="cl-svg cl-sd" data-dim style="--rows:' + arr(d.rows).length + '"></div>']),
    table([d.category || 'Measure', d.from, d.to, 'Change'], arr(d.rows).map(function (r) { return [r.label, fmt(r.from, f), fmt(r.to, f), signed(num(r.to) - num(r.from), f)]; }), d.title)) + note(d);
}, function (root, d, x) {
  var R = arr(d.rows), f = d.format, fs = short(f), hosts = $$(root, '.cl-sd'), id = 'cl' + (++uid), all = [].concat.apply([], R.map(function (r) { return [num(r.from), num(r.to)]; })), max = niceMax(Math.max.apply(0, all.concat(0))), min = Math.min.apply(0, all), was = 'var(--cl-beforeColor)', now = 'var(--s1)';
  function t(r) { return tip(r.label, fmt(r.from, f) + ' \u2192 ' + fmt(r.to, f) + ' (' + signed(num(r.to) - num(r.from), f) + ')'); }
  sketch(x, hosts[0], function (W, H, D) {
    var wide = W >= 560, l = wide ? 190 : 56, r = wide ? 190 : 164, p = 22, lo = min * .85, Y = function (v) { return p + (H - p * 2) * (1 - (v - lo) / ((Math.max.apply(0, all) - lo) || 1)); }, a = spread(R.map(function (q) { return Y(num(q.from)); }), 22, 12, H - 10), b = spread(R.map(function (q) { return Y(num(q.to)); }), 22, 12, H - 10), h = defs(id);
    h += '<line class="post" x1="' + l + '" x2="' + l + '" y1="0" y2="' + H + '"/><line class="post" x1="' + (W - r) + '" x2="' + (W - r) + '" y1="0" y2="' + H + '"/>'; var o = D.nodeSize / 2 + 10;
    return h + R.map(function (q, i) { var y0 = Y(num(q.from)), y1 = Y(num(q.to)); return '<g data-k="' + i + '"' + t(q) + '><path class="hit" d="M' + l + ' ' + y0 + 'L' + (W - r) + ' ' + y1 + '"/><path class="tie ln" pathLength="1" d="M' + l + ' ' + y0 + 'L' + (W - r) + ' ' + y1 + '"/>' + ball(l, y0, D.nodeSize / 2, was, id) + ball(W - r, y1, D.nodeSize / 2, now, id) +
      '<text x="' + (l - o) + '" y="' + (a[i] + 5) + '" text-anchor="end">' + (wide ? '<tspan class="nm">' + esc(q.label) + '</tspan> ' : '') + '<tspan class="cl-val"> ' + fmt(q.from, fs) + '</tspan></text><text x="' + (W - r + o) + '" y="' + (b[i] + 5) + '"><tspan class="cl-val">' + fmt(q.to, fs) + '</tspan> <tspan class="nm">' + esc(q.label) + '</tspan></text></g>'; }).join('');
  });
  sketch(x, hosts[1], function (W, H, D) {
    var wide = W >= 560, l = wide ? 170 : 10, r = wide ? 124 : 14, n = R.length || 1, st = (H - 26) / n, X = function (v) { return l + (W - l - r) * v / max; }, h = defs(id), o = D.nodeSize / 2 + 7;
    ticks(max).forEach(function (g) { h += '<line class="g" x1="' + X(max * g) + '" x2="' + X(max * g) + '" y1="0" y2="' + (H - 24) + '"/><text class="ax" x="' + X(max * g) + '" y="' + (H - 6) + '" text-anchor="' + (g || wide ? g === 1 && !wide ? 'end' : 'middle' : 'start') + '">' + fmt(max * g, fs) + '</text>'; });
    return h + R.map(function (q, i) { var y = st * (i + .5) + (wide ? 0 : 9), v0 = num(q.from), v1 = num(q.to), up = v1 >= v0; return '<g data-k="' + i + '"' + t(q) + '><rect class="hit" x="0" y="' + st * i + '" width="' + W + '" height="' + st + '"/><text class="nm" x="0" y="' + (wide ? y + 5 : y - 15) + '">' + esc(q.label) + '</text><path class="tie ln" pathLength="1" d="M' + X(v0) + ' ' + y + 'H' + X(v1) + '"/>' + ball(X(v0), y, D.nodeSize / 2, was, id) + ball(X(v1), y, D.nodeSize / 2, now, id) +
      (wide ? '<text class="cl-val sm" x="' + (X(v0) + (up ? -o : o)) + '" y="' + (y + 5) + '" text-anchor="' + (up ? 'end' : 'start') + '">' + fmt(v0, fs) + '</text><text class="cl-val sm" x="' + (X(v1) + (up ? o : -o)) + '" y="' + (y + 5) + '" text-anchor="' + (up ? 'start' : 'end') + '">' + fmt(v1, fs) + '</text>' : '') +
      '<text class="cl-val dl" x="' + W + '" y="' + (wide ? y + 5 : y - 15) + '" text-anchor="end">' + signed(v1 - v0, f) + '</text></g>'; }).join('');
  });
  deck(root, x);
});

def('lollipop-chart', 'Charts', 'Lollipop chart', 'A lighter way to compare many items: fine stems, each topped with a glass sphere.', {
  title: 'Open licence gaps by site', sub: 'Licences missing, expired or unverified', labels: null, points: [{ label: 'VIC 01', value: 12 }, { label: 'VIC 02', value: 31 }, { label: 'VIC 03', value: 9 }, { label: 'VIC 04', value: 38 }, { label: 'VIC 05', value: 27 }, { label: 'SEQ 01', value: 35 }, { label: 'SEQ 02', value: 7 }, { label: 'SEQ 03', value: 29 }, { label: 'SEQ 04', value: 11 }], note: 'Illustrative figures.'
}, function (d) { return head(d) + plot('<div class="cl-svg cl-lolly" data-dim></div>', table([d.category || 'Site', d.measure || 'Value'], arr(d.points).map(function (q) { return [q.label, fmt(q.value, d.format)]; }), d.title)) + note(d); },
function (root, d, x) {
  var P = arr(d.points), n = P.length || 1, f = d.format, fs = short(f), id = 'cl' + (++uid), max = niceMax(Math.max.apply(0, P.map(function (q) { return num(q.value); }).concat(d.reference ? num(d.reference.value) : 0, 0)));
  sketch(x, root.querySelector('.cl-lolly'), function (W, H, D) {
    var R = D.nodeSize / 2, h = defs(id), up = (W - 50) / n >= 52, l = up ? 50 : 66, R0 = d.reference, r = up ? R0 ? Math.min(150, 24 + 7.6 * Math.max(String(R0.label).length, fmt(R0.value, fs).length)) : 8 : 40, o = R0 && !up ? 24 : 0, t = R + 24, b = 28;
    if (up) ticks(max).forEach(function (g) { var y = t + (H - t - b) * (1 - g); h += '<line class="g" x1="' + l + '" x2="' + (W - (R0 ? r : 0)) + '" y1="' + y + '" y2="' + y + '"/><text class="ax" x="' + (l - 12) + '" y="' + (y + 4) + '" text-anchor="end">' + fmt(max * g, fs) + '</text>'; });
    if (R0) {   /* the benchmark sits behind the points, with its label in a margin of its own */
      var v0 = num(R0.value), y9 = t + (H - t - b) * (1 - v0 / max), x9 = l + (W - l - r) * v0 / max;
      h += up ? '<line class="ref" x1="' + l + '" x2="' + (W - r) + '" y1="' + y9 + '" y2="' + y9 + '"/><text class="reft" x="' + (W - r + 12) + '" y="' + (y9 - 3) + '">' + esc(R0.label) + '</text><text class="reft" x="' + (W - r + 12) + '" y="' + (y9 + 14) + '">' + fmt(v0, fs) + '</text>'
        : '<line class="ref" x1="' + x9 + '" x2="' + x9 + '" y1="20" y2="' + H + '"/><text class="reft" x="' + Math.max(l, Math.min(W - 60, x9)) + '" y="13" text-anchor="middle">' + esc(R0.label) + ' ' + fmt(v0, fs) + '</text>';
    }
    return h + P.map(function (q, i) {
      var v = Math.max(0, num(q.value)), T = tip(q.label, fmt(v, f));
      if (up) { var s = (W - l - r) / n, X = l + s * (i + .5), y0 = H - b, y = t + (H - t - b) * (1 - v / max); return '<g data-k="' + i + '"' + T + '><rect class="hit" x="' + (X - s / 2) + '" y="0" width="' + s + '" height="' + H + '"/><path class="stem ln" pathLength="1" d="M' + X + ' ' + y0 + 'V' + y + '"/>' + ball(X, y, R, 'var(--s1)', id) + '<text class="cl-val" x="' + X + '" y="' + (y - R - 9) + '" text-anchor="middle">' + fmt(v, fs) + '</text><text class="ax" x="' + X + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(q.label) + '</text></g>'; }
      var st = (H - o) / n, yy = o + st * (i + .5), xx = l + (W - l - r) * v / max; return '<g data-k="' + i + '"' + T + '><rect class="hit" x="0" y="' + (o + st * i) + '" width="' + W + '" height="' + st + '"/><text class="ax" x="0" y="' + (yy + 4) + '">' + esc(q.label) + '</text><path class="stem ln" pathLength="1" d="M' + l + ' ' + yy + 'H' + xx + '"/>' + ball(xx, yy, R, 'var(--s1)', id) + '<text class="cl-val" x="' + (xx + R + 7) + '" y="' + (yy + 5) + '">' + fmt(v, fs) + '</text></g>';
    }).join('');
  });
});

def('bullet-graph', 'Charts', 'Bullet graph', 'Give an executive each KPI on one line: actual, target, and whether it sits in the low, mid or high range.', {
  title: 'Compliance scorecard', sub: 'Actual against target', format: 'percent', max: 100, rows: [{ label: 'Licences current', value: 78, target: 95, ranges: [60, 85] }, { label: 'Induction complete', value: 71, target: 85, ranges: [50, 75] }, { label: 'First-year retention', value: 62, target: 72, ranges: [55, 70] }, { label: 'Leaders trained', value: 20, target: 80, ranges: [40, 70] }], note: 'Illustrative figures and ranges.'
}, function (d) {
  var R = arr(d.rows);
  return head(d) + plot('<div class="cl-legend"><span><i style="background:var(--s1)"></i>Actual</span><span><i class="tg"></i>Target</span><span><i class="r0"></i>Low</span><span><i class="r1"></i>Mid</span><span><i class="r2"></i>High</span></div><div class="cl-bullets">' + R.map(function (q) {
    var f = q.format || d.format, r = arr(q.ranges).map(num), m = num(q.max) || num(d.max) || niceMax(Math.max(num(q.value), num(q.target))), w = function (v) { return Math.max(0, Math.min(100, num(v) / m * 100)); }, gap = num(q.value) - num(q.target);
    return '<div class="cl-bul"' + tipRows(q.label, [[fmt(q.value, f), 'Actual', 0], [fmt(q.target, f), 'Target', -1], [signed(gap, f), gap < 0 ? 'Below target' : 'Above target', -1]]) + '><span class="l">' + esc(q.label) + '</span><span class="trk"><i class="r0" style="width:' + w(r[0]) + '%"></i><i class="r1" style="left:' + w(r[0]) + '%;width:' + (w(r[1]) - w(r[0])) + '%"></i><i class="r2" style="left:' + w(r[1]) + '%;width:' + (100 - w(r[1])) + '%"></i><i class="gm act cl-grow" style="--c:var(--s1);width:' + w(q.value) + '%"></i><i class="tgt" style="left:' + w(q.target) + '%"></i></span><b class="v">' + fmt(q.value, f) + '</b></div>'; }).join('') + '</div>',
    table([d.category || 'Measure', 'Actual', 'Target', 'Mid from', 'High from'], R.map(function (q) { var f = q.format || d.format; return [q.label, fmt(q.value, f), fmt(q.target, f), fmt(arr(q.ranges)[0], f), fmt(arr(q.ranges)[1], f)]; }), d.title)) + note(d);
});

/* a trend small enough to sit in a line of text; the box sets its size */
function spark(v, label, f, k) {
  v = arr(v).map(num); var lo = Math.min.apply(0, v), hi = Math.max.apply(0, v), n = v.length, id = 'cl' + (++uid), P = v.map(function (q, i) { return [n < 2 ? 50 : i / (n - 1) * 100, 36 - (q - lo) / ((hi - lo) || 1) * 32]; }), p = curve(P, 1), e = P[n - 1] || [0, 0];
  return '<span class="cl-spark" style="--c:' + sv(k || 0) + '"' + tip(label, fmt(v[0], f) + ' \u2192 ' + fmt(v[n - 1], f)) + '><svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--c)"/><stop offset="1" style="stop-color:var(--c);stop-opacity:0"/></linearGradient></defs>' + (n > 1 ? '<path class="area" d="' + p + 'L100 40L0 40Z" fill="url(#' + id + ')"/>' : '') + '<path class="ln" pathLength="1" d="' + p + '"/></svg><i style="left:' + e[0] + '%;top:' + e[1] / 40 * 100 + '%"></i></span>';
}
def('sparklines', 'Charts', 'Inline sparklines', 'Put a trend beside every figure, in glass metric pills and in table rows.', {
  title: 'Eight weeks after launch', pills: [{ label: 'Licences current', values: [61, 63, 66, 70, 74, 79, 84, 88], format: 'percent' }, { label: 'Induction days', values: [21, 20, 18, 17, 15, 13, 12, 11] }, { label: 'Admin hours a week', values: [52, 50, 47, 41, 36, 30, 26, 22] }],
  columns: ['Business', 'Training complete', 'Now', 'Change'], format: 'percent', rows: [{ label: 'Entity A', values: [56, 58, 61, 66, 70, 75, 81, 86] }, { label: 'Entity B', values: [31, 33, 33, 39, 46, 52, 60, 68] }, { label: 'Entity C', values: [44, 47, 45, 51, 58, 57, 66, 73] }], note: 'Illustrative figures.'
}, function (d) {
  function last(v) { v = arr(v); return num(v[v.length - 1]); }
  return head(d) + (arr(d.pills).length ? '<div class="cl-spills">' + arr(d.pills).map(function (p) { return '<div class="cl-item" data-glass data-a><span class="l">' + esc(p.label) + '</span><span class="r"><b class="cl-fig">' + fmt(last(p.values), p.format) + '</b>' + spark(p.values, p.label, p.format) + '</span></div>'; }).join('') + '</div>' : '') +
    (arr(d.rows).length ? '<table class="cl-table cl-sptab" data-a><thead><tr>' + arr(d.columns).map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' + arr(d.rows).map(function (r) { return '<tr><th scope="row">' + esc(r.label) + '</th><td>' + spark(r.values, r.label, d.format) + '</td><td>' + fmt(last(r.values), d.format) + '</td><td>' + signed(last(r.values) - num(arr(r.values)[0]), d.format) + '</td></tr>'; }).join('') + '</tbody></table>' : '') + note(d);
});

def('small-multiples', 'Charts', 'Small multiples', 'One small chart per site, region or team on the same scale. Hover any chart to read them all at that point.', {
  title: 'Nine sites, one scale', sub: 'Compliance training complete, month by month', format: 'percent', labels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12'],
  charts: [['VIC 01', 58, 3.6], ['VIC 02', 41, 4.4], ['VIC 03', 63, 3.1], ['VIC 04', 27, 5.2], ['VIC 05', 35, 4.6], ['SEQ 01', 30, 5.6], ['SEQ 02', 66, 2.7], ['SEQ 03', 38, 3.4], ['SEQ 04', 55, 3.8]].map(function (r, k) { return { label: r[0], values: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (m) { return Math.min(99, Math.round(r[1] + r[2] * m + 3 * Math.sin(m * .9 + k))); }) }; }), note: 'Illustrative trajectory. Every chart shares the same 0 to 100% axis.'
}, function (d) { return head(d) + plot('<div class="cl-multi" tabindex="0" role="group" aria-label="' + esc(d.title) + '. Use the arrow keys to read each point.">' + arr(d.charts).map(function (c) { return '<div class="m"><div class="h"><span>' + esc(c.label) + '</span><b></b></div><div class="p"></div></div>'; }).join('') + '</div>', table([d.category || 'Period'].concat(arr(d.charts).map(function (c) { return c.label; })), arr(d.labels).map(function (l, i) { return [l].concat(arr(d.charts).map(function (c) { return fmt(arr(c.values)[i], d.format); })); }), d.title)) + note(d); },
function (root, d, x) {
  var box = root.querySelector('.cl-multi'), M = $$(box, '.m'), C2 = arr(d.charts), L = arr(d.labels), n = L.length, at = -1, max = num(d.max) || niceMax(Math.max.apply(0, [].concat.apply([0], C2.map(function (c) { return arr(c.values).map(num); })))), id = 'cl' + (++uid);
  function Y(v, h) { return 6 + (h - 12) * (1 - v / max); }
  function read(i) {
    at = i; M.forEach(function (m, k) { var v = num(arr(C2[k].values)[i < 0 ? n - 1 : i]), p = m.querySelector('.p'), c = p.querySelector('.at'); m.querySelector('b').textContent = (i < 0 ? '' : L[i] + '  ') + fmt(v, short(d.format)); if (!c) return; var X = (n < 2 ? .5 : (i < 0 ? n - 1 : i) / (n - 1)) * p.clientWidth; c.innerHTML = (i < 0 ? '' : '<line class="xh" x1="' + X + '" x2="' + X + '" y1="0" y2="' + p.clientHeight + '"/>') + '<circle class="pt" cx="' + X + '" cy="' + Y(v, p.clientHeight) + '" r="4.5"/>'; });
  }
  function draw() {
    var edge = Math.min.apply(0, M.map(function (m) { return m.offsetLeft; }));
    M.forEach(function (m, k) {
      var p = m.querySelector('.p'), w = p.clientWidth, h = p.clientHeight; if (!w) return; var s = curve(arr(C2[k].values).slice(0, n).map(function (v, i) { return [n < 2 ? w / 2 : i / (n - 1) * w, Y(num(v), h)]; }), x.design().lineSmooth);
      p.innerHTML = '<svg width="' + w + '" height="' + h + '" aria-hidden="true"><defs><linearGradient id="' + id + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--s1)"/><stop offset="1" style="stop-color:var(--s1);stop-opacity:0"/></linearGradient></defs>' + [0, .5, 1].map(function (g) { return '<line class="g" x1="0" x2="' + w + '" y1="' + Y(max * g, h) + '" y2="' + Y(max * g, h) + '"/>' + (m.offsetLeft <= edge + 2 ? '<text class="ax" x="-8" y="' + (Y(max * g, h) + 4) + '" text-anchor="end">' + fmt(max * g, short(d.format)) + '</text>' : ''); }).join('') + '<path class="area" d="' + s + 'L' + w + ' ' + Y(0, h) + 'L0 ' + Y(0, h) + 'Z" fill="url(#' + id + k + ')"/><path class="ln" pathLength="1" d="' + s + '"/><g class="at"></g></svg>';
    }); read(at);
  }
  box.addEventListener('pointermove', function (e) { var p = e.target.closest('.m'); if (!p) return; var r = p.querySelector('.p').getBoundingClientRect(); read(Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left) / r.width * (n - 1))))); });
  box.addEventListener('pointerleave', function () { read(-1); }); box.addEventListener('blur', function () { read(-1); });
  box.addEventListener('keydown', function (e) { var s = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (s) { e.preventDefault(); e.stopPropagation(); read(Math.max(0, Math.min(n - 1, at + s))); } });
  x.watch(box, draw); x.redraw.push(draw);
});

def('waterfall-chart', 'Charts', 'Waterfall chart', 'Bridge a baseline to a target, one gain or cost at a time. Suits ROI and hours saved.', {
  title: 'From 208 administration hours to 86', sub: 'Hours a month', format: 'number', lessIsGood: true, steps: [{ label: 'Today', value: 208, total: true }, { label: 'Licence renewals', value: -46 }, { label: 'New starter entry', value: -38 }, { label: 'Spreadsheets', value: -34 }, { label: 'Audit packs', value: -22 }, { label: 'Running the platform', value: 18 }, { label: 'Target', total: true }], note: 'Illustrative estimate.'
}, function (d) {
  var f = d.format, run = 0, hi = 0, lo = 0, S = arr(d.steps).map(function (q) { var a = run, v; if (q.total) { run = q.value == null ? run : num(q.value); a = 0; v = run; } else { v = num(q.value); run += v; } hi = Math.max(hi, a, run); lo = Math.min(lo, a, run); return { label: q.label, a: a, b: run, v: v, total: !!q.total }; });
  var max = niceMax(hi), min = lo < 0 ? -niceMax(-lo) : 0, P = function (v) { return (v - min) / (max - min) * 100; };
  function kind(q) { return q.total ? 'total' : (q.v < 0) === !!d.lessIsGood ? 'gain' : 'loss'; }
  return head(d) + plot('<div class="cl-legend"><span><i style="background:var(--cl-totalColor)"></i>Total</span><span><i style="background:var(--cl-gainColor)"></i>' + esc(d.gainLabel || (d.lessIsGood ? 'Hours removed' : 'Adds')) + '</span><span><i style="background:var(--cl-lossColor)"></i>' + esc(d.lossLabel || (d.lessIsGood ? 'Hours added' : 'Takes away')) + '</span></div><div class="cl-gwrap"><div class="cl-wide"><div class="cl-colw fall"><div class="cl-grid">' +
    ticks(max).map(function (g) { return g * max; }).concat(min ? [min] : []).map(function (v) { return '<span style="bottom:' + P(v) + '%"><em>' + fmt(v, short(f)) + '</em></span>'; }).join('') + '</div><div class="cl-colsb">' + S.map(function (q, i) {
      return '<div class="c"' + tipRows(q.label, q.total ? [[fmt(q.b, f), 'Total', -1]] : [[signed(q.v, f), 'Change', -1], [fmt(q.b, f), 'Running total', -1]]) + '>' + (i < S.length - 1 ? '<span class="br" style="bottom:' + P(q.b) + '%"></span>' : '') + '<i class="gm cl-growy" style="--c:var(--cl-' + kind(q) + 'Color);bottom:' + P(Math.min(q.a, q.b)) + '%;height:' + (P(Math.max(q.a, q.b)) - P(Math.min(q.a, q.b))) + '%"><b class="cl-val">' + (q.total ? fmt(q.b, short(f)) : signed(q.v, f === 'percent' ? 'number' : f)) + '</b></i></div>'; }).join('') + '</div></div>' + xax(S.map(function (q) { return q.label; })) + '</div></div>',
    table([d.category || 'Step', 'Change', 'Running total'], S.map(function (q) { return [q.label, q.total ? '\u2013' : signed(q.v, f), fmt(q.b, f)]; }), d.title)) + note(d);
});

def('butterfly-chart', 'Charts', 'Butterfly bar', 'Mirror two groups around one axis, or switch to how far each result sits from its target.', {
  title: 'Why people leave, and where retention stands', views: [
    { label: 'Two groups', format: 'percent', left: 'First-year staff', right: 'Longer-serving staff', rows: [{ label: 'Shift pattern', left: 31, right: 19 }, { label: 'No clear training path', left: 27, right: 14 }, { label: 'Pay', left: 22, right: 34 }, { label: 'Supervisor', left: 12, right: 21 }, { label: 'Commute', left: 8, right: 12 }] },
    { label: 'Against target', format: 'percent', left: 'Below target', right: 'Above target', variance: true, rows: [{ label: 'Entity A retention', actual: 74, target: 70 }, { label: 'Entity B retention', actual: 55, target: 70 }, { label: 'Entity C retention', actual: 63, target: 70 }, { label: 'Induction on time', actual: 81, target: 75 }, { label: 'Leaders trained', actual: 48, target: 60 }] }], note: 'Illustrative figures.'
}, function (d) {
  var V = arr(d.views);
  return (V.length > 1 ? '<div class="cl-headrow">' + head(d) + tabRow(V.map(function (v) { return v.label; }), 'Comparison') + '</div>' : head(d)) + plot(pans(V.map(function (v) {
    var R = arr(v.rows), f = v.format || d.format, val = function (r) { return v.variance ? num(r.actual) - num(r.target) : 0; }, max = Math.max.apply(0, [].concat.apply([1e-9], R.map(function (r) { return v.variance ? [Math.abs(val(r))] : [num(r.left), num(r.right)]; })));
    function bar(n, c, t, side) { return '<span class="' + side + '">' + (n > 0 ? '<i class="gm cl-grow' + (side === 'lf' ? ' rev' : '') + '" style="--c:' + c + ';width:calc((100% - 64px)*' + n / max + ')"></i><b class="cl-val">' + t + '</b>' : '') + '</span>'; }
    return '<div class="cl-fly"><div class="row hd"><span class="l"></span><span class="lf">' + esc(v.left) + '</span><span class="rt">' + esc(v.right) + '</span></div>' + R.map(function (r) {
      var q = val(r); return '<div class="row"' + (v.variance ? tipRows(r.label, [[fmt(r.actual, f), 'Actual', -1], [fmt(r.target, f), 'Target', -1], [signed(q, f), 'Variance', -1]]) : tipRows(r.label, [[fmt(r.left, f), v.left, 0], [fmt(r.right, f), v.right, 1]])) + '><span class="l">' + esc(r.label) + (v.variance ? ' <em>' + fmt(r.actual, f) + '</em>' : '') + '</span>' +
        (v.variance ? bar(-q, 'var(--cl-lossColor)', signed(q, f), 'lf') + bar(q, 'var(--cl-gainColor)', signed(q, f), 'rt') : bar(num(r.left), sv(0), fmt(r.left, short(f)), 'lf') + bar(num(r.right), sv(1), fmt(r.right, short(f)), 'rt')) + '</div>'; }).join('') + '</div>'; })),
    V.map(function (v) { var f = v.format || d.format; return '<div>' + table(v.variance ? ['Measure', 'Actual', 'Target', 'Variance'] : ['Category', v.left, v.right], arr(v.rows).map(function (r) { return v.variance ? [r.label, fmt(r.actual, f), fmt(r.target, f), signed(num(r.actual) - num(r.target), f)] : [r.label, fmt(r.left, f), fmt(r.right, f)]; }), v.label) + '</div>'; }).join('')) + note(d);
}, function (root, d, x) {
  var tb = $$(root, '.cl-tview>div'); function show(i) { tb.forEach(function (t, j) { t.hidden = i !== j; }); } show(0);
  if (root.querySelector('.cl-tabs')) deck(root, x, null, show); else panels($$(root, '.cl-pan'), 0);
});

def('sankey-chart', 'Charts', 'Sankey', 'Show volume moving between stages: roles, budget or headcount. Hover a ribbon or a block to follow its path.', {
  title: 'Where 400 changing roles go', sub: 'Roles over 18 months', stages: [{ label: 'Today', nodes: ['Manual picking', 'Packing', 'Dispatch'] }, { label: 'Pathway', nodes: ['Robot operator', 'Technician', 'Team leader', 'Redeployed'] }, { label: 'In 18 months', nodes: ['Robotic sites', 'Other sites'] }],
  links: [['Manual picking', 'Robot operator', 150], ['Manual picking', 'Technician', 30], ['Manual picking', 'Team leader', 15], ['Manual picking', 'Redeployed', 25], ['Packing', 'Robot operator', 70], ['Packing', 'Technician', 20], ['Packing', 'Team leader', 10], ['Packing', 'Redeployed', 10], ['Dispatch', 'Robot operator', 20], ['Dispatch', 'Technician', 20], ['Dispatch', 'Team leader', 15], ['Dispatch', 'Redeployed', 15],
    ['Robot operator', 'Robotic sites', 220], ['Robot operator', 'Other sites', 20], ['Technician', 'Robotic sites', 65], ['Technician', 'Other sites', 5], ['Team leader', 'Robotic sites', 30], ['Team leader', 'Other sites', 10], ['Redeployed', 'Other sites', 50]].map(function (l) { return { from: l[0], to: l[1], value: l[2] }; }), note: 'Illustrative plan for 400 roles.'
}, function (d) { return head(d) + plot('<div class="cl-gwrap"><div class="cl-wide cl-svg cl-sankey"></div></div>', table(['From', 'To', d.measure || 'Roles'], arr(d.links).map(function (l) { return [l.from, l.to, fmt(l.value, d.format)]; }), d.title)) + note(d); },
function (root, d, x) {
  var St = arr(d.stages), N = {}, id = 'cl' + (++uid), host = root.querySelector('.cl-sankey');
  St.forEach(function (s, i) { arr(s.nodes).forEach(function (n, j) { N[n] = { name: n, s: i, j: j, i: 0, o: 0 }; }); });
  var L = arr(d.links).filter(function (l) { return N[l.from] && N[l.to] && N[l.to].s > N[l.from].s && num(l.value) > 0; }).map(function (l, i) { return { a: N[l.from], b: N[l.to], v: num(l.value), i: i }; });
  L.forEach(function (l) { l.a.o += l.v; l.b.i += l.v; }); var K = Object.keys(N).map(function (k) { return N[k]; }); K.forEach(function (n) { n.v = Math.max(n.i, n.o); });
  function col(n) { return n.s ? 'var(--cl-flowColor)' : sv(n.j); }
  sketch(x, host, function (W, H, D) {
    var top = 34, w = D.flowNodeWidth, l = 128, r = 116, gap = D.flowNodeGap, most = Math.max.apply(0, St.map(function (s) { return arr(s.nodes).length; }).concat(1)), n = St.length;
    var k = Math.min.apply(0, St.map(function (s) { var t = arr(s.nodes).reduce(function (a, q) { return a + N[q].v; }, 0); return t ? (H - top - gap * (arr(s.nodes).length - 1)) / t : 1e9; })), h = defs(id), X = function (i) { return n < 2 ? l : l + (W - l - r - w) * i / (n - 1); };
    k = Math.max(0, k); St.forEach(function (s, i) { var q = arr(s.nodes).map(function (m) { return N[m]; }), t = q.reduce(function (a, m) { return a + m.v * k; }, 0) + gap * (q.length - 1), y = top + (H - top - t) / 2; q.forEach(function (m) { m.y = y; m.x = X(i); m.ao = m.bi = y; y += m.v * k + gap; });
      h += '<text class="ax hd" x="' + (i === 0 ? X(0) + w : i === n - 1 ? X(i) : X(i) + w / 2) + '" y="14" text-anchor="' + (i === 0 ? 'end' : i === n - 1 ? 'start' : 'middle') + '">' + esc(s.label) + '</text>'; });
    L.slice().sort(function (p, q) { return p.a.s - q.a.s || p.a.j - q.a.j || p.b.j - q.b.j; }).forEach(function (q) { q.y0 = q.a.ao; q.a.ao += q.v * k; });
    L.slice().sort(function (p, q) { return p.b.s - q.b.s || p.b.j - q.b.j || p.a.j - q.a.j; }).forEach(function (q) { q.y1 = q.b.bi; q.b.bi += q.v * k; });
    L.forEach(function (q) { var x0 = q.a.x + w, x1 = q.b.x, c = (x1 - x0) * D.ribbonCurve, t = q.v * k, u = 'C' + (x0 + c) + ' ' + q.y0 + ' ' + (x1 - c) + ' ' + q.y1 + ' ' + x1 + ' ' + q.y1, z = 'C' + (x1 - c) + ' ' + (q.y1 + t) + ' ' + (x0 + c) + ' ' + (q.y0 + t) + ' ' + x0 + ' ' + (q.y0 + t);
      h += '<path class="rib cl-fade" data-l="' + q.i + '" data-n="' + q.a.s + '" style="--c:' + col(q.a) + '" d="M' + x0 + ' ' + q.y0 + u + 'v' + t + z + 'Z"' + tip(q.a.name + ' \u2192 ' + q.b.name, fmt(q.v, d.format)).replace(' tabindex="0"', '') + '/>'; });
    K.forEach(function (m, i) { var last = m.s === n - 1, first = !m.s, t = Math.max(2, m.v * k), rr = Math.min(5, w / 2, t / 2), tx = first ? m.x - 10 : m.x + w + 10, P = 'M' + (m.x + rr) + ' ' + m.y + 'h' + (w - 2 * rr) + 'a' + rr + ' ' + rr + ' 0 0 1 ' + rr + ' ' + rr + 'v' + (t - 2 * rr) + 'a' + rr + ' ' + rr + ' 0 0 1 ' + -rr + ' ' + rr + 'h' + -(w - 2 * rr) + 'a' + rr + ' ' + rr + ' 0 0 1 ' + -rr + ' ' + -rr + 'v' + -(t - 2 * rr) + 'a' + rr + ' ' + rr + ' 0 0 1 ' + rr + ' ' + -rr + 'Z';
      h += '<g class="nd" data-n="' + i + '"' + tip(m.name, fmt(m.v, d.format)) + '>' + gpath(P, col(m), id) + '<text class="nm" x="' + tx + '" y="' + (m.y + t / 2 - 2) + '" text-anchor="' + (first ? 'end' : 'start') + '">' + esc(m.name) + '</text><text class="ax" x="' + tx + '" y="' + (m.y + t / 2 + 15) + '" text-anchor="' + (first ? 'end' : 'start') + '">' + fmt(m.v, d.format) + '</text></g>'; });
    return h;
  });
  /* follow a path both ways from a ribbon or a block */
  function trace(on, seedL, seedN) {
    var l = {}, n = {}; function fwd(m) { n[m.name] = 1; L.forEach(function (q) { if (q.a === m && !l['f' + q.i]) { l['f' + q.i] = l[q.i] = 1; fwd(q.b); } }); } function back(m) { n[m.name] = 1; L.forEach(function (q) { if (q.b === m && !l['b' + q.i]) { l['b' + q.i] = l[q.i] = 1; back(q.a); } }); }
    if (seedL) { l[seedL.i] = 1; fwd(seedL.b); back(seedL.a); } if (seedN) { fwd(seedN); back(seedN); }
    host.classList.toggle('tr', on); $$(host, '.rib').forEach(function (e) { e.classList.toggle('on', !!l[e.dataset.l]); }); $$(host, '.nd').forEach(function (e) { e.classList.toggle('dim', on && !n[K[e.dataset.n].name]); });
  }
  function over(e) { var r = e.target.closest('.rib'), g = e.target.closest('.nd'); if (r) trace(true, L[+r.dataset.l]); else if (g) trace(true, null, K[+g.dataset.n]); else trace(false); }
  host.addEventListener('pointerover', over); host.addEventListener('pointerleave', function () { trace(false); }); host.addEventListener('focusin', over); host.addEventListener('focusout', function () { trace(false); });
});

def('column-chart', 'Charts', 'Column chart', 'Show an amount building up or changing over months or quarters.', {
  title: 'New hires to onboard', sub: 'Cumulative across 12 months at 38% turnover', format: 'number', bars: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (m) { return { label: 'M' + m, value: Math.round(380 * m / 12) }; })
}, function (d) {
  var b = arr(d.bars), f = d.format;
  return head(d) + plot(columns(b, f, d.allValues), table([d.category || 'Period', d.measure || 'Value'], b.map(function (x) { return [x.label, fmt(x.value, f)]; }), d.title)) + note(d);
});
function colMax(b) { return niceMax(Math.max.apply(0, b.map(function (x) { return num(x.value); }).concat(0))); }
function colGrid(max, f) { return ticks(max).map(function (g) { return '<span style="bottom:' + g * 100 + '%"><em>' + fmt(max * g, f === 'money' ? 'moneyShort' : f) + '</em></span>'; }).join(''); }
function columns(b, f, all) {
  var max = colMax(b), last = b.length - 1;
  return '<div class="cl-colw"><div class="cl-grid">' + colGrid(max, f) + '</div><div class="cl-colsb">' +
    b.map(function (x, i) { return '<div class="c"' + tip(x.label, fmt(x.value, f)) + '><i class="gm cl-growy" style="--c:var(--s1);height:' + Math.max(0, num(x.value)) / max * 100 + '%">' + (all || i === last ? '<b class="cl-val">' + fmt(x.value, f === 'money' ? 'moneyShort' : f) + '</b>' : '') + '</i></div>'; }).join('') + '</div></div><div class="cl-xax">' + b.map(function (x) { return '<span>' + esc(x.label) + '</span>'; }).join('') + '</div>';
}

def('line-chart', 'Charts', 'Line chart', 'Show how one to four measures move over time, and where they cross.', {
  title: 'Paid back in month 4', sub: 'Cumulative savings against year-one cost', format: 'money', labels: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12'],
  series: [{ name: 'Cumulative savings', values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (m) { return Math.round(460000 * m / 12); }) }], reference: { label: 'Year-one cost', value: 132500 }, note: 'Assumes savings arrive evenly through the year. Illustrative planning model.'
}, lineRender, lineWire);
function lineRender(d) {
  var s = arr(d.series), cols = [d.category || 'Period'].concat(s.map(function (x) { return x.name; }));
  if (d.reference) cols.push(d.reference.label);
  return head(d) + plot(legend(s.map(function (x) { return x.name; }), 1) + '<div class="cl-line"></div>', table(cols, arr(d.labels).map(function (l, i) { return [l].concat(s.map(function (x) { return fmt(arr(x.values)[i], d.format); }), d.reference ? [fmt(d.reference.value, d.format)] : []); }), d.title)) + note(d);
}
function lineWire(root, d, x) {
  var host = root.querySelector('.cl-line'), S = arr(d.series), L = arr(d.labels), n = L.length, id = 'cl' + (++uid), f = d.format, fs = f === 'money' ? 'moneyShort' : f;
  function draw() {
    var W = host.clientWidth, H = host.clientHeight, D = x.design(); if (!W || !H || !n) return;
    var all = [].concat.apply([], S.map(function (s) { return arr(s.values).map(num); })).concat(d.reference ? num(d.reference.value) : []), max = niceMax(Math.max.apply(0, all.concat(0)));
    var named = S.length > 1 && W > 620, l = 58, r = named ? 150 : 18, t = 26, b = 28, X = function (i) { return l + (W - l - r) * (n < 2 ? .5 : i / (n - 1)); }, Y = function (v) { return t + (H - t - b) * (1 - v / max); }, h = '';
    (root.querySelector('.cl-plot') || root.closest('.cl-plot')).classList.toggle('named', named);
    var ends = spread(S.map(function (s) { var v = arr(s.values); return Y(num(v[v.length - 1])); }), 24, t, H - b);
    ticks(max).forEach(function (g) { h += '<line class="g" x1="' + l + '" x2="' + (W - r) + '" y1="' + Y(max * g) + '" y2="' + Y(max * g) + '"/><text class="ax" x="' + (l - 10) + '" y="' + (Y(max * g) + 4) + '" text-anchor="end">' + fmt(max * g, fs) + '</text>'; });
    var every = Math.ceil(n / Math.max(2, Math.floor((W - l - r) / 48)));
    L.forEach(function (q, i) { if (i % every === 0) h += '<text class="ax" x="' + X(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(q) + '</text>'; });
    if (d.reference) h += '<line class="ref" x1="' + l + '" x2="' + (W - r) + '" y1="' + Y(num(d.reference.value)) + '" y2="' + Y(num(d.reference.value)) + '"/><text class="reft" x="' + (W - r) + '" y="' + (Y(num(d.reference.value)) + 18) + '" text-anchor="end">' + esc(d.reference.label) + ' ' + fmt(d.reference.value, f) + '</text>';
    S.forEach(function (s, k) {
      var v = arr(s.values).map(num), p = curve(v.map(function (q, i) { return [X(i), Y(q)]; }), D.lineSmooth), e = v.length - 1, sc = 'var(--s' + (k % 4 + 1) + ')'; if (e < 0) return;
      h += '<defs><linearGradient id="' + id + 'g' + k + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:' + sc + '"/><stop offset="1" style="stop-color:' + sc + ';stop-opacity:0"/></linearGradient></defs><path class="area" style="--n:' + S.length + '" d="' + p + 'L' + X(e) + ' ' + Y(0) + 'L' + X(0) + ' ' + Y(0) + 'Z" fill="url(#' + id + 'g' + k + ')"/>';
      h += '<path class="ln" pathLength="1" d="' + p + '" style="stroke:var(--s' + (k % 4 + 1) + ')"/><circle class="pt" cx="' + X(e) + '" cy="' + Y(v[e]) + '" r="' + D.pointSize / 2 + '" style="fill:var(--s' + (k % 4 + 1) + ')"/>';
      if (named) h += '<path class="lead" d="M' + (X(e) + D.pointSize / 2 + 2) + ' ' + Y(v[e]) + 'L' + (X(e) + 24) + ' ' + ends[k] + '" style="stroke:' + sc + '"/><text x="' + (X(e) + 30) + '" y="' + (ends[k] + 5) + '"><tspan class="cl-val">' + fmt(v[e], fs) + '</tspan> <tspan class="nm">' + esc(s.name) + '</tspan></text>'; else if (S.length < 3) h += '<text class="cl-val end" x="' + X(e) + '" y="' + (Y(v[e]) - D.pointSize / 2 - 8) + '" text-anchor="end">' + fmt(v[e], fs) + '</text>';
    });
    host.innerHTML = '<svg width="' + W + '" height="' + H + '" role="img" tabindex="0" aria-label="' + esc((d.title || 'Line chart') + '. Use the arrow keys to read each point, or view the table.') + '" id="' + id + '">' + h + '<g class="cross"></g></svg>';
    var svg = host.firstChild, g = svg.querySelector('.cross'), at = -1;
    function show(i) {
      at = i; g.innerHTML = '<line class="xh" x1="' + X(i) + '" x2="' + X(i) + '" y1="' + t + '" y2="' + (H - b) + '"/>' + S.map(function (s, k) { return '<circle class="pt" cx="' + X(i) + '" cy="' + Y(num(arr(s.values)[i])) + '" r="' + D.pointSize / 2 + '" style="fill:var(--s' + (k % 4 + 1) + ')"/>'; }).join('');
      var bx = svg.getBoundingClientRect(), rows = S.map(function (s, k) { return [fmt(arr(s.values)[i], f), s.name, 'var(--s' + (k % 4 + 1) + ')']; });
      if (d.reference) rows.push([fmt(d.reference.value, f), d.reference.label, 'currentColor']);
      x.tip(bx.left + X(i), bx.top + t + 6, L[i], rows);
    }
    function hide() { at = -1; g.innerHTML = ''; x.untip(); }
    svg.addEventListener('pointermove', function (e) { var q = e.clientX - svg.getBoundingClientRect().left; show(Math.max(0, Math.min(n - 1, Math.round((q - l) / (W - l - r) * (n - 1))))); });
    svg.addEventListener('pointerleave', hide); svg.addEventListener('blur', hide);
    svg.addEventListener('keydown', function (e) { var s = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (s) { e.preventDefault(); e.stopPropagation(); show(Math.max(0, Math.min(n - 1, at + s))); } });
  }
  x.watch(host, draw); x.redraw.push(draw);
}

def('funding-bar', 'Charts', 'Funding bar', 'Show savings stacked against the cost they need to cover.', {
  title: 'How the savings fund the solution', badge: 'Paid back in month 4', format: 'money', parts: [{ label: 'Turnover savings', value: 140000 }, { label: 'Robotics hiring avoided', value: 320000 }], marker: { label: 'Investment covered at', value: 132500 }, note: 'Illustrative planning model.'
}, function (d) {
  return '<div class="cl-headrow">' + head(d) + (d.badge ? '<span class="cl-pill" data-a>' + esc(d.badge) + '</span>' : '') + '</div>' + plot(segBar(arr(d.parts), d.marker, d.format), table(['Source', 'Value'], arr(d.parts).map(function (p) { return [p.label, fmt(p.value, d.format)]; }).concat(d.marker ? [[d.marker.label, fmt(d.marker.value, d.format)]] : []), d.title)) + note(d);
});

/* ---- Diagrams */
def('process-flow', 'Diagrams', 'Process flow', 'Map the systems or stages that connect today.', {
  title: 'Current tech stack', sub: 'Systems in use across the business', nodes: [{ tag: 'People and pay', title: 'Payroll and HRIS', body: 'Core employee and payroll records.' }, { tag: 'Credentials', title: 'Spreadsheets', body: 'Licences and certifications kept by hand.' }, { tag: 'Training', title: 'Free LMS', body: 'Delivers compliance courses.' }, { tag: 'IT support', title: 'Managed service provider', body: 'Outsourced; no in-house IT team.' }]
}, function (d) { return head(d) + '<div class="cl-flow">' + arr(d.nodes).map(function (p, i) { return (i ? '<i class="cl-link" aria-hidden="true"></i>' : '') + A('<p class="cl-tag">' + esc(p.tag || '') + '</p><h3 class="cl-h3">' + md(p.title) + '</h3><p>' + md(p.body || '') + '</p>', 'cl-item'); }).join('') + '</div>' + note(d); });

def('hub-map', 'Diagrams', 'Hub map', 'Show many teams, sites or entities depending on one centre.', {
  title: 'One set of spreadsheets behind every site', hub: 'Spreadsheets + free LMS', nodes: [{ title: 'Entity A', body: 'VIC 01, VIC 02, VIC 03' }, { title: 'Entity B', body: 'VIC 04, VIC 05, SEQ 01' }, { title: 'Entity C', body: 'SEQ 02, SEQ 03, SEQ 04' }]
}, function (d) { return head(d) + '<div class="cl-hub"><svg aria-hidden="true"></svg><div class="h" data-a><span>' + md(d.hub) + '</span></div><div class="cl-cols">' + arr(d.nodes).map(function (p) { return A('<h3 class="cl-h3">' + md(p.title) + '</h3><p>' + md(p.body || '') + '</p>', 'cl-item'); }).join('') + '</div></div>' + note(d); },
function (root, d, x) {
  var hub = root.querySelector('.cl-hub'), svg = hub.querySelector('svg');
  function off(el) { var a = 0, b = 0, w = el.offsetWidth, h = el.offsetHeight; while (el && el !== hub) { a += el.offsetLeft; b += el.offsetTop; el = el.offsetParent; } return { x: a, y: b, w: w, h: h }; }
  function draw() {
    var h = off(hub.querySelector('.h span')), x0 = h.x + h.w / 2, y0 = h.y + h.h, items = $$(hub, '.cl-item');
    svg.setAttribute('width', hub.clientWidth); svg.setAttribute('height', hub.clientHeight);
    var stacked = items.length > 1 && off(items[1]).y > off(items[0]).y + 4;
    svg.innerHTML = items.slice(0, stacked ? 1 : 99).map(function (it) { var o = off(it), a = o.x + o.w / 2, m = (y0 + o.y) / 2; return '<path pathLength="1" d="M' + x0 + ' ' + y0 + 'C' + x0 + ' ' + m + ' ' + a + ' ' + m + ' ' + a + ' ' + (o.y - 4) + '"/><circle cx="' + a + '" cy="' + (o.y - 4) + '" r="4"/>'; }).join('');
  }
  x.watch(hub, draw); x.redraw.push(draw);
});

def('plan-timeline', 'Diagrams', 'Plan timeline', 'Lay a mutual plan across weeks. Selecting a bar shows its actions, owners and deliverable.', {
  title: '90-day mutual evaluation plan', unit: 'Wk', length: 12, phases: [
    { label: 'Audit alignment', start: 1, end: 2, points: ['Operations Director joins', 'Retail audit clauses reviewed', 'Site licences and HRIS path agreed'], deliverable: 'Confirmed audit and technical scope', owners: 'Operations Director, GM P&C, Account Executive' },
    { label: 'Walkthroughs', start: 3, end: 5, points: ['Role-based sandbox sessions', 'Mobile floor and one-click audit', 'Three acquisitions, one role structure'], deliverable: 'Validated phased rollout blueprint', owners: 'GM P&C, Site Managers, Solution Consultant' },
    { label: 'CFO business case', start: 6, end: 8, points: ['Cost of inaction on Bramble figures', 'Internal budget path agreed', 'Security and MSA review'], deliverable: 'CFO-ready investment case', owners: 'CFO, MSP Partner, Value Consultant' },
    { label: 'Go / no-go', start: 9, end: 12, points: ['Joint executive review', 'Agreed go / no-go decision', 'Phase 01 go-live date locked'], deliverable: 'Signed partnership and 30-day launch', owners: 'CEO, CFO, Executive Sponsor' }]
}, function (d) {
  var n = Math.max(1, Math.min(52, num(d.length) || 12)), P = arr(d.phases), i, ax = '';
  for (i = 1; i <= n; i++) ax += '<span>' + esc(d.unit || '') + ' ' + i + '</span>';
  return head(d) + '<div class="cl-gwrap" data-a><div class="cl-gantt" style="--n:' + n + '"><div class="ax" aria-hidden="true">' + ax + '</div><div role="tablist" aria-label="Phases">' + P.map(function (p) {
    return '<div class="r" role="presentation"><button type="button" role="tab" style="grid-column:' + num(p.start) + '/' + (num(p.end) + 1) + '"><span>' + esc(p.label) + '</span></button></div>'; }).join('') + '</div></div></div>' +
    '<div class="cl-stack cl-pans" data-a>' + P.map(function (p) { return '<div class="cl-pan" role="tabpanel"><div class="cl-two3"><div><p class="cl-tag">' + esc((d.unit || '') + ' ' + p.start + '\u2013' + p.end) + '</p><h3 class="cl-h3">' + esc(p.label) + '</h3></div><ul class="cl-ul">' + arr(p.points).map(function (q) { return '<li>' + md(q) + '</li>'; }).join('') + '</ul><div><p class="cl-tag">Deliverable</p><p><b>' + md(p.deliverable || '') + '</b></p><p class="cl-note">' + esc(p.owners || '') + '</p></div></div></div>'; }).join('') + '</div>';
}, function (root) { var b = $$(root, '[role=tab]'), p = $$(root, '.cl-pan'); function pick(i) { select(b, i, 'aria-selected'); panels(p, i); } arrows(b, pick); pick(0); });

def('comparison-table', 'Diagrams', 'Comparison table', 'Compare options or states across the same criteria.', {
  title: 'Today against one platform', columns: ['', 'Spreadsheets + free LMS', 'One platform'], rows: [['Licence visibility', 'Checked site by site', '**One live record**'], ['Audit evidence', 'Reconciled by hand', '**Ready on request**'], ['Onboarding', 'Three different paths', '**One path for every site**'], ['Robotics readiness', 'Not tracked', '**Tracked before each go-live**']]
}, function (d) { return head(d) + '<div class="cl-tw" data-a>' + table(arr(d.columns), arr(d.rows).map(arr), d.title) + '</div>' + note(d); });

/* ---- Interactive */
def('accordion', 'Interactive', 'Accordion', 'Hold several findings in one container; open one at a time.', {
  title: 'Four operational breakdowns', sub: 'Select one to see the diagnosis and commercial impact', items: [
    { title: 'Static tracking against live audits', tag: 'Contract exposure', body: 'Spreadsheets and the free LMS record one-off completions, not which licences are current or expiring.', impact: 'Any gap found on an unannounced visit puts the largest retail contract at risk.' },
    { title: 'Manual enrolment across three entities', tag: 'Operational friction', body: 'The acquired businesses still run separate role definitions and training matrices, so moving staff between sites needs manual checks.', impact: 'Rostering, peak cover and transfers slow down.' },
    { title: 'Missing reskilling pathways', tag: '400-role bottleneck', body: 'No pathway exists to move 400 workers into robotic picking over 18 months.', impact: 'The automation return relies on operators who are not yet prepared for it.' },
    { title: 'High-touch admin at 38% turnover', tag: 'Capacity ceiling', body: 'About 380 new hires a year are keyed in by hand by a two-person team.', impact: 'Little time is left for compliance, retention or planning.' }]
}, function (d) {
  var id = 'acc' + (++uid);
  return head(d) + '<div class="cl-acc">' + arr(d.items).map(function (p, i) { return '<div class="cl-item it" data-a><h3><button type="button" aria-expanded="false" aria-controls="' + id + i + '"><span class="t">' + md(p.title) + '</span>' + (p.tag ? '<span class="cl-tag">' + esc(p.tag) + '</span>' : '') + '<i aria-hidden="true"></i></button></h3><div class="bd" id="' + id + i + '"><div><p>' + md(p.body) + '</p>' + (p.impact ? '<p class="imp">' + md(p.impact) + '</p>' : '') + '</div></div></div>'; }).join('') + '</div>';
}, function (root, d, x) {
  var acc = root.querySelector('.cl-acc'), its = $$(acc, '.it'), open = 0;
  function draw() { its.forEach(function (it, i) { it.classList.toggle('open', i === open); it.querySelector('button').setAttribute('aria-expanded', String(i === open)); it.querySelector('.bd').inert = i !== open; }); }
  its.forEach(function (it, i) { it.querySelector('button').addEventListener('click', function () { open = open === i ? -1 : i; draw(); }); });
  draw();
  reserve(x, acc, function () { var hs = its.map(function (it) { return it.querySelector('.bd>div').scrollHeight; }), cur = its.reduce(function (a, it) { return a + it.offsetHeight - it.querySelector('.bd').offsetHeight; }, 0); return cur + Math.max.apply(0, hs.concat(0)) + x.design().itemGap * (its.length - 1); });
});

def('expanding-cards', 'Interactive', 'Expanding cards', 'Lead with a figure per card; hover, focus or tap widens it to show the detail.', {
  title: 'Operational reality', sub: 'Hover over a card to expand it', cards: [
    { value: '3', label: 'Acquired businesses', body: 'Separate role structures, training programs and pay frameworks.', detail: 'Three acquisitions in four years, each still running its own roles, training and pay alongside Bramble\u2019s.' },
    { value: '9', label: 'Warehouse sites', body: 'No single view of licences and certifications.', detail: 'Records sit in spreadsheets and a free LMS, held separately across Victoria and South-East Queensland.' },
    { value: '0', label: 'Formal leadership training', body: 'Supervisors are promoted straight from the floor.', detail: 'No formal leadership program is in place, while annual warehouse turnover runs at 38%.' },
    { value: '400', label: 'Roles in scope', body: 'Robotic picking reshapes these roles in 18 months.', detail: 'Robotic picking arrives at three sites, changing the scope of about 400 roles.' }]
}, function (d) { return head(d) + '<div class="cl-exp">' + arr(d.cards).map(function (p) { return '<button type="button" class="cl-item x" data-a aria-expanded="false"><span class="s">' + count(p.value) + '<span class="cl-h3">' + esc(p.label) + '</span><span class="p">' + md(p.body) + '</span></span><span class="dt"><span>' + md(p.detail) + '</span></span></button>'; }).join('') + '</div>'; },
function (root, d, x) {
  var box = root.querySelector('.cl-exp'), cs = $$(box, '.x'), open = -1, tm = 0;
  function set(i) { if (i === open) return; open = i; box.classList.toggle('has', i >= 0); cs.forEach(function (c, j) { c.classList.toggle('open', i === j); c.setAttribute('aria-expanded', String(i === j)); }); }
  function later(i, ms) { clearTimeout(tm); tm = setTimeout(function () { set(i); }, ms); }
  cs.forEach(function (c, i) {
    c.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') later(i, 140); });
    c.addEventListener('focus', function () { if (c.matches(':focus-visible')) later(i, 0); });
    c.addEventListener('click', function (e) { if (e.pointerType === 'mouse') later(i, 0); else later(open === i ? -1 : i, 0); });
  });
  box.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') later(-1, 220); });
  box.addEventListener('focusout', function (e) { if (!box.contains(e.relatedTarget)) later(-1, 100); });
  /* measure with transitions off: every card open in turn, keep the tallest */
  reserve(x, box, function () { var was = open, m = 0; box.classList.add('measure'); for (var i = -1; i < cs.length; i++) { set(i); m = Math.max(m, box.offsetHeight); } set(was); void box.offsetHeight; box.classList.remove('measure'); return m; });
});

def('tabs', 'Interactive', 'Tabs', 'Show the same message for different readers, such as each executive.', {
  title: 'What this means for each leader', tabs: [
    { label: 'CEO', title: 'One gap exposes two priorities', body: 'The retailer relationship and the robotics return both depend on knowing who is trained, licensed and ready.' },
    { label: 'CFO', title: 'Spend follows value', body: 'Phase one is compliance only, and the case is built on hard savings that pay back inside the first year on our assumptions.' },
    { label: 'GM People & Culture', title: 'Your team runs it, not builds it', body: 'A vendor-led build, with the managed service provider handling data feeds, for a team of two supporting 1,300 staff.' },
    { label: 'Operations Director', title: 'Crews ready before each robot arrives', body: 'Operator pathways and readiness tracked by site, ahead of each go-live.' }]
}, function (d) { return head(d) + tabRow(arr(d.tabs).map(function (t) { return t.label; }), d.title) + pans(arr(d.tabs).map(function (t) { return '<h3 class="cl-h2">' + md(t.title) + '</h3><p class="cl-lead">' + md(t.body) + '</p>'; })); },
function (root, d, x) { deck(root, x); });

def('phase-pipeline', 'Interactive', 'Phase pipeline', 'Walk through a phased solution: outcome, steps and headline figure for each phase.', {
  title: 'Value pipeline', sub: 'From immediate audit readiness to one unified platform', phases: [
    { name: 'Protect', title: 'Audit-ready in one click', value: '1,300', valueLabel: 'staff in one compliance record', body: 'Every licence, certification and course in one record, assigned by role and site.', steps: ['Load all staff from the HRIS', 'Migrate spreadsheets and LMS records', 'Automate renewals and expiry alerts'] },
    { name: 'Stabilise', title: 'One platform, one Bramble', value: '3 \u2192 1', valueLabel: 'acquisitions on one onboarding path', body: 'One onboarding path for every site and common role definitions across the acquired businesses.', steps: ['Set first-90-day milestones', 'Harmonise role definitions', 'Launch a frontline leader program'] },
    { name: 'Transform', title: 'Robotic sites staffed from within', value: '400', valueLabel: 'changing roles staffed from within', body: 'Map the skills of changing roles, build operator pathways and track readiness before go-live.', steps: ['Map current and future skills', 'Launch technician pathways', 'Name successors for site managers'] }]
}, function (d) {
  var P = arr(d.phases);
  return head(d) + '<div class="cl-phases" role="tablist" data-a>' + P.map(function (p, i) { return '<button type="button" role="tab"><i>' + (i + 1) + '</i><span>' + esc(p.name) + '</span></button>'; }).join('') + '</div><div class="cl-stack cl-pans" data-a>' + P.map(function (p) {
    return '<div class="cl-pan" role="tabpanel"><div class="cl-two"><div><h3 class="cl-h2">' + md(p.title) + '</h3><p>' + md(p.body) + '</p><p class="cl-inline"><span class="cl-fig">' + esc(p.value) + '</span><span>' + esc(p.valueLabel) + '</span></p></div><ol class="cl-steps">' + arr(p.steps).map(function (s, i) { return '<li class="cl-item"><span class="cl-n">' + (i + 1) + '</span><span>' + md(s) + '</span></li>'; }).join('') + '</ol></div></div>'; }).join('') + '</div>';
}, function (root) { var b = $$(root, '[role=tab]'), p = $$(root, '.cl-pan'); function pick(i) { select(b, i, 'aria-selected'); b.forEach(function (x, j) { x.classList.toggle('done', j <= i); }); panels(p, i); } arrows(b, pick); pick(0); });

def('roi-calculator', 'Interactive', 'ROI calculator', 'Let the customer move their own assumptions and watch the return change.', {
  title: 'Interactive ROI simulator', format: 'money',
  presets: { Conservative: { rate: 28, cut: 10, cost: 5000, external: 15 }, Target: { rate: 32, cut: 15, cost: 6000, external: 20 }, Stretch: { rate: 38, cut: 20, cost: 7000, external: 30 } },
  inputs: [{ key: 'rate', label: 'Warehouse turnover rate', min: 15, max: 45, step: 1, value: 28, format: 'percent' }, { key: 'cut', label: 'Target churn reduction', min: 5, max: 25, step: 1, value: 10, format: 'percent' }, { key: 'cost', label: 'Cost to replace one worker', min: 2500, max: 10000, step: 250, value: 5000, format: 'money' }, { key: 'external', label: 'Robotics roles hired externally', min: 5, max: 40, step: 1, value: 15, format: 'percent' }],
  constants: { staff: 1000, roles: 400, hire: 8000, invest: 132500 },
  outputs: [{ label: 'Savings a year', formula: 'staff*rate/100*cut/100*cost + roles*external/100*hire*12/18' }, { label: 'Year-one cost', formula: 'invest' }, { label: 'Surplus', formula: 'staff*rate/100*cut/100*cost + roles*external/100*hire*12/18 - invest' }],
  bar: { parts: [{ label: 'Turnover savings', formula: 'staff*rate/100*cut/100*cost' }, { label: 'Robotics hiring avoided', formula: 'roles*external/100*hire*12/18' }], marker: { label: 'Cost', formula: 'invest' } },
  note: 'Illustrative planning model. Assumes 1,000 floor staff and $8,000 per external hire over 18 months.'
}, function (d) {
  var ps = Object.keys(d.presets || {}), id = 'roi' + (++uid);
  return '<div class="cl-headrow">' + head(d) + (ps.length ? '<div class="cl-tabs sm" role="group" aria-label="Presets" data-a>' + ps.map(function (p) { return '<button type="button" data-p="' + esc(p) + '" aria-pressed="false">' + esc(p) + '</button>'; }).join('') + '</div>' : '') + '</div><div class="cl-two cl-roi"><div class="ins">' +
    arr(d.inputs).map(function (s) { return '<div class="cl-item" data-a><label for="' + id + esc(s.key) + '"><span>' + esc(s.label) + '</span><output></output></label><input type="range" id="' + id + esc(s.key) + '" data-k="' + esc(s.key) + '" min="' + num(s.min) + '" max="' + num(s.max) + '" step="' + (num(s.step) || 1) + '"></div>'; }).join('') + '</div><div class="outs"><div class="os" aria-live="polite">' +
    arr(d.outputs).map(function (o, i, a) { return '<div class="cl-item' + (i === a.length - 1 ? ' hot' : '') + '" data-a><span>' + esc(o.label) + '</span><b class="cl-fig"></b></div>'; }).join('') + '</div>' + (d.bar ? '<div class="bar" data-a></div>' : '') + '</div></div>' + note(d);
}, function (root, d, x) {
  var V = {}, ins = arr(d.inputs), els = $$(root, 'input[type=range]'), pb = $$(root, '[data-p]'), figs = $$(root, '.os .cl-fig'), bar = root.querySelector('.bar');
  ins.forEach(function (s) { V[s.key] = num(s.value); });
  var names = pb.map(function (b) { return b.dataset.p; }), sl = els.map(function (e, i) { return slider(x, e, ins[i], function (v) { V[ins[i].key] = v; draw(); }); });
  function preset(n) { if (d.presets[n]) Object.assign(V, d.presets[n]); draw(); }
  var pg = pb.length ? segs(x, pb[0].parentNode, names.concat('Custom'), 0, function (i) { preset(names[i]); }) : null;
  function draw() {
    var all = Object.assign({}, d.constants, V), ev = function (p) { return { label: p.label, value: calc(p.formula, all) }; };
    els.forEach(function (e, i) { var s = ins[i]; e.value = V[s.key]; e.style.setProperty('--fill', (V[s.key] - s.min) / (s.max - s.min) * 100 + '%'); e.previousElementSibling.lastChild.textContent = fmt(V[s.key], s.format); sl[i].set(V[s.key], fmt(V[s.key], s.format)); });
    arr(d.outputs).forEach(function (o, i) { figs[i].textContent = fmt(calc(o.formula, all), o.format || d.format); });
    if (bar) bar.innerHTML = segBar(arr(d.bar.parts).map(ev), d.bar.marker && ev(d.bar.marker), d.format);
    var at = names.length;
    pb.forEach(function (b, i) { var p = d.presets[b.dataset.p], on = Object.keys(p).every(function (k) { return V[k] === p[k]; }); if (on) at = i; b.setAttribute('aria-pressed', String(on)); });
    if (pg) pg.set(at);
  }
  els.forEach(function (e) { e.addEventListener('input', function () { V[e.dataset.k] = +e.value; draw(); }); });
  pb.forEach(function (b) { b.addEventListener('click', function () { preset(b.dataset.p); }); });
  draw();
});

def('scenario-toggle', 'Interactive', 'Scenario toggle', 'Switch a simulation on and reveal results one at a time, such as a surprise audit.', {
  title: 'Unannounced retail audit stress test', sub: 'A no-notice audit across nine sites and three acquired entities', toggle: 'Simulate the audit', idle: 'Not checked', summary: '4 of 9 verified, 5 flagged', summaryIdle: 'Nine warehouses, one set of spreadsheets',
  groups: [{ title: 'Entity A', items: [{ name: 'VIC 01', ok: true, status: 'Verified' }, { name: 'VIC 02', ok: false, status: 'Licence expiry unverified' }, { name: 'VIC 03', ok: true, status: 'Verified' }] }, { title: 'Entity B', items: [{ name: 'VIC 04', ok: false, status: 'Safety matrix mismatch' }, { name: 'VIC 05', ok: false, status: 'Sign-off missing' }, { name: 'SEQ 01', ok: false, status: 'Safety matrix mismatch' }] }, { title: 'Entity C', items: [{ name: 'SEQ 02', ok: true, status: 'Verified' }, { name: 'SEQ 03', ok: false, status: 'Licence expiry unverified' }, { name: 'SEQ 04', ok: true, status: 'Verified' }] }], note: 'Simulated audit result.'
}, function (d) {
  return '<div class="cl-headrow">' + head(d) + '<label class="cl-switch" data-a><span>' + esc(d.toggle) + '</span><input type="checkbox" role="switch"><i aria-hidden="true"></i></label></div><div class="cl-cols cl-sites">' + arr(d.groups).map(function (g) { return A('<h3 class="cl-h3">' + esc(g.title) + '</h3><ul>' + arr(g.items).map(function (s) { return '<li data-ok="' + !!s.ok + '"><i aria-hidden="true"></i><b>' + esc(s.name) + '</b><span class="cl-stack"><span class="a">' + esc(d.idle) + '</span><span class="b">' + esc(s.status) + '</span></span></li>'; }).join('') + '</ul>', 'cl-item'); }).join('') + '</div><p class="cl-lead sum" data-a aria-live="polite">' + md(d.summaryIdle) + '</p>' + note(d);
}, function (root, d, x) {
  var sw = root.querySelector('input'), li = $$(root, '.cl-sites li'), sum = root.querySelector('.sum'), tm = [];
  x.off.push(function () { tm.forEach(clearTimeout); });
  function lab(l, on) { l.querySelector('.a').setAttribute('aria-hidden', String(on)); l.querySelector('.b').setAttribute('aria-hidden', String(!on)); }
  li.forEach(function (l) { lab(l, false); });
  toggle(x, root.querySelector('.cl-switch'));
  sw.addEventListener('change', function () {
    tm.forEach(clearTimeout); tm = [];
    if (!sw.checked) { li.forEach(function (l) { l.classList.remove('on'); lab(l, false); }); sum.innerHTML = md(d.summaryIdle); return; }
    li.forEach(function (l, i) { tm.push(setTimeout(function () { l.classList.add('on'); lab(l, true); }, reduce ? 0 : 200 + i * 220)); });
    tm.push(setTimeout(function () { sum.innerHTML = md(d.summary); }, reduce ? 0 : 200 + li.length * 220));
  });
});

/* ---- Liquid glass: one container per component from Liquid Glass for the Web */
function mixed(V) { return V.some(function (v) { return v.chart && v.chart !== 'column'; }); }
def('switchable-chart', 'Liquid glass', 'Switchable chart', 'Segmented control: one chart, several measures. Drag or tap to change what the columns show.', {
  title: 'What builds up over the first year', sub: 'Cumulative by quarter', views: [
    { label: 'Savings', format: 'money', bars: [{ label: 'Q1', value: 115000 }, { label: 'Q2', value: 230000 }, { label: 'Q3', value: 345000 }, { label: 'Q4', value: 460000 }] },
    { label: 'New hires', format: 'number', bars: [{ label: 'Q1', value: 95 }, { label: 'Q2', value: 190 }, { label: 'Q3', value: 285 }, { label: 'Q4', value: 380 }] },
    { label: 'Roles prepared', format: 'number', bars: [{ label: 'Q1', value: 67 }, { label: 'Q2', value: 133 }, { label: 'Q3', value: 200 }, { label: 'Q4', value: 267 }] }], note: 'Assumes each measure builds evenly. Illustrative planning model.'
}, function (d) {
  var V = arr(d.views);
  if (mixed(V)) return '<div class="cl-headrow">' + head(d) + tabRow(V.map(function (v) { return v.label; }), 'View') + '</div>' + plot(pans(V.map(function (v) {
    return v.chart === 'line' ? legend(arr(v.series).map(function (q) { return q.name; }), 1) + '<div class="cl-line"></div>' : v.chart === 'bar' ? hbars(arr(v.bars), v.format) : columns(arr(v.bars), v.format, 1);
  })), V.map(function (v) { return '<div>' + (v.chart === 'line' ? seriesTable({ category: v.category || 'Period', series: v.series, labels: v.labels, format: v.format, title: v.label }) : table([v.category || (v.chart === 'bar' ? 'Category' : 'Period'), v.measure || 'Value'], arr(v.bars).map(function (b) { return [b.label, fmt(b.value, v.format)]; }), v.label)) + '</div>'; }).join('')) + note(d);
  return '<div class="cl-headrow">' + head(d) + tabRow(V.map(function (v) { return v.label; }), 'Measure') + '</div>' + (V[0] ? plot(columns(arr(V[0].bars), V[0].format, 1), V.map(function (v) { return '<div>' + table(['Period', v.label], arr(v.bars).map(function (b) { return [b.label, fmt(b.value, v.format)]; }), v.label) + '</div>'; }).join('')) : '') + note(d);
}, function (root, d, x) {
  var V = arr(d.views), flat = root.querySelector('.cl-tabs'), b = $$(flat, 'button'), tb = $$(root, '.cl-tview>div'), chart = root.querySelector('.cl-chart'), g; if (!V.length) return;
  if (mixed(V)) {
    var P = $$(root, '.cl-pan'), show = function (i) { select(b, i, 'aria-selected'); if (g) g.set(i); panels(P, i); tb.forEach(function (t, j) { t.hidden = i !== j; }); };
    V.forEach(function (v, i) { if (v.chart === 'line') lineWire(P[i], Object.assign({ title: v.label }, v), x); });
    g = segs(x, flat, V.map(function (v) { return v.label; }), 0, show); arrows(b, show); show(0); return;
  }
  function pick(i) {
    var v = V[i], bars = arr(v.bars), max = colMax(bars), cs = $$(chart, '.cl-colsb .c');
    select(b, i, 'aria-selected'); if (g) g.set(i); tb.forEach(function (t, j) { t.hidden = i !== j; });
    if (cs.length !== bars.length) { chart.innerHTML = columns(bars, v.format, 1); return; }
    chart.querySelector('.cl-grid').innerHTML = colGrid(max, v.format);
    cs.forEach(function (c, j) { var q = bars[j], t = fmt(q.value, v.format); c.dataset.tip = t; c.dataset.tipl = q.label; c.setAttribute('aria-label', q.label + ': ' + t); c.firstChild.style.height = Math.max(0, num(q.value)) / max * 100 + '%'; c.querySelector('.cl-val').textContent = fmt(q.value, v.format === 'money' ? 'moneyShort' : v.format); });
    $$(chart, '.cl-xax span').forEach(function (s, j) { s.textContent = bars[j].label; });
  }
  g = segs(x, flat, V.map(function (v) { return v.label; }), 0, pick); arrows(b, pick); pick(0);
});

def('cost-of-waiting', 'Liquid glass', 'Cost of waiting', 'Block slider: drag one assumption and watch a single figure answer it.', {
  title: 'What does waiting cost?', body: 'Each month without a decision is a month of savings Bramble does not collect.', input: { key: 'months', label: 'Months of delay', min: 0, max: 12, step: 1, value: 4 },
  constants: { savings: 460000, cost: 132500 }, result: { label: 'savings missed', formula: 'savings*months/12', format: 'money' },
  outputs: [{ label: 'A month', formula: 'savings/12', format: 'money' }, { label: 'Share of the year-one cost', formula: 'savings*months/12/cost*100', format: 'percent' }], note: 'Based on $460,000 modelled savings a year. Illustrative planning model.'
}, function (d) {
  var id = 'cw' + (++uid);
  return '<div class="cl-two">' + '<div class="cl-col">' + head(d) + (d.body ? '<p class="cl-lead" data-a>' + md(d.body) + '</p>' : '') + '</div><div class="cl-col"><p class="cl-res" data-a aria-live="polite"><span class="cl-fig"></span> <span>' + esc((d.result || {}).label) + '</span></p>' +
    '<div class="cl-blk" data-a><label class="cl-h3" for="' + id + '"><span>' + esc((d.input || {}).label) + '</span> <output></output></label><input type="range" id="' + id + '" min="' + num((d.input || {}).min) + '" max="' + num((d.input || {}).max) + '" step="' + (num((d.input || {}).step) || 1) + '"></div>' +
    '<div class="os">' + arr(d.outputs).map(function (o) { return '<div class="cl-item" data-a><span>' + esc(o.label) + '</span><b></b></div>'; }).join('') + '</div></div></div>' + note(d);
}, function (root, d, x) {
  var s = d.input || {}, V = Object.assign({}, d.constants), e = root.querySelector('input'), out = $$(root, '.os b'), r = d.result || {}, g;
  function put(v) {
    V[s.key] = v; e.value = v; e.style.setProperty('--fill', (v - s.min) / (s.max - s.min) * 100 + '%'); root.querySelector('output').textContent = fmt(v, s.format);
    root.querySelector('.cl-res .cl-fig').textContent = fmt(calc(r.formula || '0', V), r.format);
    arr(d.outputs).forEach(function (o, i) { out[i].textContent = fmt(calc(o.formula, V), o.format); }); if (g) g.set(v, fmt(v, s.format));
  }
  e.addEventListener('input', function () { put(+e.value); }); g = slider(x, e, s, put, true); if (liq(x)) root.querySelector('.cl-blk').classList.add('liq'); put(num(s.value));
});

def('scope-builder', 'Liquid glass', 'Scope builder', 'Switches: let the customer turn parts of the proposal on and off and see the total.', {
  title: 'Build the first phase', sub: 'Switch parts on or off to see the year-one investment', format: 'money', totalLabel: 'Year-one investment', items: [
    { title: 'Compliance and licences', body: 'Every licence and certification in one live record', value: 52000, on: true, locked: true }, { title: 'Onboarding', body: 'One path for every site and acquired business', value: 28500, on: true },
    { title: 'Frontline leadership', body: 'A program for supervisors promoted from the floor', value: 22000, on: false }, { title: 'Robotics pathways', body: 'Readiness tracked by site before each go-live', value: 30000, on: false }], note: 'Compliance is the foundation, so it stays on. Illustrative split of the year-one cost.'
}, function (d) {
  return head(d) + '<div class="cl-scope">' + arr(d.items).map(function (p) { return '<label class="cl-item cl-switch" data-a><span class="w"><b>' + esc(p.title) + '</b><span>' + md(p.body || '') + '</span></span><span class="v">' + fmt(p.value, d.format) + '</span><input type="checkbox" role="switch" aria-label="' + esc(p.title) + '"' + (p.on ? ' checked' : '') + (p.locked ? ' disabled' : '') + '><i aria-hidden="true"></i></label>'; }).join('') +
    '</div><div class="cl-total" data-a aria-live="polite"><span><b>' + esc(d.totalLabel) + '</b><span class="cl-note"></span></span><span class="cl-fig"></span></div>' + note(d);
}, function (root, d, x) {
  var P = arr(d.items), rows = $$(root, '.cl-switch');
  function sum() { var n = 0, t = 0; rows.forEach(function (r, i) { var on = r.querySelector('input').checked; r.classList.toggle('on', on); if (on) { n++; t += num(P[i].value); } }); root.querySelector('.cl-total .cl-fig').textContent = fmt(t, d.format); root.querySelector('.cl-total .cl-note').textContent = n + ' of ' + P.length + ' parts included'; }
  rows.forEach(function (r) { toggle(x, r); r.addEventListener('change', sum); }); sum();
});

def('record-picker', 'Liquid glass', 'Record picker', 'Menu: choose one site, team or role from a longer list and read its record.', {
  title: 'Where does each site stand?', sub: 'Choose a warehouse to see its simulated audit result', menuLabel: 'Choose a site', records: [
    ['VIC 01', 'Entity A', ''], ['VIC 02', 'Entity A', 'Licence expiry unverified'], ['VIC 03', 'Entity A', ''], ['VIC 04', 'Entity B', 'Safety matrix mismatch'], ['VIC 05', 'Entity B', 'Sign-off missing'], ['SEQ 01', 'Entity B', 'Safety matrix mismatch'], ['SEQ 02', 'Entity C', ''], ['SEQ 03', 'Entity C', 'Licence expiry unverified'], ['SEQ 04', 'Entity C', '']
  ].map(function (r) { return { label: r[0], value: r[2] ? 'Flagged' : 'Verified', body: r[2] ? 'The auditor would find a gap at this site: ' + r[2].toLowerCase() + '.' : 'Records at this site hold up to an unannounced visit.', facts: [{ label: 'Business', value: r[1] }, { label: 'Finding', value: r[2] || 'None' }, { label: 'With one platform', value: r[2] ? 'Alert raised before the audit' : 'Evidence ready on request' }] }; }), selected: 1, note: 'Simulated audit result.'
}, function (d) {
  var R = arr(d.records);
  return '<div class="cl-headrow cl-menurow">' + head(d) + '<select class="cl-select" data-a aria-label="' + esc(d.menuLabel) + '">' + R.map(function (r) { return '<option>' + esc(r.label) + '</option>'; }).join('') + '</select></div>' + pans(R.map(function (r) {
    return '<div class="cl-two"><div><p class="cl-tag">' + esc(r.label) + '</p><p class="cl-fig">' + esc(r.value) + '</p><p>' + md(r.body) + '</p></div><div class="os">' + arr(r.facts).map(function (f) { return '<div class="cl-item"><span>' + esc(f.label) + '</span><b>' + esc(f.value) + '</b></div>'; }).join('') + '</div></div>'; })) + note(d);
}, function (root, d, x) {
  var R = arr(d.records), s = root.querySelector('select'), p = $$(root, '.cl-pan'), g, at = Math.min(R.length - 1, num(d.selected));
  function items() { return R.map(function (r, i) { return { label: String(r.label), checked: i === at, onSelect: function () { pick(i); } }; }); }
  function pick(i) { at = i; s.selectedIndex = i; panels(p, i); if (g) g.set({ icon: String(R[i].label), items: items(), 'aria-label': d.menuLabel + ', ' + R[i].label }); }
  s.addEventListener('change', function () { pick(s.selectedIndex); });
  if (R.length && liq(x)) { s.classList.add('off'); g = place(x, s, 'GlassMenu', { icon: String(R[at].label), items: items(), 'aria-label': String(d.menuLabel) }, function (D) { return { width: D.menuWidth, size: D.buttonSize }; }); }
  if (R.length) pick(at);
});

def('answer-finder', 'Liquid glass', 'Answer finder', 'Search field: a requirements or question list the customer can filter as they type.', {
  title: 'Your requirements, answered', placeholder: 'Search requirements', empty: 'No requirement matches that search.', items: [
    { q: 'Know which licences expire next', a: 'Alerts go out 60 days before each expiry, by role and site.' }, { q: 'Pass an unannounced retail audit', a: 'Evidence for every site is ready on request.' },
    { q: 'Onboard about 380 people a year', a: 'One onboarding path assigned automatically from the HRIS.' }, { q: 'Bring three acquired businesses together', a: 'Common role definitions across all three.' }, { q: 'Prepare 400 roles for robotics', a: 'Operator pathways, with readiness tracked before each go-live.' }]
}, function (d) {
  return '<div class="cl-headrow">' + head(d) + '<input type="search" class="cl-search" data-a placeholder="' + esc(d.placeholder) + '" aria-label="' + esc(d.placeholder) + '"></div><div class="cl-find cl-stack"><ul>' + arr(d.items).map(function (p) { return '<li class="cl-item" data-a><b>' + md(p.q) + '</b><span>' + md(p.a) + '</span></li>'; }).join('') + '</ul><p class="none" role="status"></p></div>';
}, function (root, d, x) {
  var e = root.querySelector('.cl-search'), box = root.querySelector('.cl-find'), li = $$(box, 'li'), none = box.querySelector('.none'), g;
  function run(q) { var w = q.toLowerCase().split(/\s+/).filter(Boolean), n = 0; li.forEach(function (l) { var t = l.textContent.toLowerCase(), ok = w.every(function (k) { return t.indexOf(k) >= 0; }); l.hidden = !ok; if (ok) n++; }); none.textContent = n ? '' : d.empty; }
  e.addEventListener('input', function () { run(e.value); });
  if (liq(x)) { e.classList.add('off'); g = place(x, e, 'GlassInput', { type: 'search', icon: '', placeholder: String(d.placeholder), 'aria-label': String(d.placeholder), value: '', tint: 'var(--cl-accent)', onChange: function (v) { v = v.target.value; g.set({ value: v }); run(v); } }); }
  reserve(x, box, function () { var h = li.map(function (l) { return l.hidden; }), m; li.forEach(function (l) { l.hidden = false; }); m = box.firstChild.offsetHeight; li.forEach(function (l, i) { l.hidden = h[i]; }); return m; });
});

def('detail-sheet', 'Liquid glass', 'Detail sheet', 'Sheet: keep the page to the summary and raise the full detail over it on request.', {
  title: 'Where the savings come from', button: 'See the working', items: [
    { title: 'Fewer leavers to replace', value: '$140,000', body: 'A 10% reduction in warehouse turnover.', detail: ['1,000 floor staff at **28% turnover** is 280 leavers a year', 'A **10% reduction** keeps 28 of them', 'At **$5,000** to replace each worker, that saves $140,000 a year'] },
    { title: 'Fewer external robotics hires', value: '$320,000', body: 'Changing roles filled from within.', detail: ['**400 roles** change over 18 months', 'Moving **15%** from external to internal hires avoids 60 of them', 'At **$8,000** a hire over 18 months, that saves $320,000 a year'] }], note: 'Illustrative planning model.'
}, function (d) {
  d = Object.assign({}, d);
  return head(d) + '<div class="cl-rows">' + arr(d.items).map(function (p) { return '<div class="cl-item" data-a><div><h3 class="cl-h3">' + md(p.title) + '</h3><p>' + md(p.body) + '</p></div><span class="cl-fig">' + esc(p.value) + '</span><button type="button" class="cl-btn" aria-haspopup="dialog">' + esc(d.button) + '<span class="cl-sr">: ' + esc(p.title) + '</span></button></div>'; }).join('') + '</div>' + note(d) + '<div class="cl-sheethost cl-liq" data-theme="light"></div>';
}, function (root, d, x) {
  var P = arr(d.items), host = root.querySelector('.cl-sheethost'), body = document.createElement('div'), from = null, L = liq(x), g, btn = $$(root, '.cl-rows .cl-btn');
  function page(on) { [].forEach.call(root.querySelectorAll('.cl-in>*'), function (n) { if (n !== host) n.inert = on; }); host.classList.toggle('open', on); }
  function close() { page(false); if (g) g.set({ open: false }); if (from) from.focus({ preventScroll: true }); from = null; }
  function open(i, b) {
    var p = P[i]; from = b;
    body.innerHTML = '<div class="cl-sheet"><div class="cl-headrow"><h3 class="cl-h2">' + md(p.title) + '</h3><span class="cl-fig">' + esc(p.value) + '</span></div><ol class="cl-steps">' + arr(p.detail).map(function (t, j) { return '<li class="cl-item"><span class="cl-n">' + (j + 1) + '</span><span>' + md(t) + '</span></li>'; }).join('') + '</ol><button type="button" class="cl-tbtn">Close</button></div>';
    body.querySelector('.cl-tbtn').addEventListener('click', close); page(true);
    if (g) g.set({ open: true, 'aria-label': String(p.title) }); else body.querySelector('.cl-tbtn').focus({ preventScroll: true });
  }
  if (L) {
    var slot = document.createElement('div'); slot.hidden = true; host.after(slot);
    g = C.liquidGlass.mount(slot, 'GlassSheet', { open: false, container: host, content: body, onClose: close, intensity: x.design().glassIntensity }); x.off.push(g.destroy);
    x.redraw.push(function () { g.set({ intensity: x.design().glassIntensity }); });
  } else { host.classList.add('flat'); host.appendChild(body); host.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); }); }
  btn.forEach(function (b, i) {
    if (!L) { b.addEventListener('click', function () { open(i, b); }); return; }
    b.classList.add('off'); var q = place(x, b, 'GlassButton', { children: String(d.button), 'aria-haspopup': 'dialog', 'aria-label': d.button + ': ' + P[i].title, onClick: function () { open(i, q.el.firstElementChild); } }, function (D) { return Object.assign(btnLook(D), { size: 'md', variant: D.buttonVariant === 'filled' ? 'glass' : D.buttonVariant, tint: /^tinted/.test(D.buttonVariant) ? 'var(--cl-buttonColor)' : undefined }); });
  });
});

def('tab-bar-deck', 'Liquid glass', 'Tab bar deck', 'Tab bar: several short chapters in one container, with the bar floating along the bottom.', {
  slides: [{ label: 'Audit', value: '5 of 9', title: 'Sites flagged in a surprise audit', body: 'Licences and safety records are held by hand, so gaps appear only when somebody looks.' },
    { label: 'Turnover', value: '38%', title: 'Annual warehouse turnover', body: 'About 380 people a year join, are enrolled by hand and need to be ready for the floor.' },
    { label: 'Robotics', value: '400', title: 'Roles change over 18 months', body: 'Robotic picking arrives at three sites, and no pathway yet prepares people for it.' }], note: 'The audit figure is a simulated result.'
}, function (d) { var S = arr(d.slides); return pans(S.map(function (s) { return '<p class="cl-fig">' + esc(s.value) + '</p><h3 class="cl-h2">' + md(s.title) + '</h3><p class="cl-lead">' + md(s.body) + '</p>'; })) + note(d) + '<div class="cl-dock">' + tabRow(S.map(function (s) { return s.label; }), 'Chapters') + '</div>'; },
function (root, d, x) { deck(root, x, 'GlassNav'); });

def('glass-tiles', 'Liquid glass', 'Glass tiles', 'Cards: each point sits on its own refracting glass tile above the background.', {
  title: 'Three priorities, one platform', tiles: [{ value: '1,300', title: 'Protect the contract', body: 'Every licence and certification in one live record.' }, { value: '3 \u2192 1', title: 'Join up the businesses', body: 'One onboarding path across three acquisitions.' }, { value: '400', title: 'Staff the robotic sites', body: 'People ready before each site goes live.' }]
}, function (d) { return head(d) + '<div class="cl-gtiles">' + arr(d.tiles).map(function (t) { return '<div class="cl-item" data-glass data-a>' + (t.value ? '<div>' + count(t.value) + '</div>' : '') + '<h3 class="cl-h3">' + md(t.title) + '</h3><p>' + md(t.body) + '</p></div>'; }).join('') + '</div>' + note(d); });

def('decision-prompt', 'Liquid glass', 'Decision prompt', 'Buttons: ask one question, let the customer answer, and respond to the answer.', {
  kicker: 'Where to start', title: 'Which matters most this quarter?', choices: [
    { label: 'Protect the audit', title: 'Start with compliance', body: 'Load all 1,300 staff, then turn on 60-day expiry alerts and audit reporting.' },
    { label: 'Reduce turnover', title: 'Start with onboarding', body: 'Give every new starter one path, with first-90-day milestones their supervisor can see.' },
    { label: 'Prepare for robotics', title: 'Start with skills', body: 'Map the 400 changing roles and open operator pathways ahead of the first go-live.' }]
}, function (d) { return head(d) + '<div class="cl-choose" role="group" aria-label="' + esc(d.title) + '" data-a>' + arr(d.choices).map(function (c) { return '<button type="button" class="cl-btn">' + esc(c.label) + '</button>'; }).join('') + '</div>' + pans(arr(d.choices).map(function (c) { return '<h3 class="cl-h2">' + md(c.title) + '</h3><p class="cl-lead">' + md(c.body) + '</p>'; })); },
function (root, d, x) {
  var b = $$(root, '.cl-choose>.cl-btn'), p = $$(root, '.cl-pan'), at = 0, L = liq(x), g = [];
  function look(i) { return function (D) { var on = i === at; return { variant: on ? 'filled' : 'glass', tint: on ? 'var(--cl-buttonColor)' : undefined, 'aria-pressed': on, size: D.buttonSize, thickness: D.glassThickness }; }; }
  function pick(i) { at = i; panels(p, i); b.forEach(function (e, j) { e.setAttribute('aria-pressed', String(i === j)); if (g[j]) g[j].set(look(j)(x.design())); }); }
  b.forEach(function (e, i) { e.addEventListener('click', function () { pick(i); }); if (L) { e.classList.add('off'); g[i] = place(x, e, 'GlassButton', { children: e.textContent, onClick: function () { pick(i); } }, look(i)); } });
  pick(0);
});

/* ---- Combined: any two containers side by side in one shell */
def('split', 'Combined', 'Split', 'Put any two containers side by side in one shell: text with a chart, a chart with a calculator.', {
  left: { type: 'callout', data: { kicker: 'Return', body: 'Savings cover the year-one cost **3.5 times over**.', source: 'Illustrative planning model' } }, right: { type: 'line-chart' }
}, function (d) { return '<div class="cl-split">' + ['left', 'right'].map(function (k) { return '<div class="cl-pane" data-side="' + k + '">' + inner(d[k]) + '</div>'; }).join('') + '</div>'; },
function (root, d, x) { ['left', 'right'].forEach(function (k) { var t = sub(d[k]); if (t.T.wire) t.T.wire(root.querySelector('[data-side=' + k + ']'), t.data, x); }); });
def('text-and-chart', 'Combined', 'Text and chart', 'Make the argument in words and prove it with bars beside it.', {
  left: { type: 'numbered-steps', data: { title: 'Three sources of value', steps: ['Fewer leavers to replace', 'Fewer external robotics hires', 'Admin hours returned to the P&C team'] } }, right: { type: 'bar-chart', data: { title: 'Where the value comes from', sub: 'Modelled value a year', format: 'money', bars: [{ label: 'Robotics hiring avoided', value: 320000 }, { label: 'Turnover savings', value: 140000 }, { label: 'P&C hours freed (not cash)', value: 50700 }], note: 'Illustrative planning model.' } }
}, T.split.render, T.split.wire);
function sub(s) { s = s || {}; var t = T[s.type] && !/^(split|text-and-chart)$/.test(s.type) ? s.type : 'callout'; return { T: T[t], data: Object.assign({}, T[t].data, s.data) }; }
function inner(s) { var q = sub(s); return '<div class="cl-in" data-type="' + q.T.name + '">' + q.T.render(q.data) + '</div>'; }

/* ---- the four segments. T[type].group is the segment, T[type].set the heading inside it */
[['Text', 'Written', 'hero-statement split-thesis text-columns numbered-steps before-after callout question-prompt'], ['Text', 'Interactive', 'accordion tabs tab-bar-deck answer-finder decision-prompt'],
  ['Charts', 'Traditional', 'pie-chart donut-chart clustered-column-chart bar-chart multi-line-chart stacked-column-chart funnel-chart'], ['Charts', 'Modern', 'waffle-chart slope-dumbbell-chart lollipop-chart bullet-graph sparklines small-multiples waterfall-chart butterfly-chart sankey-chart'], ['Charts', 'More charts', 'column-chart line-chart funding-bar switchable-chart text-and-chart split'],
  ['Numbers', 'Figures', 'stat-row value-flow glass-tiles expanding-cards'], ['Numbers', 'Calculators', 'roi-calculator cost-of-waiting scope-builder detail-sheet'],
  ['Diagrams', 'Maps and plans', 'process-flow hub-map plan-timeline comparison-table'], ['Diagrams', 'Interactive', 'phase-pipeline scenario-toggle record-picker']
].forEach(function (s) { s[2].split(' ').forEach(function (n) { var t = T[n]; delete T[n]; t.group = s[0]; t.set = s[1]; T[n] = t; }); });

/* ------------------------------------------------------------------ mount */
/* GlassCard as the container, with the same small API as mountDyCard */
function glassShell(el, D) {
  var own = el.innerHTML, box = document.createElement('div'), slot = document.createElement('div'), g = null;
  box.className = 'cl-shell'; slot.className = 'dy-slot'; box.appendChild(slot); el.replaceChildren(box); el.classList.add('cl-host');
  function look(d) {
    D = d; for (var k in d) if (/^shell/.test(k) && k !== 'shell') el.style.setProperty('--cl-' + k, d[k] + (PX[k] ? 'px' : ''));
    var o = { intensity: d.shellRefraction, thickness: d.shellBevel };
    if (C.liquidGlass) { if (g) g.set(o); else g = C.liquidGlass.attach(box, o); }
    box.dataset.theme = d.theme;
  }
  look(D);
  return { el: el, look: look, options: function () { return { padding: D.shellPadding, radius: D.shellRadius }; }, set: function () {}, setContent: function (n) { slot.replaceChildren(n); }, replay: function () {}, shine: function () {},
    destroy: function () { if (g) g.destroy(); el.classList.remove('cl-host'); el.removeAttribute('style'); el.innerHTML = own; } };
}
function mountContainer(el, opts) {
  if (!el) throw new Error('csod.mountContainer: no element');
    opts = opts || {};
  var t = T[opts.type]; if (!t) throw new Error('csod.mountContainer: unknown type "' + opts.type + '"');
  var data = Object.assign({}, t.data, opts.data), own = Object.assign({}, opts.design), D = Object.assign({}, BASE, shared.design, own);
  var node = document.createElement('div'); node.className = 'cl';
  var tipEl = document.createElement('div'); tipEl.className = 'cl-tip'; tipEl.setAttribute('role', 'status');
  var x = null, played = false, io = null, raf = 0, settle = 0, glass = [];
  /* the shell hugs its content and keeps text clear of the lit rim; every other value is the approved standard-container-card spec */
  var cardOpts = Object.assign({}, opts.card), card = shell();
  function shell() {
    if (D.shell !== 'standard') return glassShell(el, D);
    if (!C.mountDyCard) throw new Error("csod.mountContainer: shell 'standard' needs standard-container-card.js");
    return C.mountDyCard(el, Object.assign({}, SHELL, shared.card, cardOpts));
  }

  function ctx() {
    var ros = [];
    return { redraw: [], off: [function () { ros.forEach(function (r) { r.disconnect(); }); }], design: function () { return D; }, tip: showTip, untip: hideTip,
      watch: function (n, f) { var w = -1, h = -1, r = new ResizeObserver(function () { if (n.clientWidth === w && n.clientHeight === h) return; w = n.clientWidth; h = n.clientHeight; f(); }); r.observe(n); ros.push(r); } };
  }
  /* refracting glass under each tile when inner is 'glass'. Accordion and expanding items change size, so they stay plain tiles. */
  function surfaces() {
    var want = C.liquidGlass ? $$(node, (D.inner === 'glass' ? '.cl-cols>.cl-item,.cl-flow>.cl-item,.cl-ba>.cl-item,' : '') + '[data-glass]') : [], o = { intensity: D.glassIntensity, thickness: D.glassThickness };
    glass = glass.filter(function (g) { if (want.indexOf(g.el) >= 0) { g.set(o); return true; } g.destroy(); return false; });
    want.forEach(function (e) { if (!glass.some(function (g) { return g.el === e; })) glass.push(C.liquidGlass.attach(e, o)); });
  }
  function kill() { if (x) x.off.forEach(function (f) { f(); }); glass.forEach(function (g) { g.destroy(); }); glass = []; hideTip(); cancelAnimationFrame(raf); }
  function build() {
    kill(); x = ctx();
    node.innerHTML = '<div class="cl-in" data-type="' + t.name + '">' + t.render(data) + '</div>';
    $$(node, '[data-a]').forEach(function (a, i) { a.style.setProperty('--i', i); });
    $$(node, '.cl-plot').forEach(function (p) {
      var h = p.previousElementSibling, b = p.querySelector('.cl-tbtn'); if (!h) return; p.tbtn = b;
      if (h.classList.contains('cl-head')) { var w = document.createElement('div'); w.className = 'cl-headrow'; h.before(w); w.append(h); h = w; }
      if (h.classList.contains('cl-headrow')) h.append(b);
    });
    if (t.wire) t.wire(node, data, x);
    $$(node, '.cl-plot').forEach(function (p) {
      var b = p.tbtn || p.querySelector('.cl-tbtn'), v = p.querySelector('.cl-tview'), c = p.querySelector('.cl-chart');
      b.addEventListener('click', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', String(on)); b.lastChild.textContent = on ? 'View chart' : 'View table'; p.classList.toggle('tv', on); v.inert = !on; c.inert = on; more(); });
      /* long tables scroll inside the chart's own space: the card never changes size, and a fade shows there is more */
      function more() { var o = v.scrollHeight - v.clientHeight;
        $$(v, 'table').forEach(function (q) { if (!q.tHead || !q.offsetHeight) return; var e = q.tHead.rows[0].cells[0].getBoundingClientRect().bottom; $$(q, 'tbody tr').forEach(function (r) { var n = e - r.getBoundingClientRect().top; [].forEach.call(r.cells, function (l) { l.style.clipPath = n > .5 ? 'inset(' + n + 'px 0 0)' : ''; }); }); });
        v.classList.toggle('more', o - v.scrollTop > 2); if (o > 2) { v.tabIndex = 0; v.setAttribute('role', 'region'); v.setAttribute('aria-label', 'Data table'); } else { v.removeAttribute('tabindex'); v.removeAttribute('role'); v.removeAttribute('aria-label'); } }
      v.addEventListener('scroll', more, { passive: true }); x.watch(v, more);
    });
  }
  function vars() {
    D = Object.assign({}, BASE, shared.design, own);
    for (var k in BASE) {
      if (ATTR[k]) node.setAttribute('data-' + k.toLowerCase(), String(D[k]));
      else if (!/^shell/.test(k)) node.style.setProperty('--cl-' + k, D[k] + (PX[k] ? 'px' : UNIT[k] || ''));
    }
    node.style.setProperty('--cl-font', FONTS[D.font] || FONTS.system); if (card.look) card.look(D);
    $$(node, '.cl-liq,.cl-item.ag-glass,.cl-tbtn.ag-glass').forEach(function (n) { n.dataset.theme = D.theme; });
    var c = card.options(); node.style.setProperty('--cl-pad', c.padding + 'px'); node.style.setProperty('--cl-shell', c.radius + 'px');
    if (C.liquidGlass) C.liquidGlass.quality(D.glassQuality);
    if (x) { x.redraw.forEach(function (f) { f(); }); surfaces(); $$(node, '.cl-item.ag-glass,.cl-tbtn.ag-glass').forEach(function (n) { n.dataset.theme = D.theme; }); }
  }
  function counts() {
    if (!D.countUp || reduce) return;
    var list = $$(node, '[data-count]').map(function (n) { var s = n.dataset.v || (n.dataset.v = n.textContent), m = /^(\D*)([\d,]+)(\D*)$/.exec(s); return m && { n: n, s: s, a: m[1], v: +m[2].replace(/,/g, ''), z: m[3] }; }).filter(Boolean), t0 = performance.now();
    cancelAnimationFrame(raf);
    (function step(now) {
      var p = Math.min(1, Math.max(0, now - t0) / (D.countTime * 1000 || 1)), e = 1 - Math.pow(1 - p, 3);
      list.forEach(function (c) { c.n.textContent = p < 1 ? c.a + Math.round(c.v * e).toLocaleString('en-AU') + c.z : c.s; });
      if (p < 1) raf = requestAnimationFrame(step);
    })(t0);
  }
  function play() { played = true; clearTimeout(settle); settle = setTimeout(function () { node.classList.add('done'); }, (D.revealTime * 2.4 + .8) * 1000 + D.stagger * $$(node, '[data-a]').length); node.classList.remove('play', 'done'); void node.offsetWidth; node.classList.add('play'); counts(); }
  function showTip(px, py, title, rows) {
    tipEl.replaceChildren(); [1, 2, 3, 4].forEach(function (i) { tipEl.style.setProperty('--s' + i, D['series' + i]); }); var h = document.createElement('em'); h.textContent = title; tipEl.appendChild(h);
    rows.forEach(function (r) { var q = document.createElement('div'), k = document.createElement('i'), b = document.createElement('b'), s = document.createElement('span'); if (r[2]) k.style.background = r[2]; else k.style.display = 'none'; b.textContent = r[0]; s.textContent = r[1] || ''; q.append(k, b, s); tipEl.appendChild(q); });
    if (!tipEl.isConnected) document.body.appendChild(tipEl);
    var w = tipEl.offsetWidth, hh = tipEl.offsetHeight;
    tipEl.style.left = Math.max(8, Math.min(innerWidth - w - 8, px + 14 + w > innerWidth ? px - w - 14 : px + 14)) + 'px'; tipEl.style.top = Math.max(8, Math.min(innerHeight - hh - 8, py)) + 'px'; tipEl.classList.add('on');
  }
  function hideTip() { tipEl.classList.remove('on'); }
  function rowsOf(m) { return m.dataset.rows ? JSON.parse(m.dataset.rows).map(function (r) { return [r[0], r[1], r[2] < 0 ? '' : sv(r[2])]; }) : [[m.dataset.tip, '']]; }
  /* hovering one part, series or row quietens the others in the same chart */
  function dim(e) { var box = e.target.closest && e.target.closest('[data-dim]'), hot = e.type === 'pointerover' || e.type === 'focusin' ? e.target.closest && e.target.closest('[data-k]') : null; $$(node, '[data-dim] [data-k]').forEach(function (n) { n.classList.toggle('dim', !!(hot && box && box.contains(n) && n.dataset.k !== hot.dataset.k)); }); }
  ['pointerover', 'pointerleave', 'focusin', 'focusout'].forEach(function (t) { node.addEventListener(t, dim); });
  function mark(e) { return e.target.closest && e.target.closest('[data-tip]'); }
  node.addEventListener('pointermove', function (e) { var m = mark(e); if (m) showTip(e.clientX, e.clientY + 14, m.dataset.tipl, rowsOf(m)); else if (!e.target.closest('.cl-line')) hideTip(); });
  node.addEventListener('pointerleave', hideTip);
  node.addEventListener('focusin', function (e) { var m = mark(e); if (m && m.matches(':focus-visible')) { var r = m.getBoundingClientRect(); showTip(r.right, r.top, m.dataset.tipl, rowsOf(m)); } });
  node.addEventListener('focusout', hideTip);

  build(); vars(); card.setContent(node);
  io = new IntersectionObserver(function (es) { if (!played && es.some(function (e) { return e.isIntersecting; })) play(); }, { threshold: .15 });
  io.observe(el);

  return {
    el: el, type: t.name, get card() { return card; },
    options: function () { return { type: t.name, data: data, design: Object.assign({}, D), card: card.options() }; },
    set: function (n) {
      n = n || {};
      var was = D.controls, shellWas = D.shell;
      if (n.design) Object.assign(own, n.design);
      if (n.card) { Object.assign(cardOpts, n.card); card.set(n.card); }
      if (n.data) data = Object.assign({}, data, n.data);
      D = Object.assign({}, BASE, shared.design, own);
      var again = n.data || D.controls !== was;
      if (D.shell !== shellWas) { card.destroy(); card = shell(); card.setContent(node); }
      if (again) build();
      vars();
      if (again && played) node.classList.add('play');
    },
    replay: function () { card.replay(); play(); },
    shine: function () { card.shine(); },
    destroy: function () { io.disconnect(); clearTimeout(settle); kill(); tipEl.remove(); card.destroy(); }
  };
}
C.mountContainer = mountContainer;
C.containerTypes = T;
C.containerLooks = LOOKS;
C.containerDefaults = function (n) { if (n) { Object.assign(shared.design, n.design); Object.assign(shared.card, n.card); } return { design: Object.assign({}, BASE, shared.design), card: Object.assign(C.mountDyCard ? C.mountDyCard.defaults() : {}, SHELL, shared.card) }; };
})();
