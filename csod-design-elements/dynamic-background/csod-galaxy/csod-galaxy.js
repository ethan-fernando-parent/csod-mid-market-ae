/* csod-galaxy (v3, "dichroic wave"): hyper-real glass ribbons of fine lines twist across a
   white-to-light-lilac gradient, after the ref-01 wave, in the csod-galaxy-rainbow-bridge
   colours. Glimmers travel inside the ribbons along their lines: each is the Cornerstone
   logomark, glowing in the colour the ribbon reflects where it is. The logomark also sits as
   a white watermark in the bottom-right corner.

   Colours from the rainbow-bridge reference:
     ribbons #F3B1B6 #F899AA #ED8D9E #E4767C #F07452 #FD9273 #F86232
     lines   #D00D7D #EC348F #D93CA5 #FF7D31 #FFAF4C #FFBD1F #F86270
     sky     #FFFFFF to #EDC8FF (light lilac)

   How the glass reads as real:
     - Fresnel: the sheet is filled band by band between its lines, clearer in the middle
       and denser toward the edges, so twists look like thick glass seen edge-on;
     - dichroic: colour drifts along each ribbon and shifts across its width;
     - specular: a white highlight blooms where the surface turns toward the light;
     - bloom: a soft blurred glow of the ribbons sits underneath.

   Usage (the host must be a positioned box, e.g. position:fixed; inset:0):
     <div id="bg" style="position:fixed;inset:0;z-index:0" aria-hidden="true"></div>
     <script src="csod-galaxy.js"></script>
     <script>const bg = csod.mountGalaxy(document.getElementById('bg'), { ... });</script>

   Options (defaults in DEF below):
     background  bgIntensity (lilac strength, 0 = white), bgAngle (gradient direction, deg)
     design      waves (ribbon count), strands (lines per ribbon), amplitude, thickness,
                 waveY (vertical centre, 0 top to 1 bottom), waveSpeed, waveOpacity,
                 shimmer (dichroic colour drift), sheen (specular highlight), bloom (glow)
     animation   glimmerRate (a minute), glimmerShine (glow), glimmerSize (px),
                 glimmerSpeed, glimmerTrail, glints (small logomarks riding the edges)
     logo        logo (show the watermark), logoSize (px), logoOpacity, logoMargin (px)
     seed
   Returns { set(opts), destroy }. prefers-reduced-motion: one still frame.
*/
(function (g) {
  var DEF = { /* approved spec */
    bgIntensity: .7, bgAngle: 135,
    waves: 3, strands: 40, amplitude: 1.15, thickness: 2, waveY: .55, waveOpacity: .3, waveSpeed: .45, shimmer: 2, sheen: 2, bloom: .4,
    glimmerRate: 4, glimmerShine: 1, glimmerSize: 22, glimmerSpeed: .65, glimmerTrail: 2.5, glints: .6,
    logo: true, logoSize: 56, logoOpacity: .92, logoMargin: 32,
    seed: 11
  };
  /* each ribbon's dichroic run of colours, left to right; the run tiles so it can drift */
  var RIB = [
    ['#F3B1B6', '#EC348F', '#D00D7D', '#FF7D31', '#FFBD1F', '#F899AA'],
    ['#F899AA', '#D93CA5', '#F86232', '#FFAF4C', '#FD9273', '#ED8D9E'],
    ['#ED8D9E', '#F07452', '#FFBD1F', '#EC348F', '#D9B8E8', '#F3B1B6'],
    ['#D9B8E8', '#E4767C', '#FFAF4C', '#D93CA5', '#F86270', '#F3B1B6']
  ];
  var LILAC = [237, 200, 255], WHITE = [255, 255, 255];
  var LOGO = 'M145.6,84.4c-5.4,35.1-35.7,62.1-72.4,62.1C32.8,146.4,0,113.7,0,73.2S32.8,0,73.2,0c36.6,0,67,26.9,72.4,62.1c-7.5,6-16.9,9.5-27.2,9.5c-24,0-43.6-19.1-43.6-42.9c0-0.4,0-2.3-1.6-2.3s-1.6,2-1.6,2.3c0,23-18.9,42.9-42.9,42.9c-0.3,0-2.2-0.1-2.2,1.6c0,1.7,2,1.6,2.2,1.6c23.1,0,42.9,19.1,42.9,42.9c0,0.4,0.2,2.3,1.6,2.3s1.6-1.7,1.6-2.3c0-23.5,19.4-42.9,43.6-42.9C128.5,74.8,138.1,78.4,145.6,84.4z';
  var MARK = typeof Path2D !== 'undefined' ? new Path2D(LOGO) : null;

  function rgb(h) { var n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + Math.max(0, Math.min(1, a)).toFixed(3) + ')'; }
  function mix(a, b, k) { return [0, 1, 2].map(function (i) { return Math.max(0, Math.min(255, Math.round(a[i] + (b[i] - a[i]) * k))); }); }

  function mountGalaxy(el, opts) {
    var o = {}, k;
    for (k in DEF) o[k] = DEF[k];
    for (k in opts || {}) if (opts[k] !== undefined) o[k] = opts[k];
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    el.classList.add('gx');
    el.innerHTML = '<canvas class="gx-c"></canvas><svg class="gx-logo" viewBox="0 0 145.6 146.4" aria-hidden="true"><path fill="#FFFFFF" d="' + LOGO + '"/></svg>';
    var cv = el.querySelector('canvas'), cx = cv.getContext('2d'), logo = el.querySelector('.gx-logo');
    var bc = document.createElement('canvas'), bx = bc.getContext('2d'), BS = 6; /* bloom buffer at 1/6 size */
    var W = 0, H = 0, dpr = 1, raf = 0, last = 0, t = 0, alive = true;
    var ribbons = [], glims = [], dust = [], nextGlim = .6, rnd;

    function seedRng() { var s = o.seed || 11; rnd = function () { return (s = s * 16807 % 2147483647) / 2147483647; }; }

    /* ribbons share one rising wave, each a little out of step, so they flow together; a
       signed half-width passes through zero where a ribbon twists */
    function build() {
      seedRng();
      ribbons = [];
      var f = 1.1 + rnd() * .15, p = rnd() * 6.28, fb = 2.2 + rnd() * .4, pb = rnd() * 6.28;
      for (var i = 0; i < 4; i++) ribbons.push({
        f1: f + (rnd() - .5) * .12, p1: p + i * .55, f1b: fb, p1b: pb + i * .8,
        f2: .75 + rnd() * .4, p2: rnd() * 6.28, off: (i - 1.5) * .035,
        w: .8 + rnd() * .45, sp: .9 + rnd() * .2, pal: RIB[i].map(rgb), g: [rnd(), rnd(), rnd()]
      });
    }

    function sky() {
      var lil = mix(WHITE, LILAC, o.bgIntensity), mid = mix(WHITE, LILAC, o.bgIntensity * .45);
      el.style.background = 'linear-gradient(' + o.bgAngle + 'deg,#FFFFFF 0%,' + rgba(mid, 1) + ' 45%,' + rgba(lil, 1) + ' 100%)';
    }
    function mark() {
      logo.style.display = o.logo ? '' : 'none';
      logo.style.width = o.logoSize + 'px'; logo.style.height = o.logoSize * 146.4 / 145.6 + 'px';
      logo.style.right = logo.style.bottom = o.logoMargin + 'px';
      logo.style.opacity = o.logoOpacity;
    }
    function size() {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = el.clientWidth; H = el.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      bc.width = Math.max(1, Math.round(W / BS)); bc.height = Math.max(1, Math.round(H / BS));
      if (reduce) draw(0);
    }

    function centre(r, x) {
      var u = x / W, A = H * .15 * o.amplitude, s = t * .32 * o.waveSpeed * r.sp;
      return H * (o.waveY + r.off) - (u - .5) * H * .3
        + A * Math.sin(u * 6.28 * r.f1 + r.p1 + s)
        + A * .3 * Math.sin(u * 6.28 * r.f1b + r.p1b - s * .7);
    }
    function half(r, x) { return H * .085 * o.thickness * r.w * Math.sin(x / W * 6.28 * r.f2 + r.p2 + t * .26 * o.waveSpeed * r.sp); }
    /* a line inside the ribbon: s in -1..1 across the width (bunched toward the edges), j its index */
    function wob(r, j, x) { return H * .006 * Math.sin(j * .9 + r.p1) * Math.sin(x / W * 9 + j + t * .2); }
    function lineY(r, s, j, x) { return centre(r, x) + half(r, x) * s + wob(r, j, x); }

    /* the dichroic colour: a run that tiles along x, drifts with shimmer, shifts across the width */
    function drift(shift) { return ((t * .03 * o.shimmer + shift) % 1 + 1) % 1; }
    function grad(r, shift, alpha) {
      var d = drift(shift), x0 = -W * d, gr = cx.createLinearGradient(x0, 0, x0 + W * 2, 0), n = r.pal.length;
      for (var i = 0; i <= n * 2; i++) gr.addColorStop(i / (n * 2), rgba(r.pal[i % n], alpha));
      return gr;
    }
    function colourAt(r, shift, x) {
      var n = r.pal.length, q = ((x / W + drift(shift)) / 2) * n * 2, i = Math.floor(q), f = q - i;
      return mix(r.pal[((i % n) + n) % n], r.pal[(((i + 1) % n) + n) % n], f);
    }

    function ribbon(r, ri) {
      var step = Math.max(5, W / 220), xs = [], cs = [], hs = [], x, i, j, n, base = ri * .17;
      for (x = -step; x <= W + step; x += step) { xs.push(x); cs.push(centre(r, x)); hs.push(half(r, x)); }
      n = xs.length;
      var op = o.waveOpacity, S = Math.max(4, Math.round(o.strands)), ys = [];
      for (j = 0; j < S; j++) {
        var s = Math.sin((j / (S - 1) * 2 - 1) * Math.PI / 2), row = [];
        for (i = 0; i < n; i++) row.push(cs[i] + hs[i] * s + wob(r, j, xs[i]));
        ys.push({ s: s, y: row });
      }
      /* Fresnel bands between neighbouring lines: clear in the middle, dense at the edges */
      for (j = 0; j < S - 1; j++) {
        var a = ys[j], b = ys[j + 1], m = (Math.abs(a.s) + Math.abs(b.s)) / 2;
        cx.beginPath();
        for (i = 0; i < n; i++) cx[i ? 'lineTo' : 'moveTo'](xs[i], a.y[i]);
        for (i = n - 1; i >= 0; i--) cx.lineTo(xs[i], b.y[i]);
        cx.closePath();
        cx.fillStyle = grad(r, base + (a.s + b.s) * .06, (.05 + .3 * m * m * m) * op);
        cx.fill();
      }
      /* the lines, each shifted in colour across the width */
      for (j = 0; j < S; j++) {
        var L = ys[j], edge = j === 0 || j === S - 1;
        cx.beginPath();
        for (i = 0; i < n; i++) cx[i ? 'lineTo' : 'moveTo'](xs[i], L.y[i]);
        cx.strokeStyle = grad(r, base + L.s * .12, (edge ? .95 : .2 + .45 * Math.abs(L.s)) * op);
        cx.lineWidth = edge ? 1.8 : .55;
        cx.stroke();
      }
      /* specular: where the width changes fastest the surface faces the light */
      if (o.sheen > 0) {
        var hy = function (i) { return cs[i] + hs[i] * -.35; };
        var norm = H * .085 * o.thickness * r.w * 6.28 * r.f2 / W || 1;
        cx.lineCap = 'round';
        for (i = 0; i < n - 1; i++) {
          var dh = (hs[i + 1] - hs[i]) / step / norm;
          var sp = Math.pow(Math.max(0, dh), 4) * o.sheen * op;
          if (sp < .02) continue;
          cx.strokeStyle = 'rgba(255,255,255,' + Math.min(.5, sp * .35).toFixed(3) + ')';
          cx.lineWidth = Math.max(2, Math.abs(hs[i]) * .5);
          cx.beginPath(); cx.moveTo(xs[i], hy(i)); cx.lineTo(xs[i + 1], hy(i + 1)); cx.stroke();
          cx.strokeStyle = 'rgba(255,255,255,' + Math.min(.95, sp * .9).toFixed(3) + ')';
          cx.lineWidth = 1.2;
          cx.beginPath(); cx.moveTo(xs[i], hy(i)); cx.lineTo(xs[i + 1], hy(i + 1)); cx.stroke();
        }
        cx.lineCap = 'butt';
      }
      /* glassy rim along one edge */
      cx.beginPath();
      for (i = 0; i < n; i++) cx[i ? 'lineTo' : 'moveTo'](xs[i], cs[i] - hs[i] * .93);
      cx.strokeStyle = 'rgba(255,255,255,' + (.6 * op).toFixed(3) + ')'; cx.lineWidth = 1.4; cx.stroke();
    }

    /* soft glow of all the sheets, drawn small and stretched so it blurs */
    function bloom(N) {
      if (o.bloom <= 0) return;
      bx.setTransform(1 / BS, 0, 0, 1 / BS, 0, 0);
      bx.clearRect(0, 0, W, H);
      var step = Math.max(12, W / 80), xs = [], x, i;
      for (x = -step; x <= W + step; x += step) xs.push(x);
      for (var ri = 0; ri < N; ri++) {
        var r = ribbons[ri];
        bx.beginPath();
        for (i = 0; i < xs.length; i++) bx[i ? 'lineTo' : 'moveTo'](xs[i], centre(r, xs[i]) - Math.abs(half(r, xs[i])) - H * .02);
        for (i = xs.length - 1; i >= 0; i--) bx.lineTo(xs[i], centre(r, xs[i]) + Math.abs(half(r, xs[i])) + H * .02);
        bx.closePath();
        var d = drift(ri * .17), x0 = -W * d, gr = bx.createLinearGradient(x0, 0, x0 + W * 2, 0), n = r.pal.length;
        for (var s = 0; s <= n * 2; s++) gr.addColorStop(s / (n * 2), rgba(r.pal[s % n], .55));
        bx.fillStyle = gr; bx.fill();
      }
      cx.save();
      cx.globalAlpha = Math.min(1, .6 * o.bloom * o.waveOpacity);
      cx.filter = 'blur(' + Math.round(H * .03) + 'px)';
      cx.imageSmoothingEnabled = true;
      cx.drawImage(bc, 0, 0, W, H);
      cx.restore();
    }

    /* a glowing logomark: halo, coloured glow, then a bright face */
    function logomark(x, y, sz, col, glow, a, rot) {
      if (!MARK || sz <= .5 || a <= 0) return;
      var hg = cx.createRadialGradient(x, y, 0, x, y, sz * 1.8);
      hg.addColorStop(0, rgba(col, .45 * a * Math.min(1.5, glow)));
      hg.addColorStop(1, rgba(col, 0));
      cx.fillStyle = hg; cx.beginPath(); cx.arc(x, y, sz * 1.8, 0, 6.29); cx.fill();
      cx.save();
      cx.translate(x, y); cx.rotate(rot || 0); cx.scale(sz / 146, sz / 146); cx.translate(-72.8, -73.2);
      cx.globalAlpha = Math.min(1, a);
      cx.shadowColor = rgba(col, 1); cx.shadowBlur = Math.max(0, sz * 1.2 * glow) * dpr;
      cx.fillStyle = rgba(mix(col, WHITE, .12 + .3 * Math.min(1, glow)), 1);
      cx.fill(MARK);
      if (glow > .5) cx.fill(MARK);
      cx.shadowBlur = 0;
      cx.fillStyle = 'rgba(255,255,255,' + (.22 * Math.min(1, glow)).toFixed(3) + ')';
      cx.fill(MARK);
      cx.restore();
    }

    /* glimmers: travel along one line of a ribbon, leave a glowing trail, and flash the
       logomark in the ribbon's local colour */
    function spawn(N, frozen) {
      var ri = Math.floor(rnd() * N), S = Math.max(4, Math.round(o.strands)), j = Math.floor(rnd() * S);
      glims.push({
        ri: ri, j: j, s: Math.sin((j / (S - 1) * 2 - 1) * Math.PI / 2),
        x: frozen ? W * .55 : -W * .05 + rnd() * W * .5, v: W * (.12 + rnd() * .08) * o.glimmerSpeed,
        age: frozen ? 1.2 : 0, life: 3.2 + rnd() * 2.2, ph: frozen ? 1.57 - 1.2 * 4.2 : rnd() * 6.28
      });
    }
    function glimmer(m, dt) {
      m.age += dt; m.x += m.v * dt;
      var r = ribbons[m.ri]; if (!r) return false;
      var p = m.age / m.life, fade = p < .12 ? p / .12 : p > .75 ? Math.max(0, (1 - p) / .25) : 1;
      var col = colourAt(r, m.ri * .17 + m.s * .12, m.x), y = lineY(r, m.s, m.j, m.x);
      /* trail along the line */
      var L = W * .16 * o.glimmerTrail, x0 = m.x - L, steps = 24;
      if (L > 2) {
        var tg = cx.createLinearGradient(x0, 0, m.x, 0);
        tg.addColorStop(0, rgba(col, 0)); tg.addColorStop(.7, rgba(col, .55 * fade)); tg.addColorStop(1, rgba(mix(col, WHITE, .6), .95 * fade));
        cx.beginPath();
        for (var i = 0; i <= steps; i++) { var tx = x0 + L * i / steps; cx[i ? 'lineTo' : 'moveTo'](tx, lineY(r, m.s, m.j, tx)); }
        cx.lineCap = 'round';
        cx.save(); cx.shadowColor = rgba(col, .9 * fade); cx.shadowBlur = 10 * o.glimmerShine * dpr;
        cx.strokeStyle = tg; cx.lineWidth = 3.2; cx.stroke(); cx.restore();
        var wg = cx.createLinearGradient(x0 + L * .4, 0, m.x, 0);
        wg.addColorStop(0, 'rgba(255,255,255,0)'); wg.addColorStop(1, 'rgba(255,255,255,' + (.9 * fade).toFixed(3) + ')');
        cx.strokeStyle = wg; cx.lineWidth = 1.2; cx.stroke(); cx.lineCap = 'butt';
      }
      /* the glimmer: soft pulse with a sharp flash now and then */
      var flash = Math.pow(.5 + .5 * Math.sin(m.age * 4.2 + m.ph), 6), glow = (.45 + .9 * flash) * o.glimmerShine;
      var dy = lineY(r, m.s, m.j, m.x + 2) - y;
      logomark(m.x, y, o.glimmerSize * (.8 + .3 * flash), col, glow, fade, Math.atan2(dy, 2) * .3);
      if (!reduce && flash > .5 && Math.random() < dt * 30 * o.glimmerShine) dust.push({ x: m.x, y: y, vx: (Math.random() - .3) * 40, vy: (Math.random() - .5) * 40, age: 0, life: .4 + Math.random() * .5, s: 1 + Math.random() * 1.8, c: col });
      return m.age < m.life && m.x < W + L;
    }

    function draw(dt) {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      var N = Math.max(1, Math.min(4, Math.round(o.waves))), i, j;
      bloom(N);
      for (i = 0; i < N; i++) ribbon(ribbons[i], i);
      /* small logomark glints riding the ribbon edges */
      if (o.glints > 0) for (i = 0; i < N; i++) for (j = 0; j < 2; j++) {
        var r = ribbons[i], gx = ((r.g[j] + t * .03 * o.waveSpeed * (j ? -1 : 1)) % 1 + 1) % 1 * W;
        var tw = Math.pow(.5 + .5 * Math.sin(t * 2.3 + j * 2 + i * 1.7), 3);
        logomark(gx, centre(r, gx) + half(r, gx) * (j ? 1 : -1), 7 * o.glints * (.7 + .3 * tw), colourAt(r, i * .17, gx), .3 + .9 * tw, .4 + .6 * tw, 0);
      }
      if (reduce) { if (!glims.length && o.glimmerRate > 0) { seedRng(); spawn(N, true); } }
      else if (o.glimmerRate > 0 && (nextGlim -= dt) <= 0) { spawn(N, false); nextGlim = 60 / o.glimmerRate * (.5 + Math.random()); }
      glims = glims.filter(function (m) { return m.ri < N && glimmer(m, reduce ? 0 : dt); });
      dust = dust.filter(function (d) {
        d.age += dt; d.x += d.vx * dt; d.y += d.vy * dt;
        var p = d.age / d.life; if (p >= 1) return false;
        cx.fillStyle = rgba(mix(d.c, WHITE, .5), 1 - p);
        cx.beginPath(); cx.arc(d.x, d.y, d.s * (1 - p * .5), 0, 6.29); cx.fill();
        return true;
      });
    }

    function frame(now) {
      if (!alive) return;
      var dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; t += dt;
      draw(dt);
      raf = requestAnimationFrame(frame);
    }

    build(); sky(); mark(); size();
    var ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(size) : null;
    if (ro) ro.observe(el); else addEventListener('resize', size);
    if (!reduce) raf = requestAnimationFrame(frame);

    return {
      set: function (n) {
        for (var k in n) if (n[k] !== undefined) o[k] = n[k];
        if ('seed' in n) build();
        if ('strands' in n) glims = [];
        sky(); mark();
        if (reduce) { glims = []; draw(0); }
      },
      destroy: function () {
        alive = false; cancelAnimationFrame(raf);
        if (ro) ro.disconnect(); else removeEventListener('resize', size);
        el.classList.remove('gx'); el.style.background = ''; el.innerHTML = '';
      }
    };
  }

  (g.csod = g.csod || {}).mountGalaxy = mountGalaxy;
})(window);
