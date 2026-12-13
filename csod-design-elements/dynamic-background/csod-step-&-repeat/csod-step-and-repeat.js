/* csod-step-&-repeat (v3): a halftone field of Cornerstone logomarks with a gentle heartbeat ripple.
   Defaults are the approved spec, tuned in the slider preview:
     { opacity: .8, size: .65, spacing: 43, colour: '#FA4616', display: '3d', glass: true,
       depth: 0, rippleSpeed: 1, rippleForce: .8, bgIntensity: 1.35 }
   - Layout: unchanged from v2. A staggered (hex) grid whose marks are small or absent at the
     centre and grow toward the edges: a radial halftone vignette blended with a halftone frame.
     Marks are sized as a share of their spacing (size), so they never overlap.
   - Logo: the csod-logo-ninja glass logomark (same body tint, bevel rim, highlights, hairline
     and warm drop shadow), drawn from the exact path in cornerstone-logomark.svg.
       display '2d': flat, face-on marks.
       display '3d': still and face-on (no rotation), with volume: the glass is extruded down
       and to the right, away from the top-left light, as stacked logo-ninja edge layers, so
       each mark reads as a solid glass tile. depth sets how thick it is.
   - Heartbeat: no centre glow, a gentler ripple that only shows in the outer frame.
   - Background: the v2 warm paper with its orange hue at the edges (no metaballs); bgIntensity
     deepens or softens that hue. The glass sheen is masked to the frame: nothing moves in the middle.

   Usage (the host must be a positioned box, e.g. position:fixed; inset:0):
     <div id="bg" style="position:fixed;inset:0;z-index:0" aria-hidden="true"></div>
     <script src="csod-step-and-repeat.js"></script>
     <script>const bg = csod.mountStepRepeat(document.getElementById('bg'));</script>
   Options (all optional; defaults are the approved spec):
     opacity      logo opacity, 0.2 to 1 (default 0.8)
     size         logo size as a share of the spacing, 0.3 to 0.8 (default 0.65)
     spacing      px between mark centres (default 43; 0 = from screen size)
     colour       logo tint: '#FA4616' (default, the logo-ninja orange), 'clear' or any hex
     display      '3d' (default) or '2d'
     glass        true (default): the logo-ninja liquid glass. false: the plain logomark, an
                  exact copy of cornerstone-logomark.svg (solid fill in colour, #FA4616 as the
                  file); in 3D the solid face sits on a darker wall of the same colour
     depth        3D volume, 0 to 1 (default 0: face-on, no extrusion)
     rippleSpeed  speed of the heartbeat ripple, 0.3 to 2 (default 1)
     rippleForce  how much marks swell and brighten as it passes, 0 to 1 (default 0.8)
     bgIntensity  strength of the orange background hue, 0 to 2 (default 1.35)
   Returns { set(opts), destroy() }. set() changes any option live.
   prefers-reduced-motion: no ripple.
*/
(function (g) {
  var MARK = 'M145.6,84.4c-5.4,35.1-35.7,62.1-72.4,62.1C32.8,146.4,0,113.7,0,73.2S32.8,0,73.2,0c36.6,0,67,26.9,72.4,62.1c-7.5,6-16.9,9.5-27.2,9.5c-24,0-43.6-19.1-43.6-42.9c0-0.4,0-2.3-1.6-2.3s-1.6,2-1.6,2.3c0,23-18.9,42.9-42.9,42.9c-0.3,0-2.2-0.1-2.2,1.6c0,1.7,2,1.6,2.2,1.6c23.1,0,42.9,19.1,42.9,42.9c0,0.4,0.2,2.3,1.6,2.3s1.6-1.7,1.6-2.3c0-23.5,19.4-42.9,43.6-42.9C128.5,74.8,138.1,78.4,145.6,84.4z';
  var DEF = { opacity: .8, size: .65, spacing: 43, colour: '#FA4616', display: '3d', glass: true, depth: 0, rippleSpeed: 1, rippleForce: .8, bgIntensity: 1.35 };
  var LAYERS = 10, PADF = 1.3; /* extrusion layers in 3D; sprite box = mark x 1.3 for the shadow */
  var smooth = function (a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };
  var rgb = function (hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  var mixW = function (c, k) { return c.map(function (v) { return Math.round(v + (255 - v) * k); }); }; /* k of the way to white */
  var rgba = function (c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };
  var frameOf = function (dx, dy) { return Math.pow(Math.pow(Math.abs(dx), 5) + Math.pow(Math.abs(dy), 5), .2); };

  /* tint -> the logo-ninja palette. '#FA4616' gives logo-ninja's exact colours. */
  function palette(colour) {
    if (!colour || colour === 'clear') return { mid: [255, 255, 255], end: [255, 255, 255], endA: .12, rim: [255, 255, 255], rim2: [200, 210, 222], edge: [200, 210, 222], shadow: [60, 50, 45] };
    if (colour.toUpperCase() === '#FA4616') return { mid: [255, 214, 199], end: [250, 70, 22], endA: .22, rim: [255, 181, 154], rim2: [255, 138, 99], edge: [255, 138, 99], shadow: [160, 40, 0] };
    var c = rgb(colour);
    return { mid: mixW(c, .75), end: c, endA: .22, rim: mixW(c, .55), rim2: mixW(c, .35), edge: mixW(c, .35), shadow: c.map(function (v) { return v * .6 | 0; }) };
  }

  var ellipseGlow = function (x, cx, cy, rx, ry, deg, a) {
    x.save(); x.translate(cx, cy); x.rotate(deg * Math.PI / 180); x.scale(rx, ry);
    var gr = x.createRadialGradient(0, 0, 0, 0, 0, 1);
    gr.addColorStop(0, 'rgba(255,255,255,' + (.95 * a) + ')'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.beginPath(); x.arc(0, 0, 1, 0, 6.2832); x.fill(); x.restore();
  };
  var fit = function (x, px) { var s = px / PADF / 146.4; x.translate((px - 145.6 * s) / 2, (px - 146.4 * s) / 2); x.scale(s, s); };

  /* the logo-ninja FACE: tinted body, bevel rim clipped inside, two highlights, white hairline,
     plus its warm drop shadow. lit = brighter version used as the ripple passes. */
  function faceSprite(px, P, lit) {
    var c = document.createElement('canvas'); c.width = c.height = px;
    var x = c.getContext('2d'), p = new Path2D(MARK);
    fit(x, px);
    var body = x.createLinearGradient(0, 0, 145.6, 146.4);
    body.addColorStop(0, 'rgba(255,255,255,' + (lit ? .7 : .42) + ')');
    body.addColorStop(.45, rgba(P.mid, lit ? .3 : .16));
    body.addColorStop(1, rgba(P.end, lit ? P.endA * 1.5 : P.endA));
    x.save();
    x.shadowColor = rgba(P.shadow, .16); x.shadowBlur = px * .07; x.shadowOffsetY = px * .04; /* device px */
    x.fillStyle = body; x.fill(p);
    x.restore();
    x.save(); x.clip(p);
    var rim = x.createLinearGradient(0, 0, 145.6, 146.4);
    rim.addColorStop(0, 'rgba(255,255,255,.95)'); rim.addColorStop(.42, 'rgba(255,255,255,.12)');
    rim.addColorStop(.7, rgba(P.rim, .2)); rim.addColorStop(1, rgba(P.rim2, .75));
    x.lineWidth = 4.5; x.strokeStyle = rim; x.stroke(p);
    ellipseGlow(x, 50, 36, 36, 15, -30, lit ? 1 : .95);
    ellipseGlow(x, 108, 118, 12, 5, -30, .7);
    x.restore();
    x.lineWidth = .9; x.strokeStyle = 'rgba(255,255,255,.8)'; x.stroke(p);
    return c;
  }
  /* one slice of the glass wall: the logo-ninja EDGE layer (faint fill, tinted outline), a
     little denser so a stack of them reads as solid glass. The deepest slice carries the shadow. */
  function edgeSprite(px, P, back) {
    var c = document.createElement('canvas'); c.width = c.height = px;
    var x = c.getContext('2d'), p = new Path2D(MARK);
    fit(x, px);
    if (back) { x.save(); x.shadowColor = rgba(P.shadow, .2); x.shadowBlur = px * .07; x.shadowOffsetY = px * .03; }
    x.fillStyle = rgba(P.rim, back ? .38 : .16); x.fill(p);
    if (back) x.restore();
    x.lineWidth = 1.6; x.strokeStyle = rgba(P.edge, .5); x.stroke(p);
    return c;
  }

  /* the plain logomark exactly as the SVG file: one path, one solid fill. shade = 1 for the
     face; below 1 darkens it for the 3D wall; lit lightens it for the ripple overlay */
  function solidSprite(px, colour, shade, lit) {
    var c = document.createElement('canvas'); c.width = c.height = px;
    var x = c.getContext('2d'), p = new Path2D(MARK), col = rgb(colour && colour !== 'clear' ? colour : '#FA4616');
    fit(x, px);
    if (lit) col = mixW(col, .45); else if (shade < 1) col = col.map(function (v) { return v * shade | 0; });
    x.fillStyle = rgba(col, 1); x.fill(p);
    return c;
  }

  function mountStepRepeat(el, opts) {
    var o = {}, k;
    for (k in DEF) o[k] = DEF[k];
    for (k in opts || {}) o[k] = opts[k];
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.classList.add('snr');
    el.innerHTML = '<div class="snr-warm"></div><canvas class="snr-c"></canvas><div class="snr-gloss"></div>';
    var cv = el.querySelector('canvas'), cx = cv.getContext('2d');
    var W, H, dpr, sp, maxS, maxD, marks = [], face, faceLit, edge, edgeBack, raf = 0, last = 0, t = 0, next = .6, beats = [], alive = true;

    var sprites = function () {
      var P = palette(o.colour), px = Math.ceil(maxS * PADF * 1.26 * dpr);
      if (o.glass === false) {
        face = solidSprite(px, o.colour, 1); faceLit = solidSprite(px, o.colour, 1, true);
        edge = solidSprite(px, o.colour, .78); edgeBack = solidSprite(px, o.colour, .66);
      } else { face = faceSprite(px, P, false); faceLit = faceSprite(px, P, true); edge = edgeSprite(px, P, false); edgeBack = edgeSprite(px, P, true); }
    };
    var resize = function () { maxS = sp * o.size; sprites(); };

    var layout = function () {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = el.clientWidth; H = el.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      sp = o.spacing || Math.max(30, Math.min(52, Math.min(W, H) / 18));
      var cxp = W / 2, cyp = H / 2, rowH = sp * .866, r = 0;
      maxD = Math.hypot(cxp, cyp);
      marks = [];
      for (var y = -rowH; y < H + rowH; y += rowH, r++) {
        for (var x = (r % 2 ? sp / 2 : 0) - sp; x < W + sp; x += sp) {
          var dx = (x - cxp) / cxp, dy = (y - cyp) / cyp, frame = frameOf(dx, dy);
          var radial = Math.sqrt(dx * dx + dy * dy) / Math.SQRT2;
          marks.push({ x: x, y: y, base: smooth(.42, 1.02, .6 * frame + .4 * radial), edge: smooth(.5, .8, frame), d: Math.hypot(x - cxp, y - cyp) });
        }
      }
      resize();
    };

    var draw = function () {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      var v = maxD / 1.9 * o.rippleSpeed, w = sp * 2.4, F = o.rippleForce, op = o.opacity, three = o.display === '3d', i, j, e;
      for (i = 0; i < marks.length; i++) {
        var m = marks[i], wi = 0;
        if (F > 0 && m.edge > 0) {
          for (j = 0; j < beats.length; j++) {
            var R = (t - beats[j].t0) * v; if (R < 0) continue;
            var kk = (m.d - R) / w;
            if (kk > -3 && kk < 3) wi += beats[j].amp * Math.exp(-kk * kk);
          }
          wi *= F * m.edge;                               /* the ripple only shows in the frame */
        }
        var sc = m.base + .26 * wi; if (sc > 1.26) sc = 1.26;
        var D = maxS * sc; if (D < 1.4) continue;
        var s = D * PADF, a = Math.min(1, (o.glass === false ? 1 : .5 + .5 * m.base) * op), /* exact logo: true #FA4616 at every size */ lit = wi > .03 ? Math.min(1, wi) * op : 0;
        var top = m.y - s / 2;
        if (!three) {
          cx.globalAlpha = a; cx.drawImage(face, m.x - s / 2, top, s, s);
          if (lit) { cx.globalAlpha = lit; cx.drawImage(faceLit, m.x - s / 2, top, s, s); }
          continue;
        }
        /* 3D, still: the wall is LAYERS slices stepped down-right (away from the top-left
           light) behind the face, deepest first; the face sits on top. A passing ripple lifts
           the tile a little (a longer wall) as well as swelling it. */
        var ext = D * .22 * o.depth * (1 + .35 * wi), n = Math.max(2, Math.round(LAYERS * Math.min(1, ext / 3)));
        if (ext > .3) {
          cx.globalAlpha = a;
          for (e = n; e >= 1; e--) {
            var f = e / n * ext;
            cx.drawImage(e === n ? edgeBack : edge, m.x - s / 2 + f * .6, top + f, s, s);
          }
        }
        cx.globalAlpha = a; cx.drawImage(face, m.x - s / 2, top, s, s);
        if (lit) { cx.globalAlpha = lit; cx.drawImage(faceLit, m.x - s / 2, top, s, s); }
      }
      cx.globalAlpha = 1;
    };

    var loop = function (now) {
      if (!alive) return;
      var dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; t += dt;
      if (t >= next) { beats.push({ t0: t, amp: 1 }, { t0: t + .3, amp: .6 }); next = t + 3.2 / Math.max(.2, o.rippleSpeed); }
      var v = maxD / 1.9 * o.rippleSpeed;
      beats = beats.filter(function (b) { return (t - b.t0) * v < maxD + sp * 8; });
      draw();
      raf = requestAnimationFrame(loop);
    };
    var onResize = function () { layout(); draw(); };
    var onVis = function () { last = 0; };

    var bg = function () { el.style.setProperty('--snr-k', o.bgIntensity); };
    bg(); layout(); draw();
    addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    if (!reduce) raf = requestAnimationFrame(loop);

    return {
      set: function (n) {
        var old = { spacing: o.spacing, size: o.size, colour: o.colour, glass: o.glass };
        for (var key in n) o[key] = n[key];
        bg();
        if (o.spacing !== old.spacing) layout();
        else if (o.size !== old.size) resize();
        else if (o.colour !== old.colour || o.glass !== old.glass) sprites();
        draw();
      },
      destroy: function () {
        alive = false; cancelAnimationFrame(raf);
        removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVis);
        el.innerHTML = ''; el.classList.remove('snr'); el.style.removeProperty('--snr-k');
      }
    };
  }

  g.csod = g.csod || {};
  g.csod.mountStepRepeat = mountStepRepeat;
})(window);
