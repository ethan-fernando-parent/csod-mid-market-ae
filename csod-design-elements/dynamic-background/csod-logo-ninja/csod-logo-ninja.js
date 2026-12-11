/* csod-logo-ninja: the logomark-field background, rebuilt.

   Kept from logomark-field (v8): the warm off-white base, the soft peach / blush / lilac
   palette at transparent, blurred opacity, the seeded Park-Miller PRNG (seed 11) and logomarks
   that rise slowly up the page like bubbles.

   Changed:
   - Background: the colour blobs are metaballs. They wander across the whole background on
     slow Lissajous paths (50-95 s), and where they meet they merge with a gooey neck. They
     are drawn to a small canvas, scaled up and blurred, so the edges stay soft and transparent.
   - Logos: each logomark is 3D (front face, extruded edge, back face, so it never reads
     mirrored). It turns continuously inside a liquid-glass bubble, at one consistent opacity.
   - Motion: bubbles never overlap. They collide and bounce off each other elastically, drift
     back to a slow upward flow with a gentle sway, and re-enter from the bottom.
   - Light: every bubble has a fixed specular highlight, a glint and a slowly turning
     iridescent rim (refraction); a soft band of light sweeps the page every 24 s.

   The logomark path is verbatim from branded-assets/logo/cornerstone-logomark.svg (#FA4616).

   Usage (the host must be a positioned box, e.g. position:fixed; inset:0):
     <div id="bg" style="position:fixed;inset:0;z-index:0" aria-hidden="true"></div>
     <script src="csod-logo-ninja.js"></script>
     <script>const bg = csod.mountLogoNinja(document.getElementById('bg'), { count: 12 });</script>
   Returns { destroy }. prefers-reduced-motion: one still frame, nothing moves.
*/
(function (g) {
  var MARK = 'M145.6,84.4c-5.4,35.1-35.7,62.1-72.4,62.1C32.8,146.4,0,113.7,0,73.2S32.8,0,73.2,0c36.6,0,67,26.9,72.4,62.1c-7.5,6-16.9,9.5-27.2,9.5c-24,0-43.6-19.1-43.6-42.9c0-0.4,0-2.3-1.6-2.3s-1.6,2-1.6,2.3c0,23-18.9,42.9-42.9,42.9c-0.3,0-2.2-0.1-2.2,1.6c0,1.7,2,1.6,2.2,1.6c23.1,0,42.9,19.1,42.9,42.9c0,0.4,0.2,2.3,1.6,2.3s1.6-1.7,1.6-2.3c0-23.5,19.4-42.9,43.6-42.9C128.5,74.8,138.1,78.4,145.6,84.4z';
  var EDGE = ['#E23D12', '#D3380F', '#C4330D', '#D3380F', '#E23D12']; /* extrusion: darker orange toward the middle */

  /* metaball palette: v8 blob colours plus two warmer oranges [r, g, b, radius factor] */
  var BALLS = [
    [255, 214, 199, .34], [255, 231, 221, .30], [239, 228, 251, .26],
    [255, 181, 154, .24], [255, 138, 99, .17], [250, 70, 22, .11], [255, 214, 199, .22]
  ];
  var SCALE = 6, PAD = 60;
  var smooth = function (a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

  function markSVG(cls, fill, z) {
    return '<svg class="' + cls + '" viewBox="0 0 145.6 146.4" aria-hidden="true" focusable="false" style="transform:' +
      (cls === 'ln-back' ? 'rotateY(180deg) ' : '') + 'translateZ(' + z + 'px)"><path fill="' + fill + '" d="' + MARK + '"/></svg>';
  }

  function mountLogoNinja(el, opts) {
    opts = opts || {};
    var seed = opts.seed || 11;
    var rnd = function () { return (seed = seed * 16807 % 2147483647) / 2147483647; };
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    el.classList.add('ln');
    el.innerHTML = '<canvas class="ln-goo"></canvas><div class="ln-sheen"></div><div class="ln-bubs"></div>';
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

    /* bubbles */
    var bubs = [];
    var build = function () {
      layer.innerHTML = ''; bubs = [];
      var s = Math.max(.7, Math.min(1.2, Math.min(W, H) / 760));
      var count = opts.count || Math.round(Math.max(7, Math.min(16, W * H / 95000)));
      for (var i = 0; i < count; i++) {
        var R = (22 + rnd() * rnd() * 30) * s, D = 2 * R, ms = D * .5, z = Math.max(2, ms * .06);
        var edges = '';
        for (var e = 0; e < EDGE.length; e++) edges += markSVG('ln-e', EDGE[e], (z - (2 * z) * (e + 1) / (EDGE.length + 1)).toFixed(2));
        var node = document.createElement('div');
        node.className = 'ln-bub';
        node.style.cssText = 'width:' + D + 'px;height:' + D + 'px';
        node.innerHTML = '<div class="ln-orb"><span class="ln-iris" style="animation-duration:' + (12 + rnd() * 10).toFixed(1) + 's"></span>' +
          '<span class="ln-m3"><span class="ln-spin" style="--ms:' + ms + 'px;--tilt:' + ((rnd() - .5) * 30).toFixed(0) + 'deg;animation-duration:' + (10 + rnd() * 8).toFixed(1) + 's;animation-delay:' + (-rnd() * 18).toFixed(1) + 's;animation-direction:' + (rnd() < .5 ? 'reverse' : 'normal') + '">' +
          markSVG('ln-back', '#FA4616', z) + edges + markSVG('ln-front', '#FA4616', z) + '</span></span>' +
          '<span class="ln-spec"></span><span class="ln-glint"></span></div>';
        layer.appendChild(node);
        var b = { el: node, r: R, m: R * R, vx: 0, vy: 0, ph: rnd() * 6.3, sw: 2 * Math.PI / (9 + rnd() * 8), sa: 5 + rnd() * 9, x: 0, y: 0 };
        b.rise = -(9 + 9 * (1 - (R / s - 22) / 30)); /* smaller bubbles rise a little faster */
        place(b, 0, H);
        b.vy = b.rise;
        bubs.push(b);
      }
      bubs.forEach(paint);
    };
    /* drop a bubble somewhere in the band [y0, y1] where it touches no other */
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
      /* collisions: push overlapping bubbles apart by mass, then exchange momentum along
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
      for (i = 0; i < n; i++) paint(bubs[i]);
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
    if (!reduce) raf = requestAnimationFrame(loop);

    return {
      destroy: function () {
        alive = false; cancelAnimationFrame(raf);
        removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVis);
        el.innerHTML = ''; el.classList.remove('ln');
      }
    };
  }

  g.csod = g.csod || {};
  g.csod.mountLogoNinja = mountLogoNinja;
})(window);
