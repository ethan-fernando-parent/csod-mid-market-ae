/* csod-liquid-glass: the one liquid glass specification for every Cornerstone surface that is not a card.
   The glass itself is the display-cards-stack engine (liquid-controls.js). This file holds the approved card settings and hands them to
   the navigation bars, the logo pill, the Roadmap button and any panel, so they are made of the same material as the cards.

     Load liquid-controls.css, liquid-controls.js, csod-liquid-glass.css and csod-liquid-glass.js before the navigation files.
     const s = csod.glass.attach(layer, { look: 'light' });   // layer: an empty, absolutely placed element that fills its parent
     s.set({ look: 'dark' }); s.destroy();
     csod.glass.attach(layer, { lens: true });                // the clear lens that follows the pointer
     csod.glass.panels();                                     // glass behind every element with class cg-panel
     csod.glass.tune({ blur: 12 });                           // changes every surface at once: previews only
     csod.glass.spec, csod.glass.type                         // the values, to read */
(function (g) {
'use strict';
var C = g.csod = g.csod || {}, engine = null, live = [];
function find() { if (!engine && C.liquidGlass && C.liquidGlass.attach) engine = C.liquidGlass; return engine; }
find();
/* the same values as the light, dark and clean looks of the cards (stat-container-cards.js) */
var SPEC = {
  light: { fill: '255 255 255', opacity: .4, blur: 10, saturate: 1.15, brightness: 1.04, refraction: 16, bevel: 1.3, shadow: .14, ink: '#111318', muted: '#374151', accent: '#fb3904' },
  dark: { fill: '30 30 33', opacity: .42, blur: 12, saturate: 1.4, brightness: .82, refraction: 16, bevel: 1.3, shadow: .05, ink: '#ffffff', muted: '#d3d9e6', accent: '#ffb08f' },
  clean: { fill: '255 255 255', opacity: .94, blur: 24, saturate: 1.3, brightness: 1.02, refraction: 3, bevel: 1, shadow: .05, ink: '#111318', muted: '#6b7280', accent: '#fb3904' }   // solid white, for a plain page
};
/* the lens is the same glass with almost no fill or blur and a gentle bend, so the label under it stays readable */
var LENS = { opacity: .14, blur: .5, saturate: 1.15, brightness: 1.04, refraction: 3, bevel: .5, shadow: .1 };
/* the label step of the cards' type scale */
var TYPE = { size: 14, weight: 500, tracking: -.1 }, tuned = {}, tunedLens = {};
function values(o) { var s = SPEC[o.look] || SPEC.light; return Object.assign({}, s, o.lens ? LENS : tuned, o.lens ? tunedLens : null, o.glass); }
function attach(el, opts) {
  if (!find()) throw new Error('csod-liquid-glass.js needs liquid-controls.js first');
  var o = Object.assign({ look: 'light' }, opts), h = null, me;
  el.classList.add('cg');
  function draw() {
    var v = values(o), s = el.style, k = { intensity: v.refraction, thickness: v.bevel };
    s.setProperty('--cg-fill', v.fill); ['opacity', 'saturate', 'brightness', 'shadow'].forEach(function (n) { s.setProperty('--cg-' + n, v[n]); }); s.setProperty('--cg-blur', v.blur + 'px');
    if (h) h.set(k); else h = engine.attach(el, k); el.dataset.theme = o.look === 'dark' ? 'dark' : 'light';
  }
  draw();
  me = { el: el, draw: draw, set: function (n) { Object.assign(o, n); draw(); }, destroy: function () { live.splice(live.indexOf(me), 1); h.destroy(); el.classList.remove('cg'); } };
  live.push(me); return me;
}
/* puts a glass layer behind the content of each .cg-panel under root; data-look picks another look. Safe to call again */
function panels(root) {
  return [].map.call((root || document).querySelectorAll('.cg-panel:not(:has(>.cg))'), function (p) {
    var l = document.createElement('span'); l.setAttribute('aria-hidden', 'true'); p.prepend(l); return attach(l, { look: p.dataset.look || 'light' });
  });
}
C.glass = { panels: panels, spec: SPEC, lens: LENS, type: TYPE, attach: attach, values: values,
  tune: function (surface, lens) { tuned = surface || {}; tunedLens = lens || {}; live.forEach(function (s) { s.draw(); }); } };
})(window);
