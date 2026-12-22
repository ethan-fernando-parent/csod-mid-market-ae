/* csod-roadmap: the Roadmap button for proposal pages, in liquid glass, always oriented top left.
   Two formats: 'pill' and 'rounded-rectangle'. An outline calendar (one of eight line graphics) sits beside
   the label. Hover: a light sweep (shine), a pointer-following sheen, a soft glow and a slight swell.
   Select: the calendar fades away and the label's letters consolidate into three points that become small Cornerstone logomarks, which
   bounce in turn while a background (a colour change or a dynamic background) fades in inside the glass.
   When loading is done the marks dissolve back into the label and csod:roadmapselect fires. The calendar stays still throughout.

   The glass is built once, at the button's final size; nothing animates its size.
   Usage (classic script, works from file://):
     <link rel="stylesheet" href="csod-roadmap.css">
     <div id="roadmap"></div>
     <script src="csod-roadmap.js"></script>
     <script>
       const rm = csod.mountRoadmap(document.getElementById('roadmap'), { layout: 'pill' });   // or 'rounded-rectangle'
       rm.el.addEventListener('csod:roadmapselect', () => document.getElementById('roadmap-section').scrollIntoView({ behavior: 'smooth' }));
     </script>
   API: { el, load(), done(), reset(), isLoading(), set(opts), destroy() }.
   Events: csod:roadmaploading (start), csod:roadmapselect (loaded). With loadMode 'manual' the marks keep
   bouncing until you call done(), for example once your roadmap content has loaded. */
(function (g) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var DEF = {
    layout: 'pill', label: 'Roadmap', ariaLabel: 'Open the roadmap',
    /* orientation: always top left */
    position: 'fixed', top: 22, left: 22, zIndex: 60,
    /* liquid glass (approved 22 Dec 2026) */
    tint: '#ffffff', opacity: .1, refraction: .2, blur: 14, reflection: .7, saturate: 1.9, dispersion: .2,
    bevel: 0, lightAngle: -75, shadow: .9, render: 'auto',
    /* shape and content */
    height: 44, padX: 16, radius: 14, gap: 8, iconSize: 20, fontSize: 13, fontWeight: 600,
    ink: '#141414', accent: '#FA4616',
    /* outline calendar library: see mountRoadmap.calendars */
    calendar: 'outline', iconStroke: 1.6, iconColor: '#141414',
    /* hover */
    hoverScale: 1.04, hoverGlow: .19, glowColor: '#fff7f5', glowSize: 20, hoverSheen: .8,
    shine: .9, shineWidth: .4, shineAngle: 18, shineDuration: 1,
    /* loading: the label consolidates into three bouncing Cornerstone logomarks */
    loadMode: 'timed', loadTime: 3, conTime: .45, conStagger: .03, conScale: .2, conBlur: 1.5,
    markSize: 8.25, markColor: '#ffe7e0', markGap: 4, markPop: .35, markShadow: .25, markPlace: 'centre',
    calHide: true, calHideTime: .2, calHideScale: .15,
    bounce: 7.5, bounceSpeed: 1.5, markStagger: .16, squash: 0, markSpin: 0,
    /* loading: background inside the container */
    bgMode: 'shimmer', bgColor: '#ff4d00', bgColor2: '#fff5f0', bgColor3: '#ff0000', bgOpacity: .8, bgSpeed: 1, bgBlur: 24,
    bgScale: 1, bgFade: .45,
    onSelect: null, onLoading: null
  };
  var STRUCT = { layout: 1, label: 1, ariaLabel: 1, calendar: 1 };
  var BG_MODES = ['aurora', 'gradient', 'shimmer', 'pulse', 'color', 'none'];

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
  /* ------------------------------------------------------------ calendar library: outline only
     Line graphics on one 24 px grid: no fills, one stroke weight (iconStroke), rounded caps and joins, drawn in
     iconColor. They do not animate. */
  var FRAME = '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 9.75h17M8 3v4M16 3v4"/>';
  var CALS = {
    'outline': { name: 'Classic', svg: FRAME },
    'grid': { name: 'Grid', svg: FRAME + '<path d="M3.5 13.4h17M3.5 17h17M9.2 9.75v10.75M14.8 9.75v10.75" style="stroke-width:calc(var(--rm-stroke,1.6) * .6)"/>' },
    'week': { name: 'Week row', svg: FRAME + '<path d="M7 14h.01M10.3 14h.01M13.7 14h.01M17 14h.01M7 17.3h.01M10.3 17.3h.01M13.7 17.3h.01"/>' },
    'timeline': { name: 'Timeline', svg: FRAME + '<path d="M7 13h5.5M10 15.5h7M7.5 18h3.5"/>' },
    'check': { name: 'Check', svg: FRAME + '<path d="M9 15.2l2.1 2.1 4-4.3"/>' },
    'event': { name: 'Event', svg: FRAME + '<rect x="12.6" y="13.2" width="4.4" height="4.2" rx="1"/>' },
    'clock': { name: 'Schedule', svg: '<path d="M11.5 20.5H6.5a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h11a3 3 0 0 1 3 3v3.5M3.5 9.75h17M8 3v4M16 3v4"/><circle cx="17.5" cy="17.5" r="4"/><path d="M17.5 15.8v1.9l1.2.9"/>' },
    'spark': { name: 'Cornerstone spark', svg: FRAME + '<path d="M12 11.3c.35 2.9.95 3.5 3.85 3.85-2.9.35-3.5.95-3.85 3.85-.35-2.9-.95-3.5-3.85-3.85 2.9-.35 3.5-.95 3.85-3.85z"/>' }
  };
  var MARK = 'M145.6,84.4c-5.4,35.1-35.7,62.1-72.4,62.1C32.8,146.4,0,113.7,0,73.2S32.8,0,73.2,0c36.6,0,67,26.9,72.4,62.1c-7.5,6-16.9,9.5-27.2,9.5c-24,0-43.6-19.1-43.6-42.9c0-0.4,0-2.3-1.6-2.3s-1.6,2-1.6,2.3c0,23-18.9,42.9-42.9,42.9c-0.3,0-2.2-0.1-2.2,1.6c0,1.7,2,1.6,2.2,1.6c23.1,0,42.9,19.1,42.9,42.9c0,0.4,0.2,2.3,1.6,2.3s1.6-1.7,1.6-2.3c0-23.5,19.4-42.9,43.6-42.9C128.5,74.8,138.1,78.4,145.6,84.4z';
  /* the label, one span per letter, so each letter can travel to its mark */
  function letters(s) { return String(s).split('').map(function (c) { return '<span class="rm-ch">' + (c === ' ' ? '&nbsp;' : esc(c)) + '</span>'; }).join(''); }
  function calendarSVG(o) {
    var c = CALS[o.calendar] || CALS.outline;
    return '<svg class="rm-cal" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">' + c.svg + '</svg>';
  }
  function rimSVG(uid) {
    return '<svg class="rm-layer rm-rim" aria-hidden="true" focusable="false"><defs><linearGradient id="' + uid + '-rim" gradientUnits="userSpaceOnUse">' +
      '<stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#fff"/><stop offset=".75" stop-color="#fff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs>' +
      '<rect fill="none" stroke="url(#' + uid + '-rim)" stroke-width="1.25"/></svg>';
  }

  /* ------------------------------------------------------------ component */

  var uidN = 0;
  function mountRoadmap(el, opts) {
    var uid = 'rm' + (++uidN), fN = 0, o = {}, k;
    for (k in DEF) o[k] = DEF[k];
    for (k in opts || {}) if (opts[k] !== undefined) o[k] = opts[k];
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var mode = 'css', bgfx, idle, marks, defsEl, glass, shadow, shine, btn, base, live, slot = null, D = {}, alive = true;
    var state = 'idle', timer = 0;

    function build() {
      el.classList.add('rm');
      el.classList.toggle('rm--rr', o.layout === 'rounded-rectangle');
      el.classList.toggle('rm--pill', o.layout !== 'rounded-rectangle');
      el.innerHTML =
        '<svg class="rm-defs" aria-hidden="true" focusable="false"><defs></defs></svg>' +
        '<span class="rm-layer rm-shadow" aria-hidden="true"></span>' +
        '<span class="rm-layer rm-glow" aria-hidden="true"></span>' +
        '<span class="rm-layer rm-glass" aria-hidden="true"></span>' +
        '<span class="rm-clip" aria-hidden="true"><span class="rm-bgfx"></span><span class="rm-layer rm-sheen"></span><span class="rm-shine"></span></span>' +
        rimSVG(uid) +
        '<span class="rm-content" aria-hidden="true">' + calendarSVG(o) +
          '<span class="rm-labels"><span class="rm-l rm-l-idle">' + letters(o.label) + '</span>' +
          '</span></span>' +
        /* on click the calendar fades away and the letters consolidate into these three logomarks */
        '<span class="rm-marks" aria-hidden="true">' + [0, 1, 2].map(function (i) { return '<i style="--k:' + i + '"><svg viewBox="0 0 145.6 146.4"><path d="' + MARK + '"/></svg></i>'; }).join('') + '</span>' +
        '<button type="button" class="rm-btn" aria-label="' + esc(o.ariaLabel) + '"></button>' +
        '<span class="rm-live" role="status" aria-live="polite"></span>';
      defsEl = el.querySelector('.rm-defs defs');
      glass = el.querySelector('.rm-glass'); shadow = el.querySelector('.rm-shadow'); shine = el.querySelector('.rm-shine');
      btn = el.querySelector('.rm-btn'); base = el.querySelector('.rm-content'); live = el.querySelector('.rm-live'); bgfx = el.querySelector('.rm-bgfx'); idle = el.querySelector('.rm-l-idle'); marks = el.querySelector('.rm-marks'); paintBg();
      slot = null;
      btn.addEventListener('pointerenter', onEnter); btn.addEventListener('pointerleave', onLeave);
      btn.addEventListener('focus', function () { if (btn.matches(':focus-visible')) onEnter(); });
      btn.addEventListener('blur', onLeave);
      btn.addEventListener('pointermove', onMove);
      btn.addEventListener('click', onClick);
    }
    function style() {
      var s = el.style, set = function (n, v) { s.setProperty(n, v); };
      if (o.position === 'fixed' || o.position === 'absolute') {
        s.position = o.position; s.top = o.top + 'px'; s.left = o.left + 'px'; s.right = 'auto'; s.bottom = 'auto';
      } else { s.position = 'relative'; s.top = s.left = ''; }
      s.zIndex = String(o.zIndex);
      set('--rm-ink', o.ink); set('--rm-accent', o.accent); set('--rm-fs', o.fontSize + 'px'); set('--rm-fw', String(o.fontWeight));
      set('--rm-gap', o.gap + 'px'); set('--rm-icon', o.iconSize + 'px'); set('--rm-padx', o.padX + 'px');
      set('--rm-tint-a', mixc(o.tint, o.opacity * 1.48)); set('--rm-tint-b', mixc(o.tint, o.opacity * .52));
      set('--rm-g1', mixc(o.glowColor, o.hoverGlow)); set('--rm-g2', mixc(o.glowColor, o.hoverGlow * .45)); set('--rm-gs', o.glowSize + 'px');
      set('--rm-sheen-o', String(.35 * o.reflection)); set('--rm-sheen-h', String(o.hoverSheen)); set('--rm-hs', String(o.hoverScale));
      set('--rm-shine-o', String(o.shine)); set('--rm-shine-w', (o.shineWidth * 100) + '%'); set('--rm-shine-a', o.shineAngle + 'deg'); set('--rm-shine-d', o.shineDuration + 's');
      set('--rm-bounce', (-o.bounce) + 'px'); set('--rm-bounce-t', o.bounceSpeed + 's'); set('--rm-swap', o.swapTime + 's');
      set('--rm-stroke', String(o.iconStroke)); set('--rm-icon-c', o.iconColor);
      set('--rm-con-t', o.conTime + 's'); set('--rm-con-st', o.conStagger + 's'); set('--rm-con-s', String(o.conScale)); set('--rm-con-b', o.conBlur + 'px');
      set('--rm-cal-t', o.calHideTime + 's'); set('--rm-cal-s', String(o.calHideScale)); el.classList.toggle('keep-cal', !o.calHide);
      set('--rm-mark', o.markSize + 'px'); set('--rm-mark-c', o.markColor); set('--rm-mark-gap', o.markGap + 'px'); set('--rm-pop', o.markPop + 's');
      set('--rm-mark-sh', 'drop-shadow(0 ' + (o.markShadow * 2).toFixed(2) + 'px ' + (o.markShadow * 3).toFixed(2) + 'px rgba(140,40,0,' + Math.min(1, o.markShadow * 1.4).toFixed(2) + '))');
      set('--rm-bounce', (-o.bounce) + 'px'); set('--rm-bounce-t', o.bounceSpeed + 's'); set('--rm-mark-st', o.markStagger); set('--rm-squash', String(o.squash)); set('--rm-spin', o.markSpin + 'deg');
      set('--rm-bg-1', o.bgColor); set('--rm-bg-2', o.bgColor2); set('--rm-bg-3', o.bgColor3); set('--rm-bg-o', String(o.bgOpacity));
      set('--rm-bg-t', (1 / Math.max(.05, o.bgSpeed)).toFixed(3)); set('--rm-bg-blur', o.bgBlur + 'px'); set('--rm-bg-sc', String(o.bgScale)); set('--rm-bg-f', o.bgFade + 's');
      if (bgfx && bgfx.getAttribute('data-bg') !== o.bgMode) paintBg();
      mode = o.render === 'svg' || o.render === 'css' ? o.render : (supportsSvg() ? 'svg' : 'css');
      el.setAttribute('data-mode', mode);
    }
    function measure() {
      el.style.height = o.height + 'px';
      var w = Math.max(o.height, Math.round(Math.ceil(base.offsetWidth) + 2 * o.padX)), h = Math.round(o.height);
      var r = o.layout === 'rounded-rectangle' ? Math.min(o.radius, h / 2) : h / 2;
      D = { w: w, h: h, r: r };
      el.style.width = w + 'px';
      aim();
      el.style.setProperty('--rm-r', r + 'px');
      el.style.setProperty('--rm-sheen-r', Math.max(90, (w + h) / 2) + 'px');
    }
    function swap(map) {
      var id = uid + '-g-' + (++fN), tmp = document.createElementNS(NS, 'svg');
      tmp.innerHTML = filterMarkup(id, map, o.blur, o.saturate, o.dispersion);
      defsEl.appendChild(tmp.firstChild);
      glass.style.backdropFilter = 'url(#' + id + ')'; glass.style.webkitBackdropFilter = '';
      var old = slot; slot = defsEl.lastChild;
      if (old) old.remove();
    }
    /* the glass is built once per size: hover and loading never change it */
    function remap() {
      var W = D.w, H = D.h, r = D.r;
      var rimSvg = el.querySelector('.rm-rim'), rect = rimSvg.querySelector('rect'), grad = rimSvg.querySelector('linearGradient');
      var a = o.lightAngle * Math.PI / 180, sa = Math.sin(a), ca = Math.cos(a);
      rimSvg.setAttribute('width', W); rimSvg.setAttribute('height', H);
      rect.setAttribute('x', .625); rect.setAttribute('y', .625);
      rect.setAttribute('width', Math.max(0, W - 1.25)); rect.setAttribute('height', Math.max(0, H - 1.25)); rect.setAttribute('rx', Math.max(0, r - .625));
      grad.setAttribute('x1', W / 2 - sa * W / 2); grad.setAttribute('y1', H / 2 + ca * H / 2);
      grad.setAttribute('x2', W / 2 + sa * W / 2); grad.setAttribute('y2', H / 2 - ca * H / 2);
      var st = grad.querySelectorAll('stop'), ops = [.55 * o.reflection, .04, .08, Math.min(1, 1.15 * o.reflection + .1)];
      for (var i = 0; i < 4; i++) st[i].setAttribute('stop-opacity', ops[i]);
      if (mode === 'svg' && (o.refraction || o.reflection)) swap(bevelMap(W, H, r, o.refraction, o.reflection, o.bevel, o.lightAngle, 480));
      else {
        if (slot) { slot.remove(); slot = null; }
        var cssB = 'blur(' + (o.blur + 8) + 'px) saturate(' + Math.round(o.saturate * 100) + '%)';
        glass.style.backdropFilter = cssB; glass.style.webkitBackdropFilter = cssB;
      }
      var s = Math.sqrt(W * H), sb = 2 + .9 * Math.pow(s, .62), sy = 1 + .32 * Math.pow(s, .62);
      var so = Math.min(.6, Math.min(.28, .1 + s / 3000) * o.shadow), ks = Math.max(.4, o.shadow);
      shadow.style.boxShadow = o.shadow > 0 ? '0 ' + (sy * ks).toFixed(1) + 'px ' + (sb * ks).toFixed(1) + 'px rgba(26,32,44,' + so.toFixed(3) + ')' : 'none';
    }

    /* ------------------------------------------------------------ hover */
    function onEnter() {
      el.classList.add('is-hover');
      if (state === 'idle' && o.shine > 0 && !reduce) { shine.classList.remove('go'); void shine.offsetWidth; shine.classList.add('go'); }
    }
    function onLeave() { el.classList.remove('is-hover'); }
    function onMove(e) {
      var r = el.getBoundingClientRect(), k2 = r.width / D.w || 1;
      el.style.setProperty('--rm-mx', ((e.clientX - r.left) / k2).toFixed(1) + 'px');
      el.style.setProperty('--rm-my', ((e.clientY - r.top) / k2).toFixed(1) + 'px');
    }

    /* ------------------------------------------------------------ loading: consolidate into three logomarks */
    /* each letter is aimed at one of the three marks (first third → left mark, and so on) */
    function aim() {
      if (!idle) return;
      var ch = idle.querySelectorAll('.rm-ch'), n = ch.length, step = o.markSize + o.markGap, x0 = ch.length ? ch[0].offsetLeft : 0;
      /* everything in container coordinates: the label starts at padX + its offset inside the content row */
      var lx = base.offsetLeft + idle.offsetLeft, cx = o.markPlace === 'label' ? lx + idle.offsetWidth / 2 : D.w / 2;
      el.style.setProperty('--rm-mc', cx.toFixed(2) + 'px');
      [].forEach.call(ch, function (c, i) {
        var gI = Math.min(2, Math.floor(i * 3 / Math.max(1, n))), tx = cx + (gI - 1) * step;
        c.style.setProperty('--dx', (tx - (lx + c.offsetLeft - x0 + c.offsetWidth / 2)).toFixed(2) + 'px');
        c.style.setProperty('--i', i); c.style.setProperty('--ri', n - 1 - i);
      });
    }
    function paintBg() {
      var m = o.bgMode;
      bgfx.setAttribute('data-bg', m);
      bgfx.innerHTML = m === 'aurora' ? '<i></i><i></i><i></i>' : m === 'shimmer' ? '<i></i>' : '';
    }
    function load() {
      if (state !== 'idle' || !alive) return;
      clearTimeout(timer); state = 'loading';
      aim();
      el.classList.add('is-loading');
      btn.setAttribute('aria-busy', 'true');
      live.textContent = 'Loading ' + o.label.toLowerCase();
      if (o.loadMode !== 'manual') timer = setTimeout(finish, o.loadTime * 1000);
      if (typeof o.onLoading === 'function') o.onLoading();
      el.dispatchEvent(new CustomEvent('csod:roadmaploading', { bubbles: true }));
    }
    function complete() { finish(); }
    function finish() {
      if (state !== 'loading') return;
      clearTimeout(timer); state = 'idle';
      el.classList.remove('is-loading');            /* the marks dissolve back into the label; the background fades */
      btn.removeAttribute('aria-busy');
      live.textContent = o.label + ' loaded';
      if (typeof o.onSelect === 'function') o.onSelect();
      el.dispatchEvent(new CustomEvent('csod:roadmapselect', { bubbles: true }));
    }
    function reset() {
      clearTimeout(timer); state = 'idle';
      el.classList.remove('is-loading');
      btn.removeAttribute('aria-busy');
    }
    function onClick() { if (state === 'idle') load(); }

    build(); style(); measure(); remap();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
      if (!alive) return; var w = D.w; measure(); if (D.w !== w) remap();
    });

    return {
      el: el,
      load: load,
      done: complete,
      reset: reset,
      isLoading: function () { return state === 'loading'; },
      set: function (n) {
        var structural = false;
        for (var q in n) if (n[q] !== undefined) {
          if (STRUCT[q] && o[q] !== n[q]) structural = true;
          o[q] = n[q];
        }
        if (structural) { reset(); build(); }
        style(); measure(); remap();
      },
      destroy: function () {
        alive = false; clearTimeout(timer);
        el.innerHTML = ''; el.className = el.className.replace(/\brm[\w-]*|\bis-\w+/g, '').trim();
        el.removeAttribute('style'); el.removeAttribute('data-mode');
      }
    };
  }

  mountRoadmap.defaults = DEF;
  mountRoadmap.bgModes = BG_MODES;
  mountRoadmap.calendars = Object.keys(CALS).map(function (k) { return { id: k, name: CALS[k].name }; });
  mountRoadmap.calendarSVG = function (id) { return calendarSVG({ calendar: id }); };
  (g.csod = g.csod || {}).mountRoadmap = mountRoadmap;
})(window);
