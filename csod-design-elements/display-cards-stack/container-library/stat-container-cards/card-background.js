/* card-background: puts one of the dynamic-background elements behind the stat cards. The cards themselves do not change.

     const bg = csod.cardBackground(el, 'csod-galaxy');   // el: a fixed or absolute box behind the cards
     bg.set('csod-logo-ninja');  bg.set('approved');  bg.destroy();
     csod.cardBackground.names                            // every name set() takes

   'approved' shows whatever background el has in the page's own CSS. The others load their files from
   ../../../dynamic-background/ on first use; pass a third argument to load them from somewhere else. */
(function () {
'use strict';
var C = window.csod = window.csod || {}, here = document.currentScript.src, loads = {};
var B = {
  'csod-logo-ninja': ['csod-logo-ninja/csod-logo-ninja', 'mountLogoNinja'],
  'csod-step-&-repeat': ['csod-step-&-repeat/csod-step-and-repeat', 'mountStepRepeat'],
  'csod-galaxy': ['csod-galaxy/csod-galaxy', 'mountGalaxy']
};
function add(tag, props) {
  return new Promise(function (ok, no) { var e = Object.assign(document.createElement(tag), props); e.onload = ok; e.onerror = function () { e.remove(); no(new Error('Could not load ' + (props.src || props.href))); }; document.head.append(e); });
}
function load(name, base) {
  if (C[B[name][1]]) return Promise.resolve();
  var u = new URL(B[name][0], base).href;
  return loads[u] || (loads[u] = Promise.all([add('link', { rel: 'stylesheet', href: u + '.css' }), add('script', { src: u + '.js' })]).catch(function (e) { delete loads[u]; throw e; }));
}
C.cardBackground = function (el, name, base) {
  var now = null, turn = 0; base = new URL(base || '../../../dynamic-background/', here).href;
  function clear() { if (now) { now.api.destroy(); now.host.remove(); now = null; } }
  function set(n) {
    if (n !== 'approved' && !B[n]) return Promise.reject(new Error('Unknown background ' + n + '. Use one of ' + C.cardBackground.names.join(', ')));
    var t = ++turn;
    if (n === 'approved') { clear(); return Promise.resolve(); }
    /* the current background stays up until the next one is ready; a later call wins */
    return load(n, base).then(function () {
      if (t !== turn) return;
      clear(); var h = document.createElement('div'); h.style.cssText = 'position:absolute;inset:0'; el.append(h); now = { host: h, api: C[B[n][1]](h) };
    });
  }
  var ready = set(name || 'approved');
  return { set: set, ready: ready, destroy: function () { turn++; clear(); } };
};
C.cardBackground.names = ['approved'].concat(Object.keys(B));
})();
