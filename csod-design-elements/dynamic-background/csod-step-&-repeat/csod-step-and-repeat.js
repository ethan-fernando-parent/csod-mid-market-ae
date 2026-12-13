/* csod-step-&-repeat (v2): the whole page filled with Cornerstone logomarks in a halftone.
   Each mark is small or absent at the centre and grows toward the edges: a radial halftone
   vignette combined with a halftone frame (a rounded-rectangle falloff), so content in the
   middle stays clear. Every mark is transparent glass with a slight orange hue: a tinted
   body, a bevelled rim, a highlight and an orange hairline, drawn from the exact path in
   branded-assets/logo/cornerstone-logomark.svg.

   Heartbeat: every 2.6 s the centre beats twice (lub-dub, 0.28 s apart). Each beat sends a
   ripple ring out across the page; as it passes, marks swell and warm to orange, even the
   ones hidden at the centre, so the whole background ripples.

   Usage (the host must be a positioned box, e.g. position:fixed; inset:0):
     <div id="bg" style="position:fixed;inset:0;z-index:0" aria-hidden="true"></div>
     <script src="csod-step-and-repeat.js"></script>
     <script>const bg = csod.mountStepRepeat(document.getElementById('bg'), { beat: 2.6 });</script>
   Options: beat (seconds between heartbeats, default 2.6), spacing (px between marks,
   default from screen size). Returns { destroy }. prefers-reduced-motion: a still halftone.
*/
(function (g) {
  var MARK = 'M145.6,84.4c-5.4,35.1-35.7,62.1-72.4,62.1C32.8,146.4,0,113.7,0,73.2S32.8,0,73.2,0c36.6,0,67,26.9,72.4,62.1c-7.5,6-16.9,9.5-27.2,9.5c-24,0-43.6-19.1-43.6-42.9c0-0.4,0-2.3-1.6-2.3s-1.6,2-1.6,2.3c0,23-18.9,42.9-42.9,42.9c-0.3,0-2.2-0.1-2.2,1.6c0,1.7,2,1.6,2.2,1.6c23.1,0,42.9,19.1,42.9,42.9c0,0.4,0.2,2.3,1.6,2.3s1.6-1.7,1.6-2.3c0-23.5,19.4-42.9,43.6-42.9C128.5,74.8,138.1,78.4,145.6,84.4z';
  var smooth = function (a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

  /* one glass logomark, pre-rendered once so each frame is just scaled copies. The mark is
     drawn at its own 145.6 x 146.4 proportions, centred in a square sprite. */
  function sprite(px, hot) {
    var c = document.createElement('canvas'); c.width = c.height = px;
    var x = c.getContext('2d'), p = new Path2D(MARK), s = px / 146.4;
    x.translate((px - 145.6 * s) / 2, 0); x.scale(s, s);
    var body = x.createLinearGradient(0, 0, 145.6, 146.4);
    body.addColorStop(0, 'rgba(255,255,255,.78)');
    body.addColorStop(.45, hot ? 'rgba(255,181,154,.62)' : 'rgba(255,214,199,.44)');
    body.addColorStop(1, hot ? 'rgba(250,70,22,.62)' : 'rgba(250,70,22,.30)');
    x.fillStyle = body; x.fill(p);
    x.save(); x.clip(p);
    var rim = x.createLinearGradient(0, 0, 145.6, 146.4);
    rim.addColorStop(0, 'rgba(255,255,255,.95)'); rim.addColorStop(.42, 'rgba(255,255,255,.12)'); rim.addColorStop(1, 'rgba(255,138,99,.7)');
    x.lineWidth = 4.5; x.strokeStyle = rim; x.stroke(p);
    var hl = x.createRadialGradient(50, 36, 0, 50, 36, 36);
    hl.addColorStop(0, 'rgba(255,255,255,.9)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = hl; x.beginPath(); x.ellipse(50, 36, 36, 15, -.52, 0, 6.2832); x.fill();
    x.restore();
    x.lineWidth = 1.3; x.strokeStyle = 'rgba(250,70,22,.38)'; x.stroke(p);
    return c;
  }

  function mountStepRepeat(el, opts) {
    opts = opts || {};
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var BEAT = opts.beat || 2.6;
    el.classList.add('snr');
    el.innerHTML = '<div class="snr-warm"></div><canvas class="snr-c"></canvas><div class="snr-gloss"></div>';
    var cv = el.querySelector('canvas'), cx = cv.getContext('2d');
    var W, H, dpr, sp, maxS, maxD, marks = [], glass, glassHot, raf = 0, last = 0, t = 0, next = .6, beats = [], alive = true;

    var layout = function () {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = el.clientWidth; H = el.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      sp = opts.spacing || Math.max(26, Math.min(44, Math.min(W, H) / 22));
      maxS = sp * .9;
      glass = sprite(Math.ceil(maxS * 1.5 * dpr), false);
      glassHot = sprite(Math.ceil(maxS * 1.5 * dpr), true);
      var cxp = W / 2, cyp = H / 2, rowH = sp * .866, r = 0;
      maxD = Math.hypot(cxp, cyp);
      marks = [];
      for (var y = -rowH; y < H + rowH; y += rowH, r++) {
        for (var x = (r % 2 ? sp / 2 : 0) - sp; x < W + sp; x += sp) {
          var dx = (x - cxp) / cxp, dy = (y - cyp) / cyp;
          var frame = Math.pow(Math.pow(Math.abs(dx), 5) + Math.pow(Math.abs(dy), 5), .2);   /* rounded-rect frame, 1 at the edges */
          var radial = Math.sqrt(dx * dx + dy * dy) / Math.SQRT2;                           /* radial vignette, 1 at the corners */
          marks.push({ x: x, y: y, base: smooth(.42, 1.02, .6 * frame + .4 * radial), d: Math.hypot(x - cxp, y - cyp) });
        }
      }
    };

    var draw = function () {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      var v = maxD / 1.9, w = sp * 2.2, i, j;
      /* a soft orange glow at the centre on each beat */
      var glow = 0;
      for (j = 0; j < beats.length; j++) { var age = t - beats[j].t0; if (age >= 0 && age < .6) glow += beats[j].amp * (1 - age / .6); }
      if (glow > 0) {
        var gr = cx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.min(W, H) * .45);
        gr.addColorStop(0, 'rgba(250,70,22,' + (.08 * glow).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(250,70,22,0)');
        cx.fillStyle = gr; cx.fillRect(0, 0, W, H);
      }
      for (i = 0; i < marks.length; i++) {
        var m = marks[i], wi = 0;
        for (j = 0; j < beats.length; j++) {
          var R = (t - beats[j].t0) * v; if (R < 0) continue;
          var k = (m.d - R) / w;
          if (k > -3 && k < 3) wi += beats[j].amp * Math.exp(-k * k) * (1 - .45 * R / maxD);
        }
        var s = maxS * (m.base + .42 * wi);
        if (s < 1.2) continue;
        cx.globalAlpha = Math.min(1, .45 + .55 * m.base + .4 * wi);
        cx.drawImage(glass, m.x - s / 2, m.y - s / 2, s, s);
        if (wi > .04) { cx.globalAlpha = Math.min(1, wi * .85); cx.drawImage(glassHot, m.x - s / 2, m.y - s / 2, s, s); }
      }
      cx.globalAlpha = 1;
    };

    var loop = function (now) {
      if (!alive) return;
      var dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; t += dt;
      if (t >= next) { beats.push({ t0: t, amp: 1 }, { t0: t + .28, amp: .7 }); next = t + BEAT; }
      beats = beats.filter(function (b) { return (t - b.t0) * (maxD / 1.9) < maxD + sp * 7; });
      draw();
      raf = requestAnimationFrame(loop);
    };
    var onResize = function () { layout(); draw(); };
    var onVis = function () { last = 0; };

    layout(); draw();
    addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    if (!reduce) raf = requestAnimationFrame(loop);

    return {
      destroy: function () {
        alive = false; cancelAnimationFrame(raf);
        removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVis);
        el.innerHTML = ''; el.classList.remove('snr');
      }
    };
  }

  g.csod = g.csod || {};
  g.csod.mountStepRepeat = mountStepRepeat;
})(window);
