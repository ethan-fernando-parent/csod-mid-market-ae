/* csod-product-ui: the Cornerstone logo pill from the v8 panel document (header, middle top), rebuilt in
   liquid glass. Clicking it opens a menu of Cornerstone products.

   Logo orientation  The full Cornerstone logo (exact paths from branded-assets/logo) sits middle top in a
                     liquid-glass pill. Hover: a shine sweeps across, a soft glow blooms, the glass sheen
                     brightens and the pill swells slightly. The logo keeps its colours (no orange inversion).
   Logo physics      Click: the panel opens out of the pill's outline (an eased reveal, so the glass never
                     resizes or flickers) to show Learn+, Elevate+ and Intelligence+, with the logo staying
                     exactly where it was, middle top. The page behind blurs and dims so only the logo and
                     options stand out, and the panel glows. Click the logo again, press Escape or click
                     outside to close.
   Hover physics     Overlay lag: the hover overlay trails the pointer between options on a spring and
                     stretches slightly as it travels; a clear glass lens rides on top with a shine sweep on
                     each new option. The overlay is the csod intelligence background: an orange-amber
                     gradient with magenta and amber streaks, twinkling sparkles, a pulsing glow and a bright
                     amber outline that circles the option and twinkles.
   Dynamic background  Inside the panel: 'aurora' (warm drifting light), 'intelligence', a csod
                     dynamic-background ('galaxy', 'step-repeat', 'logo-ninja', when its script is on the
                     page) or 'none'.

   Usage:
     <link rel="stylesheet" href="csod-product-ui.css">
     <div id="product"></div>
     <script src="csod-product-ui.js"></script>
     <script>
       const pill = csod.mountProductPill(document.getElementById('product'));
       pill.el.addEventListener('csod:productselect', e => console.log(e.detail.id));
     </script>

   Returns { el, open(), close(), toggle(), isOpen(), set(opts), destroy() }. Options and defaults are in DEF.
   prefers-reduced-motion: no reveal, sweeps, drift or orbit; the menu simply appears.

   Why the glass never flickers: the pill and the panel each have their own glass, built once at their final
   size. Opening only animates a clip-path mask (and the panel's shadow), never the glass's size, and the
   hover overlay only translates, so no refraction map is rebuilt during motion.
*/
(function (g) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var MARK_D = 'M145.6,84.4c-5.4,35.1-35.7,62.1-72.4,62.1C32.8,146.4,0,113.7,0,73.2S32.8,0,73.2,0c36.6,0,67,26.9,72.4,62.1c-7.5,6-16.9,9.5-27.2,9.5c-24,0-43.6-19.1-43.6-42.9c0-0.4,0-2.3-1.6-2.3s-1.6,2-1.6,2.3c0,23-18.9,42.9-42.9,42.9c-0.3,0-2.2-0.1-2.2,1.6c0,1.7,2,1.6,2.2,1.6c23.1,0,42.9,19.1,42.9,42.9c0,0.4,0.2,2.3,1.6,2.3s1.6-1.7,1.6-2.3c0-23.5,19.4-42.9,43.6-42.9C128.5,74.8,138.1,78.4,145.6,84.4z';
  var WORD_D = ['M227.9,94.4c-11.9,0-20.6-9-20.6-20.7c0-11.9,8.6-20.9,20.5-20.9c7.5,0,13.7,3.7,16.5,9.2l13.3-7.5c-5.1-10.2-16.4-16.8-29.8-16.8c-20.5,0-36,15.5-36,36c0,20.5,15.7,35.8,36.1,35.8c14.4,0,26.5-7.5,31.8-18.9l-14-6.4C242.5,90.6,235.9,94.4,227.9,94.4', 'M299.7,94.4c-11.4,0-20.2-9-20.2-20.7c0-11.9,8.8-20.9,20.2-20.9c11.4,0,20.3,9,20.3,20.9C320,85.4,311.1,94.4,299.7,94.4M299.7,37.7c-20.2,0-35.7,15.5-35.7,36c0,20.5,15.5,35.8,35.7,35.8c20.2,0,35.8-15.4,35.8-35.8C335.5,53.2,319.9,37.7,299.7,37.7', 'M346.5,52.8v55.3h15.7V55.4c0-0.8,0.6-1.4,1.4-1.4H386v-15h-25.8C352.7,39.1,346.5,45.2,346.5,52.8', 'M433.2,37.7c-9.2,0-16.5,4.5-20.9,12.3V39.1h-15.7v69h15.7V70.7c0-10.9,6.8-17.9,17.1-17.9c10,0,16.7,7.1,16.7,17.9v37.4h15.8V68.7C461.8,49.6,450.8,37.7,433.2,37.7', 'M488.9,65.4c2.4-8.6,9.2-13.4,18.5-13.4c9.5,0,16.2,5.6,17.5,13.4H488.9z M508.2,37.7c-19.9,0-35.6,15.5-35.6,35.6c0,20.6,15.9,36.3,35.8,36.3c14.3,0,25.8-5.6,30.9-15l-12.6-8c-3.2,5.4-10.3,8.8-18.1,8.8c-10.7,0-18.1-6.2-20.2-16.5h52.2c0.4-2,0.6-6.4,0.6-8.2C541.4,52.1,526.9,37.7,508.2,37.7', 'M552.4,52.8v55.3h15.7V55.4c0-0.8,0.6-1.4,1.4-1.4h22.5v-15h-25.8C558.5,39.1,552.4,45.2,552.4,52.8', 'M612.4,58.2c0-4.5,3.8-7.3,9.6-7.3s15.7,2.5,21.2,7.3l6.2-12.1c-6.2-5.6-16.2-8.3-25.8-8.3c-15.8,0-26.8,8.9-26.8,21.7c0,25.5,38.4,16.7,38.4,29.4c0,4.4-4.5,7.6-11.4,7.6c-7.8,0-17.9-3.5-23.3-8.6l-6.2,11.9c6.8,6.1,18.8,10,29.9,10c15.8,0,27-9,27-21.5C651,62.7,612.4,69.9,612.4,58.2', 'M685.1,91.2v-9.6V54.1h18.1v-15h-18.1V20.6h-15.7v18.5h-13.3v15h13.3v38.5v2c0,7.6,6.1,13.7,13.7,13.7h2H706V92.6h-19.6C685.7,92.6,685.1,91.9,685.1,91.2', 'M747.1,94.4c-11.4,0-20.2-9-20.2-20.7c0-11.9,8.8-20.9,20.2-20.9c11.4,0,20.3,9,20.3,20.9C767.4,85.4,758.5,94.4,747.1,94.4M747.1,37.7c-20.2,0-35.7,15.5-35.7,36c0,20.5,15.5,35.8,35.7,35.8c20.2,0,35.8-15.4,35.8-35.8C782.9,53.2,767.3,37.7,747.1,37.7', 'M830.5,37.7c-9.2,0-16.5,4.5-20.9,12.3V39.1h-15.7v69h15.7V70.7c0-10.9,6.8-17.9,17.1-17.9c10,0,16.7,7.1,16.7,17.9v37.4h15.8V68.7C859.1,49.6,848.1,37.7,830.5,37.7', 'M886.2,65.4c2.4-8.6,9.2-13.4,18.5-13.4c9.5,0,16.2,5.6,17.5,13.4H886.2z M938.7,70.6c0-18.5-14.5-32.9-33.2-32.9c-19.9,0-35.6,15.5-35.6,35.6c0,20.6,15.9,36.3,35.8,36.3c14.3,0,25.8-5.6,30.9-15l-12.6-8c-3.2,5.4-10.3,8.8-18.1,8.8c-10.7,0-18.1-6.2-20.2-16.5h52.2C938.6,76.8,938.7,72.4,938.7,70.6'];
  var ITEMS = [
    { id: 'learn', label: 'Learn+' },
    { id: 'elevate', label: 'Elevate+' },
    { id: 'intelligence', label: 'Intelligence+' }
  ];
  var DEF = {
    items: null, label: 'Cornerstone products', wordmark: true,
    /* liquid glass (approved 22 Dec 2026) */
    tint: '#ffffff', opacity: .25, refraction: 1.5, blur: 9, reflection: .7, saturate: 1.9, dispersion: .2,
    bevel: 0, lightAngle: -75, shadow: .9, render: 'auto',
    /* logo orientation: hover */
    logoHeight: 26, padX: 22, padY: 12, hoverScale: 1.05, hoverGlow: .19, glowColor: '#fff7f5', glowSize: 20,
    hoverSheen: .8, shine: .9, shineWidth: .4, shineAngle: 18, shineDuration: 1,
    /* logo physics: open */
    openTime: .55, openGlow: .35, rise: .5, tileWidth: 175, tileHeight: 47, tileGap: 15, panelPad: 21, menuGap: 1,
    panelRadius: 30, tileRadius: 20, tileOpacity: .15, fontSize: 12.5, fontWeight: 600, ink: '#141414', accent: '#FA4616',
    veilBlur: 14, veilDim: .28, veilColor: '#141414', closeOnSelect: true,
    /* hover physics: overlay lag */
    lensStiffness: 75, lensDamping: 15, magnet: .25, elasticity: .35, labelLag: 0, labelLagTime: .5,
    lensTint: .16, lensBlur: .5, lensShine: .85,
    /* hover physics: csod intelligence background */
    intelFill: .92, intelGlow: .75, intelGlowSize: 20, intelSpeed: 6, intelRing: 1, intelRingSpeed: 2.4,
    intelRingWidth: 1.6, intelTwinkle: .9, intelText: '#ffffff',
    /* dynamic background inside the panel */
    background: 'aurora', bgOpacity: .3, bgSpeed: 2, bgBlur: 15,
    zIndex: 60, onSelect: null, onToggle: null
  };
  var STRUCT = { items: 1, wordmark: 1, label: 1, background: 1 };
  var EXT = { galaxy: 'mountGalaxy', 'step-repeat': 'mountStepRepeat', 'logo-ninja': 'mountLogoNinja' };

  var STAR = '<svg viewBox="0 0 24 24" focusable="false"><path d="M12 0C12.8 7.2 16.8 11.2 24 12C16.8 12.8 12.8 16.8 12 24C11.2 16.8 7.2 12.8 0 12C7.2 11.2 11.2 7.2 12 0Z"/></svg>';
  function sparks(list) {
    return list.map(function (p) {
      return '<i class="' + (p[6] ? 'cp-spark' : 'cp-dot') + '" style="--x:' + p[0] + ';--y:' + p[1] + ';--c:' + p[2] + ';--s:' + p[3] + ';--d:' + p[4] + 's;--tw:' + p[5] + 's">' + (p[6] ? STAR : '') + '</i>';
    }).join('');
  }
  /* csod intelligence palette: purple, magenta, pale pink and amber on orange */
  var FILL_SPARKS = [['18%', '30%', '#7B6BFF', .8, -.2, 2.1, 1], ['76%', '64%', '#C2187A', .7, -1.1, 1.8, 1], ['44%', '76%', '#F6C6E6', 1, -.6, 1.6, 0],
    ['88%', '26%', '#FFB01F', 1, -1.4, 2.3, 0], ['58%', '22%', '#FFE1F2', .9, -.9, 1.9, 0], ['8%', '70%', '#FFD27A', 1, -1.7, 2.2, 0]];
  var RING_SPARKS = [['14%', '0%', '#FFD27A', .9, 0, 1.7, 1], ['84%', '0%', '#ffffff', .8, -.7, 1.5, 1], ['100%', '58%', '#FF9ECF', .85, -1.2, 2, 1],
    ['36%', '100%', '#8B7BFF', .85, -.4, 1.9, 1], ['0%', '42%', '#FFB01F', .75, -1.5, 1.6, 1]];
  var BG_SPARKS = [['12%', '22%', '#7B6BFF', 1.2, -.3, 2.4, 1], ['84%', '30%', '#FFE1F2', 1, -1.2, 2, 1], ['66%', '80%', '#C2187A', 1.1, -.8, 2.2, 1],
    ['30%', '64%', '#F6C6E6', 1, -1.6, 1.8, 0], ['48%', '14%', '#FFB01F', 1, -.5, 2.6, 0], ['92%', '70%', '#8B7BFF', 1, -2, 2.1, 0], ['6%', '84%', '#FFD27A', 1, -1, 1.9, 0]];

  /* ------------------------------------------------------------ glass engine (port of liquid-glass-ui v2) */

  function sdRR(x, y, w, h, r) {
    var px = Math.abs(x - w / 2) - (w / 2 - r), py = Math.abs(y - h / 2) - (h / 2 - r);
    var ox = Math.max(px, 0), oy = Math.max(py, 0);
    return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(px, py), 0) - r;
  }
  function autoBevel(w, h) { var s = Math.sqrt(Math.max(1, w * h)); return Math.max(0, Math.min(Math.min(w, h) / 2, 1.6 * Math.pow(s, .55))); }
  function refractedShift(u, refr) {
    if (u <= 0 || !refr) return 0;
    var n = 1 + .5 * Math.abs(refr), v = Math.min(u, .995), v4 = v * v * v * v, base = Math.max(1e-9, 1 - v4);
    var h = Math.pow(base, .25), slope = v * v * v * Math.pow(base, -.75);
    var th = Math.atan(slope), tt = Math.asin(Math.sin(th) / n);
    return h * Math.tan(th - tt);
  }
  function smooth(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  var cache = new Map();
  function bevelMap(w, h, r, refr, refl, bw, light, maxMap) {
    w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    var key = [w, h, Math.round(r * 4), Math.round(refr * 100), Math.round(refl * 100), Math.round((bw || 0) * 10), Math.round(light), maxMap].join();
    var hit = cache.get(key);
    if (hit) { cache.delete(key); cache.set(key, hit); return hit; }
    r = Math.min(r, w / 2, h / 2);
    var res = Math.min(1, maxMap / Math.max(w, h)), gw = Math.max(1, Math.ceil(w * res)), gh = Math.max(1, Math.ceil(h * res));
    var bevel = Math.min(Math.min(w, h) / 2, bw > 0 ? bw : autoBevel(w, h));
    var a = light * Math.PI / 180, Lx = Math.sin(a), Ly = -Math.cos(a), sign = refr >= 0 ? -1 : 1;
    refl = Math.max(0, Math.min(1, refl));
    var n = gw * gh, dx = new Float32Array(n), dy = new Float32Array(n), sp = new Float32Array(n), maxS = 0, e = .25;
    for (var j = 0; j < gh; j++) for (var i = 0; i < gw; i++) {
      var x = (i + .5) / res, y = (j + .5) / res, t = -sdRR(x, y, w, h, r);
      if (t <= 0 || bevel <= 0) continue;
      var u = 1 - t / bevel;
      if (u <= 0) continue;
      var nx = sdRR(x + e, y, w, h, r) - sdRR(x - e, y, w, h, r), ny = sdRR(x, y + e, w, h, r) - sdRR(x, y - e, w, h, r);
      var len = Math.sqrt(nx * nx + ny * ny) || 1; nx /= len; ny /= len;
      var k = j * gw + i, s = bevel * refractedShift(u, refr);
      dx[k] = sign * s * nx; dy[k] = sign * s * ny;
      if (s > maxS) maxS = s;
      if (refl > 0) {
        var ndl = nx * Lx + ny * Ly, rim = smooth(.35, 1, u) * u * u * u;
        var lit = Math.pow(Math.max(0, ndl), 2) + .35 * Math.pow(Math.max(0, -ndl), 2);
        sp[k] = Math.min(1, refl * rim * lit * 1.6);
      }
    }
    var scale = 2 * maxS, c = document.createElement('canvas'); c.width = gw; c.height = gh;
    var cx = c.getContext('2d'), img = cx.createImageData(gw, gh), px = img.data;
    for (var q = 0; q < n; q++) {
      var o4 = q * 4;
      px[o4] = scale ? Math.round(255 * (.5 + dx[q] / scale)) : 128;
      px[o4 + 1] = scale ? Math.round(255 * (.5 + dy[q] / scale)) : 128;
      px[o4 + 2] = Math.round(255 * sp[q]); px[o4 + 3] = 255;
    }
    cx.putImageData(img, 0, 0);
    var map = { url: c.toDataURL('image/png'), scale: scale, w: w, h: h };
    cache.set(key, map);
    if (cache.size > 48) cache.delete(cache.keys().next().value);
    return map;
  }
  function filterMarkup(id, map, blur, sat, disp) {
    var src = blur > 0 ? 'b' : 'SourceGraphic', d = Math.max(0, Math.min(1, disp)), dm = function (sc, res) {
      return '<feDisplacementMap in="' + src + '" in2="m" scale="' + sc.toFixed(2) + '" xChannelSelector="R" yChannelSelector="G" result="' + res + '"/>';
    };
    return '<filter id="' + id + '" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
      (blur > 0 ? '<feGaussianBlur in="SourceGraphic" stdDeviation="' + blur + '" edgeMode="duplicate" result="b"/>' : '') +
      '<feImage href="' + map.url + '" x="0" y="0" width="' + map.w + '" height="' + map.h + '" preserveAspectRatio="none" result="m"/>' +
      (d > 0
        ? dm(map.scale * (1 + .5 * d), 'dr') + dm(map.scale, 'dg') + dm(map.scale * (1 - .5 * d), 'db') +
          '<feColorMatrix in="dr" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="cr"/>' +
          '<feColorMatrix in="dg" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="cg"/>' +
          '<feColorMatrix in="db" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="cb"/>' +
          '<feComposite in="cr" in2="cg" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="rg"/>' +
          '<feComposite in="rg" in2="cb" operator="arithmetic" k1="0" k2="1" k3="1" k4="0" result="d"/>'
        : dm(map.scale, 'd')) +
      '<feColorMatrix in="d" type="saturate" values="' + sat + '" result="s"/>' +
      '<feColorMatrix in="m" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 1 0 0" result="sp"/>' +
      '<feComposite in="sp" in2="s" operator="over"/></filter>';
  }
  var svgOK;
  function supportsSvg() {
    if (svgOK !== undefined) return svgOK;
    var b = navigator.userAgentData && navigator.userAgentData.brands;
    var chromium = b ? b.some(function (x) { return /Chromium/i.test(x.brand); }) : /Chrome\/\d+/.test(navigator.userAgent);
    return (svgOK = !!(chromium && g.CSS && CSS.supports('backdrop-filter', 'url(#a)')));
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function mixc(c, a) { return 'color-mix(in srgb, ' + c + ' ' + Math.round(Math.max(0, Math.min(1, a)) * 100) + '%, transparent)'; }
  function clamp01(x) { return Math.max(0, Math.min(1, x)); }

  function logoSVG(word) {
    return word
      ? '<svg viewBox="0 0 938.7 146.4" aria-hidden="true" focusable="false"><g class="cp-word">' + WORD_D.map(function (d) { return '<path d="' + d + '"/>'; }).join('') + '</g><path class="cp-mark" d="' + MARK_D + '"/></svg>'
      : '<svg viewBox="0 0 145.6 146.4" aria-hidden="true" focusable="false"><path class="cp-mark" d="' + MARK_D + '"/></svg>';
  }
  function labelHTML(s) {
    var m = /^(.*?)(\+)$/.exec(s);
    return m ? esc(m[1]) + '<span class="cp-plus">+</span>' : esc(s);
  }
  function rimSVG(uid, part) {
    return '<svg class="cp-layer cp-rim" aria-hidden="true" focusable="false"><defs><linearGradient id="' + uid + '-' + part + '" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff"/><stop offset=".75" stop-color="#fff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>' +
      '<rect fill="none" stroke="url(#' + uid + '-' + part + ')" stroke-width="1.25"/></svg>';
  }

  /* ------------------------------------------------------------ component */

  var uidN = 0;
  function mountProductPill(el, opts) {
    var uid = 'cp' + (++uidN), fN = 0, o = {}, k;
    for (k in DEF) o[k] = DEF[k];
    for (k in opts || {}) if (opts[k] !== undefined) o[k] = opts[k];
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mode = 'css', defs, pill, panel, pGlass, nGlass, pShadow, nShadow, logo, menu, under, over, lens, lensShine, shine, bgHost, veil;
    var tiles = [], slots = {}, D = {}, isOpen = false, ext = null, extTimer = 0, lastKey = 0;
    var L = { x: { p: 0, v: 0 }, y: { p: 0, v: 0 }, init: false }, hoverTile = null, ptr = null, raf = 0, last = 0, alive = true;

    function build() {
      if (ext && ext.destroy) ext.destroy();
      ext = null;
      var list = o.items || ITEMS, bg = o.background;
      el.classList.add('cp');
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      el.innerHTML =
        '<svg class="cp-defs" aria-hidden="true" focusable="false"><defs></defs></svg>' +
        /* the panel: its own glass at its final size, revealed by a clip-path */
        '<span class="cp-nshadow" aria-hidden="true"></span>' +
        '<div class="cp-panel">' +
          '<span class="cp-layer cp-glass" aria-hidden="true"></span>' +
          '<span class="cp-layer cp-bg" aria-hidden="true">' +
            (bg === 'aurora' ? '<span class="cp-aurora"><i></i><i></i><i></i><i></i></span>' : '') +
            (bg === 'intelligence' ? '<span class="cp-intel-fill cp-bgfill"><span class="cp-intel-streak"></span><span class="cp-intel-sparks">' + sparks(BG_SPARKS) + '</span></span>' : '') +
            (EXT[bg] ? '<span class="cp-bg-host"></span>' : '') +
          '</span>' +
          '<span class="cp-layer cp-sheen" aria-hidden="true"></span>' + rimSVG(uid, 'nrim') +
          '<div class="cp-menu" id="' + uid + '-menu" role="menu" aria-label="' + esc(o.label) + '">' +
            '<span class="cp-under" aria-hidden="true"><span class="cp-intel-fill"><span class="cp-intel-streak"></span><span class="cp-intel-sparks">' + sparks(FILL_SPARKS) + '</span></span></span>' +
            list.map(function (it) {
              return '<button type="button" role="menuitem" tabindex="-1" class="cp-opt" data-id="' + esc(it.id) + '"><span class="cp-opt-label">' + labelHTML(it.label) + '</span></button>';
            }).join('') +
            '<span class="cp-over" aria-hidden="true"><svg class="cp-ring" focusable="false"><rect class="r-base" pathLength="100"/><rect class="r-trail" pathLength="100"/>' +
            '<rect class="r-head" pathLength="100"/><rect class="r-core" pathLength="100"/></svg><span class="cp-ring-sparks">' + sparks(RING_SPARKS) + '</span>' +
            '<span class="cp-lens"><span class="cp-lens-shine"></span></span></span>' +
          '</div>' +
        '</div>' +
        /* the pill: its own glass at its own size */
        '<div class="cp-pill" aria-hidden="true">' +
          '<span class="cp-layer cp-shadow"></span><span class="cp-layer cp-glow"></span><span class="cp-layer cp-glass"></span>' +
          '<span class="cp-clip"><span class="cp-layer cp-sheen"></span><span class="cp-shine"></span></span>' + rimSVG(uid, 'prim') +
        '</div>' +
        '<button type="button" class="cp-logo" aria-expanded="false" aria-haspopup="menu" aria-controls="' + uid + '-menu" aria-label="Cornerstone: show products">' + logoSVG(o.wordmark) + '</button>';
      defs = el.querySelector('.cp-defs defs');
      pill = el.querySelector('.cp-pill'); panel = el.querySelector('.cp-panel');
      pGlass = pill.querySelector('.cp-glass'); nGlass = panel.querySelector('.cp-glass');
      pShadow = pill.querySelector('.cp-shadow'); nShadow = el.querySelector('.cp-nshadow');
      shine = pill.querySelector('.cp-shine'); logo = el.querySelector('.cp-logo'); menu = el.querySelector('.cp-menu');
      under = el.querySelector('.cp-under'); over = el.querySelector('.cp-over'); lens = el.querySelector('.cp-lens');
      lensShine = el.querySelector('.cp-lens-shine'); bgHost = el.querySelector('.cp-bg-host');
      tiles = [].slice.call(el.querySelectorAll('.cp-opt'));
      slots = {}; L.init = false; hoverTile = null;
      if (!veil) {
        veil = document.createElement('div'); veil.className = 'cp-veil'; veil.setAttribute('aria-hidden', 'true');
        document.body.appendChild(veil); veil.addEventListener('click', function () { close(); });
      }
      el.classList.toggle('is-open', isOpen);
      bind();
      if (isOpen) mountExt();
    }
    function style() {
      var s = el.style, set = function (n, v) { s.setProperty(n, v); };
      set('--cp-ink', o.ink); set('--cp-accent', o.accent); set('--cp-fs', o.fontSize + 'px'); set('--cp-fw', String(o.fontWeight));
      set('--cp-lh', o.logoHeight + 'px'); set('--cp-gap', o.tileGap + 'px'); set('--cp-tr', o.tileRadius + 'px');
      set('--cp-tile-bg', mixc('#ffffff', o.tileOpacity));
      set('--cp-tint-a', mixc(o.tint, o.opacity * 1.48)); set('--cp-tint-b', mixc(o.tint, o.opacity * .52));
      set('--cp-g1', mixc(o.glowColor, o.hoverGlow)); set('--cp-g2', mixc(o.glowColor, o.hoverGlow * .45)); set('--cp-gs', o.glowSize + 'px');
      set('--cp-og1', mixc(o.glowColor, o.openGlow)); set('--cp-og2', mixc(o.glowColor, o.openGlow * .45));
      set('--cp-sheen-o', String(.35 * o.reflection)); set('--cp-sheen-h', String(o.hoverSheen)); set('--cp-hs', String(o.hoverScale));
      set('--cp-shine-o', String(o.shine)); set('--cp-shine-w', (o.shineWidth * 100) + '%'); set('--cp-shine-a', o.shineAngle + 'deg'); set('--cp-shine-d', o.shineDuration + 's');
      set('--cp-ot', o.openTime + 's'); set('--cp-rise', (o.rise * 16) + 'px');
      set('--cp-lens-tint', mixc(o.tint, o.lensTint)); set('--cp-lens-b', o.lensBlur + 'px'); set('--cp-lens-shine-o', String(o.lensShine)); set('--cp-lag-t', o.labelLagTime + 's');
      set('--cp-intel-fill', String(o.intelFill)); set('--cp-intel-g1', mixc('#FA4616', o.intelGlow)); set('--cp-intel-g2', mixc('#FFA41F', o.intelGlow * .55));
      set('--cp-intel-gs', o.intelGlowSize + 'px'); set('--cp-intel-t', o.intelSpeed + 's'); set('--cp-ring-o', String(o.intelRing));
      set('--cp-ring-t', o.intelRingSpeed + 's'); set('--cp-ring-w', o.intelRingWidth + 'px'); set('--cp-twinkle', String(o.intelTwinkle)); set('--cp-intel-ink', o.intelText);
      set('--cp-bg-o', String(o.bgOpacity)); set('--cp-bg-t', String(1 / Math.max(.05, o.bgSpeed))); set('--cp-bg-blur', o.bgBlur + 'px');
      el.style.zIndex = String(o.zIndex);
      veil.style.zIndex = String(o.zIndex - 1);
      veil.style.setProperty('--cp-veil-c', mixc(o.veilColor, o.veilDim)); veil.style.setProperty('--cp-veil-b', o.veilBlur + 'px');
      mode = o.render === 'svg' || o.render === 'css' ? o.render : (supportsSvg() ? 'svg' : 'css');
      el.setAttribute('data-mode', mode);
    }
    function measure() {
      var lw = o.logoHeight * (o.wordmark ? 938.7 : 145.6) / 146.4, n = Math.max(1, tiles.length);
      var w0 = Math.round(lw + 2 * o.padX), h0 = Math.round(o.logoHeight + 2 * o.padY);
      var mw = n * o.tileWidth + (n - 1) * o.tileGap;
      var w1 = Math.max(w0, mw + 2 * o.panelPad), h1 = h0 + o.menuGap + o.tileHeight + o.panelPad, r1 = Math.min(o.panelRadius, h1 / 2, w1 / 2);
      D = { w0: w0, h0: h0, w1: w1, h1: h1, r0: h0 / 2, r1: r1 };
      el.style.width = w0 + 'px'; el.style.height = h0 + 'px';
      [pill, logo].forEach(function (n2) { n2.style.width = w0 + 'px'; n2.style.height = h0 + 'px'; });
      panel.style.width = w1 + 'px'; panel.style.height = h1 + 'px';
      var sx = ((w1 - w0) / 2).toFixed(2), sy = (h1 - h0).toFixed(2);
      /* closed: the clip is exactly the pill's outline at the top centre; open: the whole panel */
      el.style.setProperty('--cp-clip0', 'inset(0px ' + sx + 'px ' + sy + 'px ' + sx + 'px round ' + D.r0 + 'px)');
      el.style.setProperty('--cp-clip1', 'inset(0px 0px 0px 0px round ' + r1 + 'px)');
      el.style.setProperty('--cp-w0', w0 + 'px'); el.style.setProperty('--cp-h0', h0 + 'px'); el.style.setProperty('--cp-r0', D.r0 + 'px');
      el.style.setProperty('--cp-w1', w1 + 'px'); el.style.setProperty('--cp-h1', h1 + 'px'); el.style.setProperty('--cp-r1', r1 + 'px');
      menu.style.top = (h0 + o.menuGap) + 'px'; menu.style.width = mw + 'px'; menu.style.height = o.tileHeight + 'px';
      [under, over].forEach(function (n2) { n2.style.width = o.tileWidth + 'px'; n2.style.height = o.tileHeight + 'px'; });
      pill.style.setProperty('--cp-sheen-r', Math.max(100, (w0 + h0) / 2) + 'px');
      panel.style.setProperty('--cp-sheen-r', Math.max(160, Math.min(420, (w1 + h1) / 2.5)) + 'px');
    }
    function swap(slot, map, blur, tgt) {
      var id = uid + '-' + slot + '-' + (++fN), tmp = document.createElementNS(NS, 'svg');
      tmp.innerHTML = filterMarkup(id, map, blur, o.saturate, o.dispersion);
      defs.appendChild(tmp.firstChild);
      tgt.style.backdropFilter = 'url(#' + id + ')'; tgt.style.webkitBackdropFilter = '';
      var old = slots[slot]; slots[slot] = defs.lastChild;
      if (old) old.remove();
    }
    function glassFor(slot, host, glassEl, W, H, r) {
      var rimSvg = host.querySelector(':scope > .cp-rim'), rect = rimSvg.querySelector('rect'), grad = rimSvg.querySelector('linearGradient');
      var a = o.lightAngle * Math.PI / 180, sa = Math.sin(a), ca = Math.cos(a);
      rimSvg.setAttribute('width', W); rimSvg.setAttribute('height', H);
      rect.setAttribute('x', .625); rect.setAttribute('y', .625);
      rect.setAttribute('width', Math.max(0, W - 1.25)); rect.setAttribute('height', Math.max(0, H - 1.25)); rect.setAttribute('rx', Math.max(0, r - .625));
      grad.setAttribute('x1', W / 2 - sa * W / 2); grad.setAttribute('y1', H / 2 + ca * H / 2);
      grad.setAttribute('x2', W / 2 + sa * W / 2); grad.setAttribute('y2', H / 2 - ca * H / 2);
      var st = grad.querySelectorAll('stop'), ops = [.55 * o.reflection, .04, .08, Math.min(1, 1.15 * o.reflection + .1)];
      for (var i = 0; i < 4; i++) st[i].setAttribute('stop-opacity', ops[i]);
      if (mode === 'svg' && (o.refraction || o.reflection)) swap(slot, bevelMap(W, H, r, o.refraction, o.reflection, o.bevel, o.lightAngle, 480), o.blur, glassEl);
      else {
        if (slots[slot]) { slots[slot].remove(); slots[slot] = null; }
        var cssB = 'blur(' + (o.blur + 8) + 'px) saturate(' + Math.round(o.saturate * 100) + '%)';
        glassEl.style.backdropFilter = cssB; glassEl.style.webkitBackdropFilter = cssB;
      }
    }
    function shadowCSS(W, H) {
      var s = Math.sqrt(W * H), sb = 2 + .9 * Math.pow(s, .62), sy = 1 + .32 * Math.pow(s, .62);
      var so = Math.min(.6, Math.min(.28, .1 + s / 3000) * o.shadow), ks = Math.max(.4, o.shadow);
      return o.shadow > 0 ? '0 ' + (sy * ks).toFixed(1) + 'px ' + (sb * ks).toFixed(1) + 'px rgba(26,32,44,' + so.toFixed(3) + ')' : '0 0 0 transparent';
    }
    /* each glass is built once, at its final size */
    function remap() {
      glassFor('pill', pill, pGlass, D.w0, D.h0, D.r0);
      glassFor('panel', panel, nGlass, D.w1, D.h1, D.r1);
      pShadow.style.boxShadow = shadowCSS(D.w0, D.h0);
      el.style.setProperty('--cp-nsh', shadowCSS(D.w1, D.h1));
    }

    /* ------------------------------------------------------------ overlay lag */
    function tileCentre(b) { return { x: b.offsetLeft + b.offsetWidth / 2, y: b.offsetTop + b.offsetHeight / 2 }; }
    function paintLens() {
      var v = Math.sqrt(L.x.v * L.x.v + L.y.v * L.y.v), st = 1 + Math.max(0, o.elasticity) * .5 * Math.min(1, v / 1400), sx = st, sy = 1 / st;
      if (Math.abs(L.y.v) > Math.abs(L.x.v)) { sx = 1 / st; sy = st; }
      var t = 'translate(' + (L.x.p - o.tileWidth / 2).toFixed(2) + 'px,' + (L.y.p - o.tileHeight / 2).toFixed(2) + 'px) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
      under.style.transform = t; over.style.transform = t;
    }
    function tick(now) {
      raf = 0;
      if (!alive || !hoverTile) { last = 0; return; }
      var dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60, moving = false;
      last = now;
      var t = tileCentre(hoverTile);
      if (ptr && o.magnet) { t.x += (ptr.x - t.x) * o.magnet; t.y += (ptr.y - t.y) * o.magnet * .4; }
      ['x', 'y'].forEach(function (q) {
        var a = L[q];
        if (!L.init || reduce) { a.p = t[q]; a.v = 0; return; }
        var left = dt;
        while (left > 1e-9) { var hh = Math.min(1 / 240, left), acc = -o.lensStiffness * (a.p - t[q]) - o.lensDamping * a.v; a.v += acc * hh; a.p += a.v * hh; left -= hh; }
        if (Math.abs(a.p - t[q]) < .05 && Math.abs(a.v) < .5) { a.p = t[q]; a.v = 0; } else moving = true;
      });
      L.init = true; paintLens();
      if (moving) raf = requestAnimationFrame(tick); else last = 0;
    }
    function kick() { if (!raf && alive) raf = requestAnimationFrame(tick); }
    function setHover(b) {
      if (b === hoverTile) return;
      if (hoverTile) { hoverTile.classList.remove('is-hover'); hoverTile.style.removeProperty('--cp-lx'); hoverTile.style.removeProperty('--cp-ly'); }
      var was = !!hoverTile;
      hoverTile = b;
      if (b) {
        b.classList.add('is-hover');
        if (!was) L.init = false;
        el.classList.add('is-hovering');
        if (o.lensShine > 0 && !reduce) { lensShine.classList.remove('go'); void lensShine.offsetWidth; lensShine.classList.add('go'); }
        kick();
      } else el.classList.remove('is-hovering');
    }

    /* ------------------------------------------------------------ open and close */
    function mountExt() {
      clearTimeout(extTimer);
      var fn = EXT[o.background];
      if (!fn || ext || !bgHost) return;
      if (g.csod && typeof g.csod[fn] === 'function') { try { ext = g.csod[fn](bgHost, o.background === 'galaxy' ? { logo: false } : undefined); } catch (err) { ext = null; } }
    }
    function focusTile(i) {
      tiles.forEach(function (b, j) { b.tabIndex = j === i ? 0 : -1; });
      tiles[i].focus({ preventScroll: true });
    }
    function open(kb) {
      if (isOpen) return;
      isOpen = true;
      el.classList.add('is-open'); veil.classList.add('on');
      logo.setAttribute('aria-expanded', 'true'); logo.setAttribute('aria-label', 'Cornerstone: hide products');
      mountExt();
      if (kb && tiles[0]) setTimeout(function () { if (isOpen) focusTile(0); }, Math.min(300, o.openTime * 500));
      if (typeof o.onToggle === 'function') o.onToggle(true);
      el.dispatchEvent(new CustomEvent('csod:producttoggle', { bubbles: true, detail: { open: true } }));
    }
    function close() {
      if (!isOpen) return;
      var had = el.contains(document.activeElement) && document.activeElement !== logo;
      isOpen = false;
      el.classList.remove('is-open'); veil.classList.remove('on'); setHover(null);
      logo.setAttribute('aria-expanded', 'false'); logo.setAttribute('aria-label', 'Cornerstone: show products');
      tiles.forEach(function (b) { b.tabIndex = -1; });
      if (had) logo.focus({ preventScroll: true });
      clearTimeout(extTimer);
      extTimer = setTimeout(function () { if (!isOpen && ext && ext.destroy) { ext.destroy(); ext = null; if (bgHost) bgHost.innerHTML = ''; } }, o.openTime * 1000 + 200);
      if (typeof o.onToggle === 'function') o.onToggle(false);
      el.dispatchEvent(new CustomEvent('csod:producttoggle', { bubbles: true, detail: { open: false } }));
    }

    /* ------------------------------------------------------------ events */
    function onLogoEnter() {
      el.classList.add('is-hover-logo');
      if (!isOpen && o.shine > 0 && !reduce) { shine.classList.remove('go'); void shine.offsetWidth; shine.classList.add('go'); }
    }
    function onLogoLeave() { el.classList.remove('is-hover-logo'); }
    function sheenAt(node, e) {
      var r = node.getBoundingClientRect();
      node.style.setProperty('--cp-mx', (e.clientX - r.left).toFixed(1) + 'px'); node.style.setProperty('--cp-my', (e.clientY - r.top).toFixed(1) + 'px');
    }
    function onMove(e) {
      sheenAt(isOpen ? panel : pill, e);
      if (!isOpen) return;
      var b = e.target.closest && e.target.closest('.cp-opt');
      if (!b || !el.contains(b)) return;
      var mr = menu.getBoundingClientRect();
      ptr = { x: e.clientX - mr.left, y: e.clientY - mr.top };
      setHover(b);
      if (o.labelLag && !reduce) {
        var tr = b.getBoundingClientRect();
        b.style.setProperty('--cp-lx', (((e.clientX - (tr.left + tr.width / 2)) / (tr.width / 2)) * o.labelLag).toFixed(2) + 'px');
        b.style.setProperty('--cp-ly', (((e.clientY - (tr.top + tr.height / 2)) / (tr.height / 2)) * o.labelLag * .5).toFixed(2) + 'px');
      }
      kick();
    }
    function onMenuLeave() { ptr = null; setHover(null); }
    function onClick(e) {
      if (e.target.closest('.cp-logo')) { if (isOpen) close(); else open(e.detail === 0 || lastKey > performance.now() - 400); return; }
      var b = e.target.closest('.cp-opt');
      if (b && isOpen) {
        var id = b.getAttribute('data-id');
        if (typeof o.onSelect === 'function') o.onSelect(id);
        el.dispatchEvent(new CustomEvent('csod:productselect', { bubbles: true, detail: { id: id } }));
        if (o.closeOnSelect) close();
      }
    }
    function onKey(e) {
      lastKey = performance.now();
      if (e.target === logo && !isOpen && e.key === 'ArrowDown') { e.preventDefault(); open(true); return; }
      var i = tiles.indexOf(document.activeElement);
      if (i < 0) return;
      var n = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tiles.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + tiles.length) % tiles.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tiles.length - 1;
      if (n !== null) { e.preventDefault(); focusTile(n); }
    }
    function onDocKey(e) { if (e.key === 'Escape' && isOpen) { e.preventDefault(); close(); logo.focus({ preventScroll: true }); } }
    function onFocus(e) { var b = e.target.closest && e.target.closest('.cp-opt'); if (b && b.matches(':focus-visible')) { ptr = null; setHover(b); } }
    function bind() {
      logo.addEventListener('pointerenter', onLogoEnter); logo.addEventListener('pointerleave', onLogoLeave);
      logo.addEventListener('focus', function () { if (logo.matches(':focus-visible')) onLogoEnter(); });
      logo.addEventListener('blur', onLogoLeave);
      menu.addEventListener('pointerleave', onMenuLeave);
    }

    build(); style(); measure(); remap();
    el.addEventListener('pointermove', onMove);
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', onKey);
    el.addEventListener('focusin', onFocus);
    document.addEventListener('keydown', onDocKey);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (alive && hoverTile) kick(); });

    return {
      el: el,
      open: function () { open(false); },
      close: close,
      toggle: function () { if (isOpen) close(); else open(false); },
      isOpen: function () { return isOpen; },
      set: function (n) {
        var structural = false;
        for (var q in n) if (n[q] !== undefined) {
          if (STRUCT[q] && JSON.stringify(o[q]) !== JSON.stringify(n[q])) structural = true;
          o[q] = n[q];
        }
        if (structural) build();
        style(); measure(); remap();
        if (hoverTile) { L.init = false; kick(); }
      },
      destroy: function () {
        alive = false; cancelAnimationFrame(raf); clearTimeout(extTimer);
        if (ext && ext.destroy) ext.destroy();
        el.removeEventListener('pointermove', onMove); el.removeEventListener('click', onClick);
        el.removeEventListener('keydown', onKey); el.removeEventListener('focusin', onFocus);
        document.removeEventListener('keydown', onDocKey);
        if (veil) veil.remove();
        el.innerHTML = ''; el.classList.remove('cp', 'is-open', 'is-hovering', 'is-hover-logo'); el.removeAttribute('style'); el.removeAttribute('data-mode');
      }
    };
  }

  mountProductPill.defaults = DEF;
  mountProductPill.items = ITEMS;
  (g.csod = g.csod || {}).mountProductPill = mountProductPill;
})(window);
