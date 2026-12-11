/* csod-logo-ninja: the logomark-field background, rebuilt.

   Kept from logomark-field (v8): the warm off-white base, the soft peach / blush / lilac
   palette at transparent, blurred opacity, the seeded Park-Miller PRNG (seed 11) and logomarks
   that rise slowly up the page like bubbles.

   Changed:
   - Background: the colour blobs are metaballs. They wander across the whole background on
     slow Lissajous paths (50-95 s), and where they meet they merge with a gooey neck. They
     are drawn to a small canvas, scaled up and blurred, so the edges stay soft and transparent.
   - Logos: each logomark is a 3D piece of liquid glass, with no bubble around it. Its body
     is clear with a light orange tint, and it refracts what is behind it (backdrop blur +
     saturate). It has a bevelled rim (white top-left, warm bottom-right), an inner shadow,
     a specular highlight and a glass edge you see as it turns. Every logo has the same
     opacity. There are more of them than in v1 (10-22, by screen area).
   - Hover: point at a logo and it eases round to face you, swells slightly and splits the
     light. A rainbow dispersion band and a hot specular follow the pointer, and the
     refraction behind it sharpens. Hover is hit-tested from window pointer events, so the
     background never blocks clicks on the page above it.
   - Motion: logos never overlap. They collide and bounce off each other elastically, drift
     back to a slow upward flow with a gentle sway, and re-enter from the bottom.
   - Light: a soft band of light sweeps the whole page every 24 s.

   The logomark path is verbatim from branded-assets/logo/cornerstone-logomark.svg (#FA4616).

   Usage (the host must be a positioned box, e.g. position:fixed; inset:0):
     <div id="bg" style="position:fixed;inset:0;z-index:0" aria-hidden="true"></div>
     <script src="csod-logo-ninja.js"></script>
     <script>const bg = csod.mountLogoNinja(document.getElementById('bg'), { count: 16 });</script>
   Returns { destroy }. prefers-reduced-motion: one still frame, nothing moves.
*/
(function (g) {
  var MARK = 'M145.6,84.4c-5.4,35.1-35.7,62.1-72.4,62.1C32.8,146.4,0,113.7,0,73.2S32.8,0,73.2,0c36.6,0,67,26.9,72.4,62.1c-7.5,6-16.9,9.5-27.2,9.5c-24,0-43.6-19.1-43.6-42.9c0-0.4,0-2.3-1.6-2.3s-1.6,2-1.6,2.3c0,23-18.9,42.9-42.9,42.9c-0.3,0-2.2-0.1-2.2,1.6c0,1.7,2,1.6,2.2,1.6c23.1,0,42.9,19.1,42.9,42.9c0,0.4,0.2,2.3,1.6,2.3s1.6-1.7,1.6-2.3c0-23.5,19.4-42.9,43.6-42.9C128.5,74.8,138.1,78.4,145.6,84.4z';
  var EDGES = 4; /* glass thickness layers between the front and back faces */
  /* metaball palette: v8 blob colours plus two warmer oranges [r, g, b, radius factor] */
  var BALLS = [
    [255, 214, 199, .34], [255, 231, 221, .30], [239, 228, 251, .26],
    [255, 181, 154, .24], [255, 138, 99, .17], [250, 70, 22, .11], [255, 214, 199, .22]
  ];
  var SCALE = 6, PAD = 60;
  var smooth = function (a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

  /* shared defs: glass body tint, bevel rim, highlight and the mark as a clip path */
  var DEFS = '<svg class="ln-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="ln-g-body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".45" stop-color="#FFD6C7" stop-opacity=".16"/><stop offset="1" stop-color="#FA4616" stop-opacity=".22"/></linearGradient>' +
    '<linearGradient id="ln-g-rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".42" stop-color="#fff" stop-opacity=".12"/><stop offset=".7" stop-color="#FFB59A" stop-opacity=".2"/><stop offset="1" stop-color="#FF8A63" stop-opacity=".75"/></linearGradient>' +
    '<radialGradient id="ln-g-spec"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
    '<clipPath id="ln-clip"><path d="' + MARK + '"/></clipPath></defs></svg>';
  /* one glass face: tinted body, bevel (stroke clipped inside the shape), warm inner shadow,
     highlight, and a crisp hairline outline */
  var FACE = '<svg viewBox="0 0 145.6 146.4" aria-hidden="true" focusable="false">' +
    '<path d="' + MARK + '" fill="url(#ln-g-body)"/>' +
    '<g clip-path="url(#ln-clip)">' +
      '<path d="' + MARK + '" fill="none" stroke="url(#ln-g-rim)" stroke-width="9"/>' +
      '<path d="' + MARK + '" fill="none" stroke="#FA4616" stroke-opacity=".28" stroke-width="3" transform="translate(2.5,3)"/>' +
      '<ellipse cx="50" cy="36" rx="36" ry="15" fill="url(#ln-g-spec)" transform="rotate(-30 50 36)"/>' +
      '<ellipse cx="108" cy="118" rx="12" ry="5" fill="url(#ln-g-spec)" opacity=".7" transform="rotate(-30 108 118)"/>' +
    '</g>' +
    '<path d="' + MARK + '" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width=".9"/></svg>';
  var EDGE = '<svg viewBox="0 0 145.6 146.4" aria-hidden="true" focusable="false"><path d="' + MARK + '" fill="#FFD6C7" fill-opacity=".05" stroke="#FF8A63" stroke-opacity=".28" stroke-width="1.4"/></svg>';
  var MASK = 'url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 145.6 146.4"><path d="' + MARK + '"/></svg>') + '")';

  function mountLogoNinja(el, opts) {
    opts = opts || {};
    var seed = opts.seed || 11;
    var rnd = function () { return (seed = seed * 16807 % 2147483647) / 2147483647; };
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    el.classList.add('ln');
    el.innerHTML = DEFS + '<canvas class="ln-goo"></canvas><div class="ln-sheen"></div><div class="ln-bubs"></div>';
    el.style.setProperty('--ln-mask', MASK);
    var cv = el.querySelector('.ln-goo'), cx = cv.getContext('2d'), layer = el.querySelector('.ln-bubs');
    var W = 0, H = 0, img = null, raf = 0, last = 0, t = 0, frame = 0, alive = true;

    var balls = BALLS.map(function (b) {
      return { c: b, rf: b[3], fx: 2 * Math.PI / (50 + rnd() * 45), fy: 2 * Math.PI / (55 + rnd() * 40), px: rnd() * 6.3, py: rnd() * 6.3 };
    });

    var sizeCanvas = function () {
      W = el.clientWidth; H = el.clientHeight;
      cv.width = Math.ceil((W + PAD * 2) / SCALE); cv.height = Math.ceil((H + PAD * 2) / SCALE);
      img = cx.createImageData(cv.width, cv.height);
    };

    /* metaball field: f = sum(r^2 / d^2). Colour is the weighted mix of the balls; alpha
       rises softly with f and steeply past ~1, which is what makes blobs merge like goo
       while their outer edges stay transparent */
    var drawGoo = function () {
      var cw = cv.width, ch = cv.height, d = img.data, m = Math.min(cw, ch), n = balls.length, i, x, y, k;
      var bx = [], by = [], rr = [];
      for (i = 0; i < n; i++) {
        var b = balls[i];
        bx[i] = cw * (.5 + .56 * Math.sin(t * b.fx + b.px));
        by[i] = ch * (.5 + .56 * Math.sin(t * b.fy + b.py));
        rr[i] = (b.rf * m) * (b.rf * m);
      }
      for (y = 0, k = 0; y < ch; y++) {
        for (x = 0; x < cw; x++, k += 4) {
          var f = 0, r = 0, gg = 0, bb = 0;
          for (i = 0; i < n; i++) {
            var dx = x - bx[i], dy = y - by[i], w = rr[i] / (dx * dx + dy * dy + 1);
            f += w; r += w * balls[i].c[0]; gg += w * balls[i].c[1]; bb += w * balls[i].c[2];
          }
          var a = .16 * (f > 1 ? 1 : f) + .5 * smooth(.7, 1.45, f);
          d[k] = r / f; d[k + 1] = gg / f; d[k + 2] = bb / f; d[k + 3] = a * 255;
        }
      }
      cx.putImageData(img, 0, 0);
    };

    /* glass logos */
    var bubs = [];
    var build = function () {
      layer.innerHTML = ''; bubs = [];
      var s = Math.max(.7, Math.min(1.2, Math.min(W, H) / 760));
      var count = opts.count || Math.round(Math.max(10, Math.min(22, W * H / 62000)));
      for (var i = 0; i < count; i++) {
        var R = (18 + rnd() * rnd() * 34) * s, D = 2 * R, z = Math.max(2.5, D * .07);
        var edges = '';
        for (var e = 0; e < EDGES; e++) edges += '<span class="ln-e" style="transform:translateZ(' + (z - 2 * z * (e + 1) / (EDGES + 1)).toFixed(2) + 'px)">' + EDGE + '</span>';
        var node = document.createElement('div');
        node.className = 'ln-bub';
        node.style.cssText = 'width:' + D + 'px;height:' + D + 'px';
        node.innerHTML = '<div class="ln-hov"><div class="ln-m3"><div class="ln-spin">' +
          '<span class="ln-face ln-back" style="transform:rotateY(180deg) translateZ(' + z + 'px)">' + FACE + '</span>' + edges +
          '<span class="ln-face ln-front" style="transform:translateZ(' + z + 'px)"><span class="ln-refr"></span>' + FACE + '<span class="ln-disp"></span></span>' +
          '</div></div></div>';
        layer.appendChild(node);
        var b = { el: node, spin: node.querySelector('.ln-spin'), r: R * .96, m: R * R, vx: 0, vy: 0, ph: rnd() * 6.3, sw: 2 * Math.PI / (9 + rnd() * 8), sa: 5 + rnd() * 9, x: 0, y: 0,
          ang: rnd() * 360, spd: (20 + rnd() * 16) * (rnd() < .5 ? -1 : 1), tilt: (rnd() - .5) * 28, hot: false };
        b.rise = -(9 + 9 * (1 - (R / s - 18) / 34)); /* smaller logos rise a little faster */
        place(b, 0, H);
        b.vy = b.rise;
        bubs.push(b);
      }
      bubs.forEach(paint);
      bubs.forEach(turn);
    };
    var turn = function (b) { b.spin.style.transform = 'rotateX(' + b.tilt.toFixed(1) + 'deg) rotateY(' + b.ang.toFixed(1) + 'deg)'; };

    /* hover: hit-test the pointer against each logo's circle */
    var mx = -1e4, my = -1e4;
    var onMove = function (e) { var r = el.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    var onLeave = function () { mx = my = -1e4; };
    var hover = function (b) {
      var dx = mx - b.x, dy = my - b.y, hot = dx * dx + dy * dy < b.r * b.r * 1.1;
      if (hot !== b.hot) { b.hot = hot; b.el.classList.toggle('is-hot', hot); }
      if (hot) {
        b.el.style.setProperty('--mx', (50 + 50 * dx / b.r).toFixed(1) + '%');
        b.el.style.setProperty('--my', (50 + 50 * dy / b.r).toFixed(1) + '%');
        b.el.style.setProperty('--ang', (Math.atan2(dy, dx) * 57.3 + 90).toFixed(0) + 'deg');
      }
    };
    /* drop a logo somewhere in the band [y0, y1] where it touches no other */
    var place = function (b, y0, y1) {
      for (var tries = 0; tries < 60; tries++) {
        b.x = b.r + rnd() * Math.max(1, W - 2 * b.r);
        b.y = y0 + b.r + rnd() * Math.max(1, y1 - y0 - 2 * b.r);
        var ok = true;
        for (var j = 0; j < bubs.length; j++) {
          var o = bubs[j]; if (o === b) continue;
          var dx = o.x - b.x, dy = o.y - b.y, md = o.r + b.r + 6;
          if (dx * dx + dy * dy < md * md) { ok = false; break; }
        }
        if (ok) return;
      }
    };
    var paint = function (b) { b.el.style.transform = 'translate3d(' + (b.x - b.r).toFixed(1) + 'px,' + (b.y - b.r).toFixed(1) + 'px,0)'; };

    var step = function (dt) {
      var i, j, n = bubs.length;
      for (i = 0; i < n; i++) {
        var b = bubs[i];
        var tx = Math.sin(t * b.sw + b.ph) * b.sa;
        b.vx += (tx - b.vx) * .5 * dt; b.vy += (b.rise - b.vy) * .5 * dt;
        b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x - b.r < 0) { b.x = b.r; b.vx = Math.abs(b.vx); }
        if (b.x + b.r > W) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
        if (b.y + b.r < -8) { place(b, H + 8, H + 8 + 4 * b.r); b.vx = 0; b.vy = b.rise; }
      }
      /* collisions: push overlapping logos apart by mass, then exchange momentum along
         the contact normal (restitution .92), so they visibly bounce instead of passing */
      for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
        var a = bubs[i], c = bubs[j], dx = c.x - a.x, dy = c.y - a.y, rs = a.r + c.r, d2 = dx * dx + dy * dy;
        if (d2 >= rs * rs || d2 === 0) continue;
        var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, ov = rs - d, im = 1 / a.m + 1 / c.m;
        a.x -= nx * ov * (1 / a.m) / im; a.y -= ny * ov * (1 / a.m) / im;
        c.x += nx * ov * (1 / c.m) / im; c.y += ny * ov * (1 / c.m) / im;
        var vr = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny;
        if (vr < 0) {
          var jimp = -(1.92) * vr / im;
          a.vx -= jimp * nx / a.m; a.vy -= jimp * ny / a.m;
          c.vx += jimp * nx / c.m; c.vy += jimp * ny / c.m;
        }
      }
      for (i = 0; i < n; i++) {
        var q = bubs[i];
        hover(q);
        if (q.hot) { var face = Math.round(q.ang / 180) * 180; q.ang += (face - q.ang) * Math.min(1, dt * 5); q.tilt += (0 - q.tilt) * Math.min(1, dt * 5); }
        else q.ang += q.spd * dt;
        paint(q); turn(q);
      }
    };

    var loop = function (now) {
      if (!alive) return;
      var dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; t += dt;
      step(dt);
      if ((frame++ & 1) === 0) drawGoo(); /* the field is soft, 30 fps is plenty */
      raf = requestAnimationFrame(loop);
    };
    var onVis = function () { last = 0; };
    var onResize = function () { sizeCanvas(); drawGoo(); bubs.forEach(function (b) { b.x = Math.min(Math.max(b.r, b.x), W - b.r); paint(b); }); };

    sizeCanvas();
    t = rnd() * 40;
    drawGoo();
    build();
    addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    if (!reduce) raf = requestAnimationFrame(loop);

    return {
      destroy: function () {
        alive = false; cancelAnimationFrame(raf);
        removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVis);
        removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerleave', onLeave);
        el.innerHTML = ''; el.classList.remove('ln');
      }
    };
  }

  g.csod = g.csod || {};
  g.csod.mountLogoNinja = mountLogoNinja;
})(window);
