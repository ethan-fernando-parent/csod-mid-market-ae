/* stat-container-cards: 22 chart cards, each with a schema that tells an agent when to pick it and what data it needs.
   Load container-library, then schemas.js, this file, and the <card>/<card>.js files you use.

     csod.statCards.mount(el, 'waterfall-chart-card', data, { look: 'light' });   // or 'dark'. It throws if the data breaks the card's schema
     csod.statCards.check('waterfall-chart-card', data);        // [] when valid, otherwise a list of plain-English problems
     csod.statCards.schemas                                     // name -> schema, including use_when and avoid_when */
(function () {
'use strict';
var C = window.csod = window.csod || {};
/* one set of cards: csod.statCards here, csod.textCards in ../text-container-cards. looks holds what a set changes in the shared glass */
C.cardSet = function (id, looks) {
var S = C[id] = C[id] || {}, cards = {};
S.schemas = S.schemas || {};
/* each <card>/<card>.js calls this: type is the container-library chart, map turns schema fields into its data, check adds rules JSON Schema cannot state */
S.define = function (name, card) { cards[name] = card; };

function kind(v) { return v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v; }
function walk(s, v, at, out) {
  var k = kind(v);
  if (s.oneOf) {
    /* report against the shape the author was aiming for: the one whose fixed value matches, then the one with fewest problems */
    var tries = s.oneOf.map(function (o) { var e = []; walk(o, v, at, e); return { e: e, aim: k === 'object' && Object.keys(o.properties || {}).every(function (p) { return !('const' in o.properties[p]) || o.properties[p].const === v[p]; }) }; });
    if (!tries.some(function (t) { return !t.e.length; })) { var aim = tries.filter(function (t) { return t.aim; }); if (aim.length) out.push.apply(out, aim[0].e); else out.push(at + '.chart_type must be one of ' + s.oneOf.map(function (o) { return o.properties.chart_type.const; }).join(', ')); }
  }
  if ('const' in s && v !== s.const) return out.push(at + ' must be ' + JSON.stringify(s.const));
  if (s.type && s.type !== k) return out.push(at + ' must be ' + (/^[aeiou]/.test(s.type) ? 'an ' : 'a ') + s.type);
  if (k === 'number' && !isFinite(v)) return out.push(at + ' must be a finite number');
  if ('maximum' in s && k === 'number' && v > s.maximum) out.push(at + ' must be at most ' + s.maximum);
  if (s.enum && s.enum.indexOf(v) < 0) out.push(at + ' must be one of ' + s.enum.join(', '));
  if (k === 'number' && 'minimum' in s && v < s.minimum) out.push(at + ' must be at least ' + s.minimum);
  if (k === 'number' && 'exclusiveMinimum' in s && v <= s.exclusiveMinimum) out.push(at + ' must be more than ' + s.exclusiveMinimum);
  if (k === 'string' && s.minLength && !v.trim()) out.push(at + ' must not be empty');
  if (k === 'string' && s.maxLength && v.length > s.maxLength) out.push(at + ' is ' + v.length + ' characters; the limit is ' + s.maxLength);
  if (k === 'array') {
    if (v.length < (s.minItems || 0)) out.push(at + ' has ' + v.length + ' items; it needs at least ' + s.minItems);
    if (s.maxItems && v.length > s.maxItems) out.push(at + ' has ' + v.length + ' items; the limit is ' + s.maxItems);
    if (s.items) v.forEach(function (q, i) { walk(s.items, q, at + '[' + i + ']', out); });
  }
  if (k === 'object') {
    (s.required || []).forEach(function (r) { if (!(r in v)) out.push((at ? at + '.' : '') + r + ' is missing'); });
    Object.keys(v).forEach(function (p) { var q = (s.properties || {})[p]; if (q) walk(q, v[p], (at ? at + '.' : '') + p, out); else if (s.additionalProperties === false) out.push((at ? at + '.' : '') + p + ' is not a field of this card'); });
  }
}
S.check = function (name, data) {
  var s = S.schemas[name], c = cards[name], out = [];
  if (!s || !c) throw new Error('csod.' + id + ': "' + name + '" is not loaded');
  walk(s, data, '', out);
  if (!out.length && c.check) c.check(data, function (m) { out.push(m); });
  return out.map(function (m) { return m.replace(/^ /, 'data '); });
};
/* The glass. 'light' (the default) and 'dark' let the page show through, so put a photo, gradient or pattern behind them: on a flat page glass has nothing to bend.
   Pick one with mount(el, name, data, { look: 'dark' }); anything in opts.design wins over it. */
S.looks = {
  light: { theme: 'light', shellOpacity: .4, shellBlur: 10, shellSaturate: 1.15, shellBrightness: 1.04, shellRefraction: 16, shellBevel: 1.3, shellShadow: .14, shellRadius: 28,
    innerOpacity: .42, innerTint: 0, innerShadow: .05, tileBlur: 4, muted: '#374151', gridOpacity: .26, lineOpacity: .2, railOpacity: .12, tableButtonFill: .32, controlOpacity: .34, outlineOpacity: .2 },
  dark: Object.assign({}, (C.containerLooks || {}).glass, { shellBlur: 12, shellRefraction: 16, shellBevel: 1.3, shellRadius: 28 }),
  clean: {}   // solid white, for a plain page
};
Object.keys(looks || {}).forEach(function (k) { Object.assign(S.looks[k], looks[k]); });
S.design = function (o) { return Object.assign({}, S.looks[(o || {}).look] || S.looks.light, (o || {}).design); };
/* fields every card shares */
S.base = function (d) { return { title: d.title || '', sub: d.subtitle || '', note: d.note || '', format: d.unit || 'number' }; };
/* a card or a text panel inside another card (text-and-chart-card, split-card) */
S.part = function (name, data) { return name === 'text' ? { type: 'text', data: { kicker: data.kicker, title: data.title, statement: data.statement, body: data.body, steps: data.points, source: data.source } } : { type: cards[name].type, data: Object.assign(S.base(data), cards[name].map(data)) }; };
S.checkPart = function (name, data, at, bad) {
  if (name === 'text') { if (!data.title && !data.statement && !data.body && !data.points) bad(at + ' needs a title, statement, body or points'); return; }
  if (!cards[name] || !S.schemas[name]) return bad(name + ' is not loaded; add ' + name + '/' + name + '.js to the page');
  S.check(name, data).forEach(function (m) { bad(at + ': ' + m); });
};
S.mount = function (el, name, data, opts) {
  var bad = S.check(name, data); if (bad.length) throw new Error(name + ': ' + bad.join('; '));
  var c = cards[name], m = C.mountContainer(el, Object.assign({}, opts, { design: S.design(opts), type: c.type, data: Object.assign(S.base(data), c.map(data)) }));
  return { el: el, name: name, container: m, replay: m.replay, destroy: m.destroy,
    setLook: function (l) { m.set({ design: Object.assign({}, C.containerDefaults().design, S.design(Object.assign({}, opts, { look: l }))) }); },
    set: function (d) { var e = S.check(name, d); if (e.length) throw new Error(name + ': ' + e.join('; ')); m.set({ data: Object.assign(S.base(d), c.map(d)) }); } };
};
return S;
};
C.cardSet('statCards');
})();
