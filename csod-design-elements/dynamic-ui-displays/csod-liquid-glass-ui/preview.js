/* preview page only: every slider drives the navigation and the cards together */
(function () {
'use strict';
var $ = function (s) { return document.querySelector(s); }, C = csod, G = C.glass;
var NAV_UI = { nav: C.mountNavBar, logo: C.mountProductPill, road: C.mountRoadmap };
var P = '../../display-cards-stack/container-library/backend-infa-code/vendor/liquid-glass/wallpapers/';
var ask = new URLSearchParams(location.search), look = ask.get('look') || 'light', back = ask.get('bg') || 'csod-galaxy';
/* key, label, min, max, step, unit. glass and lens come from the shared file; the rest are options of each piece */
var GROUPS = [
  ['glass', 'Liquid Glass', 'Moves the cards and the navigation together.', [['opacity', 'Fill Strength', 0, 1, .01], ['blur', 'Blur', 0, 40, .5, 'px'], ['refraction', 'Refraction', 0, 40, .5], ['bevel', 'Edge Thickness', .5, 3, .05], ['saturate', 'Colour Strength', .5, 2.5, .01], ['brightness', 'Brightness', .6, 1.4, .01], ['shadow', 'Shadow', 0, .5, .01]]],
  ['lens', 'Hover Lens', 'The clear glass that follows the pointer.', [['opacity', 'Fill Strength', 0, 1, .01], ['blur', 'Blur', 0, 10, .1, 'px'], ['refraction', 'Refraction', 0, 40, .5], ['bevel', 'Edge Thickness', .5, 3, .05], ['shadow', 'Shadow', 0, .5, .01]]],
  ['type', 'Navigation Type', 'Inter, at the label size of the cards.', [['size', 'Size', 11, 20, .5, 'px'], ['weight', 'Weight', 400, 700, 10], ['tracking', 'Letter Spacing', -.5, .5, .01, 'px']]],
  ['nav', 'Navigation Bars', '', [['padding', 'Edge Padding', 2, 16, 1, 'px'], ['itemPadX', 'Option Width', 6, 28, 1, 'px'], ['itemPadY', 'Option Height', 4, 18, .5, 'px'], ['gap', 'Option Gap', 0, 12, 1, 'px'], ['dividerOpacity', 'Divider Strength', 0, .6, .01]]],
  ['motion', 'Hover Motion', '', [['stiffness', 'Speed', 20, 300, 5], ['damping', 'Settle', 5, 40, 1], ['elasticity', 'Stretch', 0, 1.5, .05], ['magnet', 'Pull to Pointer', 0, 1, .05], ['shine', 'Shine', 0, 1, .05]]],
  ['logo', 'Logo Pill', '', [['logoHeight', 'Logo Height', 16, 40, 1, 'px'], ['padX', 'Side Padding', 8, 40, 1, 'px'], ['padY', 'Top Padding', 4, 24, .5, 'px'], ['panelRadius', 'Menu Corners', 12, 48, 1, 'px']]],
  ['road', 'Roadmap Button', '', [['height', 'Height', 32, 64, 1, 'px'], ['padX', 'Side Padding', 8, 32, 1, 'px'], ['iconSize', 'Icon Size', 14, 30, 1, 'px'], ['gap', 'Icon Gap', 2, 20, 1, 'px']]]
];
var T0 = Object.assign({}, G.type), mods = {}, M = null, cards = [];
function base(g, k) {
  return g === 'glass' ? G.spec[look][k] : g === 'lens' ? G.lens[k] : g === 'type' ? T0[k] : g === 'logo' ? NAV_UI.logo.defaults[k] : g === 'road' ? NAV_UI.road.defaults[k] : NAV_UI.nav.defaults[k];
}
function val(g, k) { return mods[g] && k in mods[g] ? mods[g][k] : base(g, k); }
/* the tree keeps its own tighter padding until its slider is moved */
function opts(kind) { return kind === 'nav' ? Object.assign({ look: look }, mods.nav, mods.motion) : Object.assign({ look: look }, mods[kind]); }
function mountAll() {
  if (M) Object.keys(M).forEach(function (k) { M[k].destroy(); });
  var F = NAV_UI, n = opts('nav');
  function host(id) { var h = $('#' + id); h.innerHTML = ''; var e = document.createElement(/pill|rect|tree/.test(id) ? 'nav' : 'div'); h.append(e); return e; }
  var kids = { 'current-state': ['Snapshot', 'Systems', 'Stakeholders'] };
  var items = F.nav.items.map(function (i) { return { id: i.id, label: i.label, children: (kids[i.id] || []).map(function (s) { return { id: i.id + '/' + s.toLowerCase(), label: s }; }) }; });
  M = { road: F.road(host('road'), Object.assign({ position: 'relative' }, opts('road'))), logo: F.logo(host('logo'), opts('logo')), pill: F.nav(host('pill'), Object.assign({ layout: 'pill' }, n)),
    rect: F.nav(host('rect'), Object.assign({ layout: 'rounded-rectangle' }, n)), tree: F.nav(host('tree'), Object.assign({ layout: 'directory-tree', items: items }, n)) };
}
var SHELL = { opacity: 'shellOpacity', blur: 'shellBlur', refraction: 'shellRefraction', bevel: 'shellBevel', saturate: 'shellSaturate', brightness: 'shellBrightness', shadow: 'shellShadow' };
function shell() { var d = {}, m = mods.glass || {}; for (var k in m) d[SHELL[k]] = m[k]; return d; }
function mountCards() {
  cards.forEach(function (c) { c.destroy(); });
  cards = [[C.textCards, 'callout-card', '#text'], [C.statCards, 'funnel-card', '#chart']].map(function (c) { $(c[2]).innerHTML = ''; return c[0].mount($(c[2]), c[1], c[0].schemas[c[1]].examples[0], { look: look, design: shell() }); });
}
var late = 0;
function apply(g) {
  if (g === 'glass' || g === 'lens') { G.tune(mods.glass, mods.lens); if (g === 'glass') { clearTimeout(late); late = setTimeout(mountCards, 180); } return; }
  Object.assign(G.type, T0, mods.type);
  if (g === 'type') Object.keys(M).forEach(function (k) { M[k].set({}); });
  else if (g === 'logo' || g === 'road') M[g].set(opts(g));
  else ['pill', 'rect', 'tree'].forEach(function (k) { M[k].set(opts('nav')); });
}
function fmt(r, v) { return +(+v).toFixed(2) + (r[5] || ''); }
function paint() {
  var open = [].map.call(document.querySelectorAll('#groups details'), function (d) { return d.open; });
  $('#groups').innerHTML = GROUPS.map(function (g, i) {
    return '<details' + ((open.length ? open[i] : i < 3) ? ' open' : '') + '><summary>' + g[1] + '</summary>' + (g[2] ? '<p class="hint">' + g[2] + '</p>' : '') + g[3].map(function (r) {
      var v = val(g[0], r[0]); return '<label class="row' + (v !== base(g[0], r[0]) ? ' changed' : '') + '"><span>' + r[1] + '</span><output>' + fmt(r, v) + '</output><input type="range" data-g="' + g[0] + '" data-k="' + r[0] + '" min="' + r[2] + '" max="' + r[3] + '" step="' + r[4] + '" value="' + v + '"></label>';
    }).join('') + '</details>';
  }).join('');
}
$('#groups').addEventListener('input', function (e) {
  var i = e.target, g = i.dataset.g, k = i.dataset.k, v = +i.value, r = GROUPS.find(function (x) { return x[0] === g; })[3].find(function (x) { return x[0] === k; });
  mods[g] = mods[g] || {}; if (Math.abs(v - base(g, k)) < 1e-9) v = base(g, k); mods[g][k] = v;
  i.previousElementSibling.textContent = fmt(r, v); i.parentNode.classList.toggle('changed', v !== base(g, k)); apply(g);
});
$('#look').value = look; $('#look').onchange = function () { look = this.value; if (mods.glass) { delete mods.glass; G.tune(null, mods.lens); } paint(); mountAll(); mountCards(); };
var names = C.cardBackground.names.slice(1).concat(['indigo', 'amber', 'mint', 'rose', 'plain white', 'stripes']), bg = C.cardBackground($('#bg'));
$('#back').innerHTML = names.map(function (n) { return '<option value="' + n + '">' + n.replace(/^csod-/, '').replace(/-/g, ' ').replace(/(^| )\w/g, function (c) { return c.toUpperCase(); }) + '</option>'; }).join('');
function setBack(n) {
  back = n; $('#back').value = n; var own = C.cardBackground.names.indexOf(n) < 0;
  $('#bg').style.background = !own ? '' : n === 'plain white' ? '#fff' : n === 'stripes' ? 'repeating-linear-gradient(90deg,#141414 0 6px,#fff 6px 22px)' : 'url(' + P + n + '.svg) center/cover';
  bg.set(own ? 'approved' : n);
}
$('#back').onchange = function () { setBack(this.value); };
$('#reset').onclick = function () { mods = {}; Object.assign(G.type, T0); G.tune(); paint(); mountAll(); mountCards(); };
$('#copy').onclick = function () {
  var out = {}; Object.keys(mods).forEach(function (g) { var d = {}; Object.keys(mods[g]).forEach(function (k) { if (mods[g][k] !== base(g, k)) d[k] = mods[g][k]; }); if (Object.keys(d).length) out[g] = d; });
  var t = 'csod-liquid-glass-ui, look: ' + look + '\n' + (Object.keys(out).length ? JSON.stringify(out, null, 2) : 'No changes: approved as shown'), b = this;
  function say(m) { b.textContent = m; setTimeout(function () { b.textContent = 'Copy Code'; }, 1500); }
  window.copied = t; navigator.clipboard.writeText(t).then(function () { say('Copied'); }, function () { prompt('Copy this code', t); });
};
function full(on) { document.body.classList.toggle('full', on); }
$('#hide').onclick = function () { full(true); $('#show').focus(); }; $('#show').onclick = function () { full(false); };
addEventListener('keydown', function (e) { if ((e.key === 'h' || e.key === 'H') && !e.metaKey && !e.ctrlKey && !/SELECT/.test(e.target.tagName)) full(!document.body.classList.contains('full')); });
if (ask.has('full')) full(true);
window.preview = { get M() { return M; }, get cards() { return cards; } };
/* after the style sheets, so nothing is measured without them */
addEventListener('load', function () { paint(); mountAll(); mountCards(); setBack(back); });
})();
