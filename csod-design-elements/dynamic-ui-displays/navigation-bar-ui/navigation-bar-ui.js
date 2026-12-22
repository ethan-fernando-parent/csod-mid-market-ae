/* navigation-bar-ui: Cornerstone navigation bar in three formats (pill, rounded-rectangle,
   directory-tree), all made of liquid glass.

   user-display     The glass is a vanilla port of liquid-glass-ui v2
                    (dynamic-ui-displays/liquid-glass/liquid-glass-ui): the refraction map comes from the bar's
                    signed distance field (rounded rectangle, exact), so light bends perpendicular to
                    the outline and the flat centre is perfectly clear. Snell's law across a squircle
                    bevel, an area-scaled bevel and shadow, a specular rim lit from lightAngle,
                    a pointer-following sheen and a CSS fallback for Safari and Firefox.
   user-interface   Motion-lag hover: a clear glass lens follows the hovered option on a spring
                    (stiffness, damping), stretches along its motion (elasticity), leans toward the
                    pointer (magnet), and the label drifts after the pointer (labelLag). Each new
                    hover sends a shine sweep across the lens and through the label text.
   navigation-bar-design  layout: 'pill' | 'rounded-rectangle' | 'directory-tree'
   navigation-bar-options current-state, problem, future-state, roi, value, solution (items)

   Usage:
     <link rel="stylesheet" href="navigation-bar-ui.css">
     <nav id="nav"></nav>
     <script src="navigation-bar-ui.js"></script>
     <script>
       const nav = csod.mountNavBar(document.getElementById('nav'), { layout: 'pill' });
       nav.el.addEventListener('csod:navselect', e => console.log(e.detail.id));
     </script>

   Options (defaults in DEF, per-layout defaults in LAYOUT_DEF):
     content     items [{ id, label, icon?, href?, children? }], active, label (aria), title
     glass       tint, opacity, refraction, blur, reflection, glow, glowColor, bevel (0 = auto),
                 lightAngle, saturate, dispersion, shadow, render ('auto' | 'svg' | 'css')
     motion      stiffness, damping, elasticity, magnet, labelLag, labelLagTime,
                 lensTint, lensRefraction, lensBlur, hotspot
     shine       shine, shineWidth, shineAngle, shineDuration, shineColor, shineLoop, shineOn ('each' | 'enter'),
                 textShine, textShineColor
     design      activeStyle ('glass' | 'solid' | 'tint' | 'underline'), radius, padding, gap,
                 itemPadX, itemPadY, fontSize, fontWeight, ink, accent, icons, labels, logo
                 (the pill is text only: it never shows the logomark or option icons; rounded-rectangle
                 shows its title on the left without a logomark, and centres the options if the title is empty),
                 dividers, dividerHeight, dividerWidth, dividerOpacity, dividerHide (pill, rounded-rectangle),
                 fullWidth (rounded-rectangle), treeWidth, indent, treeLines, expandAll (tree)
     intelligence  intelligence (ids that get the intelligence hover; default roi, value, solution),
                 intelFill, intelGlow, intelGlowSize, intelSpeed, intelRing, intelRingSpeed, intelRingWidth,
                 intelTwinkle, intelText. Hovering one of these turns the lens into the csod intelligence
                 background: a drifting orange-amber gradient with magenta and amber light streaks,
                 twinkling four-point sparkles, a pulsing glow, and a bright amber outline that circles
                 the option and twinkles.
     onSelect(id)
   Returns { el, set(opts), select(id), destroy() }. prefers-reduced-motion: no springs, no shine.
*/
(function (g) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var LOGO = 'M145.6,84.4c-5.4,35.1-35.7,62.1-72.4,62.1C32.8,146.4,0,113.7,0,73.2S32.8,0,73.2,0c36.6,0,67,26.9,72.4,62.1c-7.5,6-16.9,9.5-27.2,9.5c-24,0-43.6-19.1-43.6-42.9c0-0.4,0-2.3-1.6-2.3s-1.6,2-1.6,2.3c0,23-18.9,42.9-42.9,42.9c-0.3,0-2.2-0.1-2.2,1.6c0,1.7,2,1.6,2.2,1.6c23.1,0,42.9,19.1,42.9,42.9c0,0.4,0.2,2.3,1.6,2.3s1.6-1.7,1.6-2.3c0-23.5,19.4-42.9,43.6-42.9C128.5,74.8,138.1,78.4,145.6,84.4z';
  var MARK = '<svg class="nv-mark" viewBox="0 0 145.6 146.4" aria-hidden="true" focusable="false"><path fill="#FA4616" d="' + LOGO + '"/></svg>';
  var STAR = '<svg viewBox="0 0 24 24" focusable="false"><path d="M12 0C12.8 7.2 16.8 11.2 24 12C16.8 12.8 12.8 16.8 12 24C11.2 16.8 7.2 12.8 0 12C7.2 11.2 11.2 7.2 12 0Z"/></svg>';
  /* sparkles: [x, y, colour, size, delay, twinkle period, star or dot] */
  function sparks(list) {
    return list.map(function (p) {
      return '<i class="' + (p[6] ? 'nv-spark' : 'nv-dot') + '" style="--x:' + p[0] + ';--y:' + p[1] + ';--c:' + p[2] + ';--s:' + p[3] + ';--d:' + p[4] + 's;--tw:' + p[5] + 's">' + (p[6] ? STAR : '') + '</i>';
    }).join('');
  }
  /* csod intelligence palette: purple, magenta, pale pink and amber sparkles on orange */
  var FILL_SPARKS = [['20%', '32%', '#7B6BFF', .8, -.2, 2.1, 1], ['72%', '68%', '#C2187A', .7, -1.1, 1.8, 1], ['44%', '78%', '#F6C6E6', 1, -.6, 1.6, 0],
    ['86%', '26%', '#FFB01F', 1, -1.4, 2.3, 0], ['58%', '20%', '#FFE1F2', .8, -.9, 1.9, 0], ['8%', '70%', '#FFD27A', .9, -1.7, 2.2, 0]];
  var RING_SPARKS = [['14%', '0%', '#FFD27A', 1, 0, 1.7, 1], ['80%', '0%', '#ffffff', .8, -.7, 1.5, 1], ['100%', '58%', '#FF9ECF', .9, -1.2, 2, 1],
    ['38%', '100%', '#8B7BFF', .85, -.4, 1.9, 1], ['0%', '42%', '#FFB01F', .75, -1.5, 1.6, 1]];
  var CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m9 6 6 6-6 6"/></svg>';
  var ICON = {
    'current-state': '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    problem: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    'future-state': '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    roi: '<path d="m3 17 6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
    value: '<path d="M6 3h12l4 6-10 12L2 9z"/><path d="M2 9h20"/><path d="m12 21-4-12 4-6 4 6"/>',
    solution: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    dot: '<circle cx="12" cy="12" r="3"/>'
  };
  var ITEMS = [
    { id: 'current-state', label: 'Current state' },
    { id: 'problem', label: 'Problem' },
    { id: 'future-state', label: 'Future state' },
    { id: 'roi', label: 'ROI' },
    { id: 'value', label: 'Value' },
    { id: 'solution', label: 'Solution' }
  ];
  var DEF = {
    layout: 'pill', items: null, active: 'current-state', label: 'Proposal chapters', title: 'Proposal',
    /* user-display: liquid glass */
    /* approved 22 Dec 2026 on the pill, applied to all three formats */
    tint: '#ffffff', opacity: .25, refraction: .65, blur: 20, reflection: .65, glow: .5, glowColor: '#ffffff',
    bevel: 12, lightAngle: -45, saturate: 1.7, dispersion: .25, shadow: 1, render: 'auto',
    /* user-interface: motion-lag hover */
    stiffness: 75, damping: 15, elasticity: .6, magnet: .25, labelLag: 3, labelLagTime: .5,
    lensTint: .16, lensRefraction: 1, lensBlur: .5, hotspot: .45,
    /* user-interface: shine */
    shine: .85, shineWidth: .45, shineAngle: 18, shineDuration: .9, shineColor: '#ffffff', shineLoop: false, shineOn: 'each',
    textShine: false, textShineColor: '#ff3d3d',
    /* navigation-bar-design */
    activeStyle: 'glass', radius: 20, padding: 6, gap: 2, itemPadX: 16, itemPadY: 9, fontSize: 14, fontWeight: 500,
    ink: '#000000', accent: '#fb3904', icons: false, labels: true, logo: false, fullWidth: false,
    treeWidth: 264, indent: 18, treeLines: true, expandAll: false,
    dividers: true, dividerHeight: .2, dividerWidth: 1, dividerOpacity: .22, dividerHide: true,
    /* user-interface: intelligence hover (emulates the csod intelligence background) */
    intelligence: ['roi', 'value', 'solution'], intelFill: .92, intelGlow: .75, intelGlowSize: 18, intelSpeed: 6,
    intelRing: 1, intelRingSpeed: 2.4, intelRingWidth: 1.6, intelTwinkle: .9, intelText: '#ffffff'
  };
  var LAYOUT_DEF = {
    'pill': {},
    /* compact like the pill: hugs its options, same padding, no title; the squared-off corners set it apart */
    'rounded-rectangle': { radius: 16, title: '' },
    /* smaller type and calmer motion so moving down the list is seamless: labels stay put, the lens keeps
       to the rows (no sideways lean), the shine sweeps once on entry rather than on every row */
    'directory-tree': { radius: 22, padding: 10, itemPadY: 6, fontSize: 12.5, labelLag: 0, shineOn: 'enter', treeLines: false }
  };
  var STRUCT = { layout: 1, items: 1, icons: 1, labels: 1, logo: 1, title: 1, label: 1, expandAll: 1, intelligence: 1 };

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
  /* Displacement map: R, G = x, y shift (0.5 = none), B = specular rim. */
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
      if (u <= 0) continue; /* flat optical centre: zero distortion */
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
    if (cache.size > 64) cache.delete(cache.keys().next().value);
    return map;
  }
  /* blur -> refract through the map (optionally split per colour channel) -> saturate -> add specular */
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

  /* ------------------------------------------------------------ component */

  var uidN = 0;
  function mountNavBar(el, opts) {
    var uid = 'nv' + (++uidN), fN = 0;
    var o = {}, k, lay = (opts && opts.layout) || DEF.layout;
    for (k in DEF) o[k] = DEF[k];
    for (k in LAYOUT_DEF[lay] || {}) o[k] = LAYOUT_DEF[lay][k];
    for (k in opts || {}) if (opts[k] !== undefined) o[k] = opts[k];
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mode = 'css', defs, glass, sheen, shadowL, rimSvg, rimRect, grad, thumb, lens, lensShine, intelEl;
    var items = [], active = o.active, hoverEl = null, ptr = null, slots = {};
    var S = { thumb: spring4(), lens: spring4() };
    var raf = 0, last = 0, until = 0, lensKey = '', W = 0, H = 0, settleT = 0, alive = true;
    var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(function () {
      remap(true); clearTimeout(settleT); settleT = setTimeout(function () { remap(false); }, 160); kick(400);
    }) : null;

    function spring4() { var f = function () { return { p: 0, v: 0 }; }; return { x: f(), y: f(), w: f(), h: f(), init: false }; }

    function isIntel(id) { return (o.intelligence || []).indexOf(id) >= 0; }
    /* tree: the folder arrow sits left of the label; leaves beside folders get an empty slot so labels line up */
    function itemHTML(it, kids, open, nested, intel, slot) {
      var tag = it.href ? 'a' : 'button', icon = o.icons && o.layout !== 'pill' && (!nested || it.icon), showLabel = o.labels || !icon;
      return '<' + tag + (it.href ? ' href="' + esc(it.href) + '"' : ' type="button"') + ' class="nv-item" data-id="' + esc(it.id) + '"' + (intel ? ' data-intel' : '') +
        (kids ? ' aria-expanded="' + open + '"' : '') + (showLabel ? '' : ' aria-label="' + esc(it.label) + '" title="' + esc(it.label) + '"') + '>' +
        (kids ? '<span class="nv-chev" aria-hidden="true">' + CHEV + '</span>' : slot ? '<span class="nv-chev nv-chev-gap" aria-hidden="true"></span>' : '') +
        (icon ? '<span class="nv-ico" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">' + (ICON[it.icon || it.id] || ICON.dot) + '</svg></span>' : '') +
        '<span class="nv-label' + (showLabel ? '' : ' nv-sr') + '">' + esc(it.label) + '</span>' + '</' + tag + '>';
    }
    function has(it, id) { return it.id === id || (it.children || []).some(function (c) { return has(c, id); }); }
    function fold(list, open, nested, pIntel) {
      var slot = list.some(function (it) { return it.children && it.children.length; });
      return '<div class="nv-fold"' + (open ? '' : ' data-closed') + '><ul class="nv-kids">' + list.map(function (it) {
        var kids = !!(it.children && it.children.length), exp = kids && (o.expandAll || has(it, active)), intel = pIntel || isIntel(it.id);
        return '<li class="nv-node">' + itemHTML(it, kids, exp, nested, intel, slot) + (kids ? fold(it.children, exp, true, intel) : '') + '</li>';
      }).join('') + '</ul></div>';
    }
    function build() {
      var list = o.items || ITEMS, tree = o.layout === 'directory-tree', h;
      el.classList.add('nv');
      el.setAttribute('data-layout', o.layout);
      if (el.tagName !== 'NAV') el.setAttribute('role', 'navigation');
      el.setAttribute('aria-label', o.label);
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      if (tree) {
        h = '<button type="button" class="nv-root" aria-expanded="true"><span class="nv-chev" aria-hidden="true">' + CHEV + '</span>' +
          (o.logo ? MARK : '') + '<span class="nv-title">' + esc(o.title) + '</span></button>' + fold(list, true);
      } else {
        var rect = o.layout === 'rounded-rectangle', brand = rect ? (o.logo || o.title) : (o.logo && o.layout !== 'pill');
        h = (brand ? '<span class="nv-brand">' + (o.logo ? MARK : '') + (rect && o.title ? '<span class="nv-title">' + esc(o.title) + '</span>' : '') + '</span>' : '') +
          '<ul class="nv-list">' + list.map(function (it) { return '<li>' + itemHTML(it, false, false, false, isIntel(it.id)) + '</li>'; }).join('') + '</ul>';
      }
      el.innerHTML = '<svg class="nv-defs" aria-hidden="true" focusable="false"><defs></defs></svg>' +
        '<span class="nv-layer nv-shadow" aria-hidden="true"></span><span class="nv-layer nv-glass" aria-hidden="true"></span>' +
        '<span class="nv-layer nv-sheen" aria-hidden="true"></span>' +
        '<svg class="nv-layer nv-rim" aria-hidden="true" focusable="false"><defs><linearGradient id="' + uid + '-rim" gradientUnits="userSpaceOnUse">' +
        '<stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff"/><stop offset=".75" stop-color="#fff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>' +
        '<rect fill="none" stroke="url(#' + uid + '-rim)" stroke-width="1.25"/></svg>' +
        '<span class="nv-thumb" aria-hidden="true"></span>' +
        '<span class="nv-intel" aria-hidden="true"><span class="nv-intel-fill"><span class="nv-intel-streak"></span>' +
        '<span class="nv-intel-sparks">' + sparks(FILL_SPARKS) + '</span></span></span>' +
        '<div class="nv-content">' + h + '</div>' +
        '<span class="nv-lens" aria-hidden="true"><span class="nv-lens-shine"></span>' +
        '<svg class="nv-ring" focusable="false"><rect class="r-base" pathLength="100"/><rect class="r-trail" pathLength="100"/>' +
        '<rect class="r-head" pathLength="100"/><rect class="r-core" pathLength="100"/></svg>' +
        '<span class="nv-ring-sparks">' + sparks(RING_SPARKS) + '</span></span>';
      defs = el.querySelector('.nv-defs defs'); glass = el.querySelector('.nv-glass'); sheen = el.querySelector('.nv-sheen');
      shadowL = el.querySelector('.nv-shadow'); rimSvg = el.querySelector('.nv-rim'); rimRect = rimSvg.querySelector('rect');
      grad = rimSvg.querySelector('linearGradient'); thumb = el.querySelector('.nv-thumb'); lens = el.querySelector('.nv-lens');
      lensShine = el.querySelector('.nv-lens-shine'); intelEl = el.querySelector('.nv-intel');
      items = [].slice.call(el.querySelectorAll('.nv-item'));
      slots = {}; lensKey = ''; hoverEl = null; S.thumb.init = S.lens.init = false;
      mark();
    }
    function mark() {
      var found = false;
      items.forEach(function (b) {
        var on = b.getAttribute('data-id') === active;
        if (on) { b.setAttribute('aria-current', 'true'); found = true; } else b.removeAttribute('aria-current');
        b.tabIndex = on ? 0 : -1;
      });
      var root = el.querySelector('.nv-root');
      if (root) root.tabIndex = -1;
      if (!found) (root || items[0]) && ((root || items[0]).tabIndex = 0);
    }
    function style() {
      var s = el.style, set = function (n, v) { s.setProperty(n, v); };
      set('--nv-ink', o.ink); set('--nv-accent', o.accent); set('--nv-on', o.activeStyle === 'solid' ? '#ffffff' : o.accent);
      set('--nv-fs', o.fontSize + 'px'); set('--nv-fw', String(o.fontWeight)); set('--nv-px', o.itemPadX + 'px'); set('--nv-py', o.itemPadY + 'px');
      set('--nv-gap', o.gap + 'px'); set('--nv-pad', o.padding + 'px'); set('--nv-indent', o.indent + 'px'); set('--nv-tree-w', o.treeWidth + 'px');
      set('--nv-tint', mixc(o.tint, o.opacity)); set('--nv-lens-tint', mixc(o.tint, o.lensTint)); set('--nv-line', mixc(o.ink, .2));
      set('--nv-shine-c', o.shineColor); set('--nv-shine-o', String(o.shine)); set('--nv-shine-w', (o.shineWidth * 100) + '%');
      set('--nv-shine-a', o.shineAngle + 'deg'); set('--nv-shine-d', o.shineDuration + 's'); set('--nv-shine-n', o.shineLoop ? 'infinite' : '1');
      set('--nv-div-h', (o.dividerHeight * 100) + '%'); set('--nv-div-w', o.dividerWidth + 'px'); set('--nv-div-c', mixc(o.ink, o.dividerOpacity));
      el.toggleAttribute('data-dividers', !!o.dividers && o.layout !== 'directory-tree');
      el.toggleAttribute('data-divhide', !!o.dividerHide);
      set('--nv-intel-fill', String(o.intelFill)); set('--nv-intel-g1', mixc('#FA4616', o.intelGlow)); set('--nv-intel-g2', mixc('#FFA41F', o.intelGlow * .55));
      set('--nv-intel-gs', o.intelGlowSize + 'px'); set('--nv-intel-t', o.intelSpeed + 's'); set('--nv-ring-o', String(o.intelRing));
      set('--nv-ring-t', o.intelRingSpeed + 's'); set('--nv-ring-w', o.intelRingWidth + 'px'); set('--nv-twinkle', String(o.intelTwinkle));
      set('--nv-intel-ink', o.intelText);
      set('--nv-tshine-c', o.textShineColor); set('--nv-sheen-o', String(o.hotspot * o.reflection)); set('--nv-lag-t', o.labelLagTime + 's');
      el.setAttribute('data-thumb', o.activeStyle);
      el.toggleAttribute('data-full', !!o.fullWidth);
      el.toggleAttribute('data-lines', !!o.treeLines);
      el.toggleAttribute('data-tshine', !!o.textShine && o.shine > 0);
      el.toggleAttribute('data-shine', o.shine > 0);
      mode = o.render === 'svg' || o.render === 'css' ? o.render : (supportsSvg() ? 'svg' : 'css');
      el.setAttribute('data-mode', mode);
    }
    function innerRadius() {
      return o.layout === 'pill' ? Math.max(2, H / 2 - o.padding) : Math.max(3, Math.min(o.radius, H / 2, W / 2) - o.padding);
    }
    function swap(slot, map, blur, target) {
      var id = uid + '-' + slot + '-' + (++fN), tmp = document.createElementNS(NS, 'svg');
      tmp.innerHTML = filterMarkup(id, map, blur, o.saturate, o.dispersion);
      defs.appendChild(tmp.firstChild);
      target.style.backdropFilter = 'url(#' + id + ')';
      target.style.webkitBackdropFilter = '';
      var old = slots[slot]; slots[slot] = defs.lastChild;
      if (old) old.remove();
    }
    function remap(draft) {
      if (!alive) return;
      W = el.offsetWidth; H = el.offsetHeight;
      if (!W || !H) return;
      var r = o.layout === 'pill' ? H / 2 : Math.min(o.radius, H / 2, W / 2);
      el.style.setProperty('--nv-r', r + 'px');
      el.style.setProperty('--nv-ir', innerRadius() + 'px');
      /* area-based shadow and glow (liquid-glass-ui autoShadow) */
      var s = Math.sqrt(W * H), sb = 2 + .9 * Math.pow(s, .62), sy = 1 + .32 * Math.pow(s, .62);
      var so = Math.min(.6, Math.min(.28, .1 + s / 3000) * o.shadow), ks = Math.max(.4, o.shadow);
      shadowL.style.boxShadow = [
        o.shadow > 0 ? '0 ' + (sy * ks).toFixed(1) + 'px ' + (sb * ks).toFixed(1) + 'px rgba(26,32,44,' + so.toFixed(3) + ')' : '',
        o.glow > 0 ? '0 0 ' + ((4 + .22 * sb) * 2).toFixed(1) + 'px ' + mixc(o.glowColor, o.glow * .6) : ''
      ].filter(Boolean).join(',') || 'none';
      glass.style.boxShadow = o.glow > 0 ? 'inset 0 0 ' + (Math.min(W, H) * .14).toFixed(1) + 'px ' + mixc(o.glowColor, o.glow * .5) : 'none';
      /* specular rim lit from lightAngle */
      var a = o.lightAngle * Math.PI / 180, sa = Math.sin(a), ca = Math.cos(a);
      rimSvg.setAttribute('width', W); rimSvg.setAttribute('height', H);
      rimRect.setAttribute('x', .625); rimRect.setAttribute('y', .625);
      rimRect.setAttribute('width', Math.max(0, W - 1.25)); rimRect.setAttribute('height', Math.max(0, H - 1.25));
      rimRect.setAttribute('rx', Math.max(0, r - .625));
      grad.setAttribute('x1', W / 2 - sa * W / 2); grad.setAttribute('y1', H / 2 + ca * H / 2);
      grad.setAttribute('x2', W / 2 + sa * W / 2); grad.setAttribute('y2', H / 2 - ca * H / 2);
      var st = grad.querySelectorAll('stop'), ops = [.55 * o.reflection, .04, .08, Math.min(1, 1.15 * o.reflection + .1)];
      for (var i = 0; i < 4; i++) st[i].setAttribute('stop-opacity', ops[i]);
      sheen.style.backgroundSize = '';
      el.style.setProperty('--nv-sheen-r', Math.max(120, Math.min(420, (W + H) / 2)) + 'px');
      /* refraction */
      var cssB = 'blur(' + (o.blur + 8) + 'px) saturate(180%)';
      if (mode === 'svg' && (o.refraction || o.reflection)) {
        swap('bar', bevelMap(W, H, r, o.refraction, o.reflection, o.bevel, o.lightAngle, draft ? 96 : 480), o.blur, glass);
      } else {
        if (slots.bar) { slots.bar.remove(); slots.bar = null; }
        glass.style.backdropFilter = cssB; glass.style.webkitBackdropFilter = cssB;
      }
      lensKey = '';
    }
    function lensMap(w, h) {
      if (mode !== 'svg' || (!o.lensRefraction && !o.reflection)) {
        var b = o.lensBlur > 0 ? 'blur(' + o.lensBlur + 'px)' : 'none';
        if (lensKey !== 'css') { lensKey = 'css'; lens.style.backdropFilter = b; lens.style.webkitBackdropFilter = b; }
        return;
      }
      var qw = Math.max(4, Math.round(w / 2) * 2), qh = Math.max(4, Math.round(h / 2) * 2), key = qw + 'x' + qh;
      if (key === lensKey) return;
      lensKey = key;
      var r = o.layout === 'pill' ? qh / 2 : Math.min(innerRadius(), qh / 2);
      swap('lens', bevelMap(qw, qh, r, o.lensRefraction, o.reflection * .8, 0, o.lightAngle, 200), o.lensBlur, lens);
    }

    /* ------------------------------------------------------------ motion */

    function rectOf(b) {
      var r = b.getBoundingClientRect(), hr = el.getBoundingClientRect();
      return { x: r.left - hr.left + r.width / 2, y: r.top - hr.top + r.height / 2, w: r.width, h: r.height };
    }
    function vis(b) {
      var f;
      while (b && b.parentElement && (f = b.parentElement.closest('.nv-fold[data-closed]')) && el.contains(f)) {
        var li = f.parentElement;
        b = li.classList.contains('nv-node') ? li.querySelector(':scope > .nv-item') : el.querySelector('.nv-root');
      }
      return b;
    }
    function drive(s, t, dt) {
      var keys = ['x', 'y', 'w', 'h'], moving = false;
      if (!s.init || reduce) {
        keys.forEach(function (q) { s[q].p = t[q]; s[q].v = 0; }); s.init = true; return false;
      }
      keys.forEach(function (q) {
        var a = s[q], left = dt;
        while (left > 1e-9) {
          var h = Math.min(1 / 240, left), acc = -o.stiffness * (a.p - t[q]) - o.damping * a.v;
          a.v += acc * h; a.p += a.v * h; left -= h;
        }
        if (Math.abs(a.p - t[q]) < .05 && Math.abs(a.v) < .5) { a.p = t[q]; a.v = 0; } else moving = true;
      });
      return moving;
    }
    /* area-preserving squash and stretch along the motion */
    function paint(node, s, isLens) {
      var w = s.w.p, h = s.h.p, v = Math.sqrt(s.x.v * s.x.v + s.y.v * s.y.v);
      var st = 1 + Math.max(0, o.elasticity) * .6 * Math.min(1, v / 1400);
      if (Math.abs(s.x.v) >= Math.abs(s.y.v)) { w *= st; h /= st; } else { h *= st; w /= st; }
      w = Math.max(2, w); h = Math.max(2, h);
      node.style.width = w.toFixed(2) + 'px'; node.style.height = h.toFixed(2) + 'px';
      node.style.transform = 'translate(' + (s.x.p - w / 2).toFixed(2) + 'px,' + (s.y.p - h / 2).toFixed(2) + 'px)';
      if (isLens) lensMap(w, h);
    }
    function activeEl() {
      for (var i = 0; i < items.length; i++) if (items[i].getAttribute('data-id') === active) return items[i];
      return null;
    }
    function tick(now) {
      raf = 0;
      if (!alive) return;
      var dt = last ? Math.min(.05, (now - last) / 1000) : 1 / 60, moving = false;
      last = now;
      var a = activeEl() && vis(activeEl());
      if (a) { moving = drive(S.thumb, rectOf(a), dt) || moving; paint(thumb, S.thumb, false); }
      thumb.style.opacity = a ? '' : '0';
      var hv = hoverEl && vis(hoverEl);
      if (hv) {
        var t = rectOf(hv);
        if (ptr && o.magnet) { if (o.layout !== 'directory-tree') t.x += (ptr.x - t.x) * o.magnet; t.y += (ptr.y - t.y) * o.magnet; }
        moving = drive(S.lens, t, dt) || moving; paint(lens, S.lens, true); paint(intelEl, S.lens, false);
      }
      if (moving || now < until) raf = requestAnimationFrame(tick); else last = 0;
    }
    function kick(ms) {
      if (ms) until = Math.max(until, performance.now() + ms);
      if (!raf && alive) raf = requestAnimationFrame(tick);
    }
    function shineGo() {
      if (!(o.shine > 0) || reduce) return;
      lensShine.classList.remove('go'); void lensShine.offsetWidth; lensShine.classList.add('go');
    }
    function setHover(b) {
      if (b === hoverEl) return;
      if (hoverEl) { hoverEl.classList.remove('is-hover'); hoverEl.style.removeProperty('--nv-lx'); hoverEl.style.removeProperty('--nv-ly'); }
      var was = !!hoverEl;
      hoverEl = b;
      if (b) {
        b.classList.add('is-hover');
        if (!was) S.lens.init = false;
        var intel = b.hasAttribute('data-intel');
        lens.classList.toggle('is-intel', intel); intelEl.classList.toggle('is-on', intel);
        lens.classList.add('is-on');
        if (!was || o.shineOn !== 'enter') shineGo();
      } else { lens.classList.remove('is-on'); intelEl.classList.remove('is-on'); }
      kick();
    }

    /* ------------------------------------------------------------ events */

    function target(e) { var b = e.target.closest && e.target.closest('.nv-item,.nv-root'); return b && el.contains(b) ? b : null; }
    function onMove(e) {
      var hr = el.getBoundingClientRect(), mx = e.clientX - hr.left, my = e.clientY - hr.top;
      el.style.setProperty('--nv-mx', mx.toFixed(1) + 'px'); el.style.setProperty('--nv-my', my.toFixed(1) + 'px');
      ptr = { x: mx, y: my };
      var b = target(e);
      if (!b) { kick(); return; } /* in a gap between options: keep the lens where it is */
      setHover(b);
      if (o.labelLag && !reduce) {
        var r = b.getBoundingClientRect();
        var nx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), ny = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        b.style.setProperty('--nv-lx', (nx * o.labelLag).toFixed(2) + 'px');
        b.style.setProperty('--nv-ly', (ny * o.labelLag * .6).toFixed(2) + 'px');
      }
      kick();
    }
    function onLeave() { ptr = null; setHover(null); }
    function onFocus(e) {
      var b = target(e);
      if (b && b.matches(':focus-visible')) { ptr = null; setHover(b); }
    }
    function onBlur(e) { if (!el.contains(e.relatedTarget)) setHover(null); }
    function toggle(btn) {
      var f = btn.classList.contains('nv-root') ? btn.parentElement.querySelector(':scope > .nv-fold') : btn.parentElement.querySelector(':scope > .nv-fold');
      if (!f) return;
      var open = f.hasAttribute('data-closed');
      f.toggleAttribute('data-closed', !open);
      btn.setAttribute('aria-expanded', String(open));
      kick(700);
    }
    function onClick(e) {
      var b = target(e);
      if (!b) return;
      if (b.hasAttribute('aria-expanded')) {
        /* tree: clicking a chapter opens it; clicking the selected chapter again closes it */
        var open = b.getAttribute('aria-expanded') === 'true';
        if (b.classList.contains('nv-root') || !open || b.getAttribute('data-id') === active) toggle(b);
      }
      if (b.classList.contains('nv-item')) select(b.getAttribute('data-id'), true);
    }
    function focusables() {
      return [].slice.call(el.querySelectorAll('.nv-root,.nv-item')).filter(function (b) { return vis(b) === b; });
    }
    function onKey(e) {
      var b = target(e);
      if (!b) return;
      var list = focusables(), i = list.indexOf(b), n = null, tree = o.layout === 'directory-tree', exp = b.getAttribute('aria-expanded');
      switch (e.key) {
        case 'ArrowRight': if (tree && exp === 'false') { toggle(b); e.preventDefault(); return; } n = list[i + 1]; break;
        case 'ArrowLeft': if (tree && exp === 'true') { toggle(b); e.preventDefault(); return; } n = list[i - 1]; break;
        case 'ArrowDown': n = list[i + 1]; break;
        case 'ArrowUp': n = list[i - 1]; break;
        case 'Home': n = list[0]; break;
        case 'End': n = list[list.length - 1]; break;
        default: return;
      }
      if (!n) return;
      e.preventDefault();
      list.forEach(function (x) { x.tabIndex = -1; });
      n.tabIndex = 0; n.focus();
    }
    function select(id, user) {
      active = id; o.active = id;
      /* open the folders above a selected sub-section */
      var b = activeEl(), f = b && b.parentElement.closest('.nv-fold[data-closed]');
      while (f && el.contains(f)) {
        f.removeAttribute('data-closed');
        var own = f.parentElement.querySelector(':scope > .nv-item, :scope > .nv-root');
        if (own) own.setAttribute('aria-expanded', 'true');
        f = f.parentElement.closest('.nv-fold[data-closed]');
      }
      mark(); kick(700);
      if (user) {
        if (typeof o.onSelect === 'function') o.onSelect(id);
        el.dispatchEvent(new CustomEvent('csod:navselect', { bubbles: true, detail: { id: id } }));
      }
    }

    build(); style(); remap(false);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('focusin', onFocus);
    el.addEventListener('focusout', onBlur);
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', onKey);
    if (ro) ro.observe(el); else addEventListener('resize', remap);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (alive) { remap(false); kick(300); } });
    kick(300);

    return {
      el: el,
      set: function (n) {
        var structural = false;
        for (var q in n) if (n[q] !== undefined) {
          if (STRUCT[q] && JSON.stringify(o[q]) !== JSON.stringify(n[q])) structural = true;
          o[q] = n[q];
        }
        if ('active' in n && n.active !== undefined) active = n.active;
        if (structural) build();
        style(); remap(false); mark(); kick(400);
      },
      select: function (id) { select(id, false); },
      destroy: function () {
        alive = false; cancelAnimationFrame(raf); clearTimeout(settleT);
        if (ro) ro.disconnect(); else removeEventListener('resize', remap);
        el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave);
        el.removeEventListener('focusin', onFocus); el.removeEventListener('focusout', onBlur);
        el.removeEventListener('click', onClick); el.removeEventListener('keydown', onKey);
        el.innerHTML = ''; el.classList.remove('nv'); el.removeAttribute('style');
        ['data-layout', 'data-thumb', 'data-full', 'data-dividers', 'data-divhide', 'data-lines', 'data-tshine', 'data-shine', 'data-mode'].forEach(function (a) { el.removeAttribute(a); });
      }
    };
  }

  mountNavBar.defaults = DEF;
  mountNavBar.layouts = LAYOUT_DEF;
  mountNavBar.items = ITEMS;
  (g.csod = g.csod || {}).mountNavBar = mountNavBar;
})(window);
