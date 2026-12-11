/* csod-galaxy: a dark, slow-turning spiral galaxy in Cornerstone colours, with the logomark
   glowing at its core.

   - Two spiral arms of ~1,600 stars turn with differential rotation (inner stars faster,
     a full outer turn takes about 7 minutes), on a disc tilted toward the viewer.
   - Star colour runs from warm white at the core through peach to Cornerstone orange at
     the rim, with a few lilac stars; field stars behind twinkle slowly.
   - Orange and lilac nebula clouds drift behind it (CSS), and the core breathes softly.
   - The pointer adds a few pixels of parallax, never more.

   The logomark path is verbatim from branded-assets/logo/cornerstone-logomark.svg (#FA4616).

   Usage (the host must be a positioned box, e.g. position:fixed; inset:0):
     <div id="bg" style="position:fixed;inset:0;z-index:0" aria-hidden="true"></div>
     <script src="csod-galaxy.js"></script>
     <script>const bg = csod.mountGalaxy(document.getElementById('bg'), { stars: 1600 });</script>
   Returns { destroy }. prefers-reduced-motion: one still frame.
*/
(function (g) {
  var MARK = 'M145.6,84.4c-5.4,35.1-35.7,62.1-72.4,62.1C32.8,146.4,0,113.7,0,73.2S32.8,0,73.2,0c36.6,0,67,26.9,72.4,62.1c-7.5,6-16.9,9.5-27.2,9.5c-24,0-43.6-19.1-43.6-42.9c0-0.4,0-2.3-1.6-2.3s-1.6,2-1.6,2.3c0,23-18.9,42.9-42.9,42.9c-0.3,0-2.2-0.1-2.2,1.6c0,1.7,2,1.6,2.2,1.6c23.1,0,42.9,19.1,42.9,42.9c0,0.4,0.2,2.3,1.6,2.3s1.6-1.7,1.6-2.3c0-23.5,19.4-42.9,43.6-42.9C128.5,74.8,138.1,78.4,145.6,84.4z';
  var COL = [[255, 241, 236], [255, 214, 199], [255, 181, 154], [255, 138, 99], [250, 70, 22]];
  var LILAC = [239, 228, 251];

  function mountGalaxy(el, opts) {
    opts = opts || {};
    var seed = opts.seed || 11;
    var rnd = function () { return (seed = seed * 16807 % 2147483647) / 2147483647; };
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    el.classList.add('gx');
    el.innerHTML = '<div class="gx-neb"><i></i><i></i><i></i></div><canvas class="gx-c"></canvas>';
    var cv = el.querySelector('canvas'), cx = cv.getContext('2d');
    var mark = new Path2D(MARK);
    var W, H, dpr, R, raf = 0, last = 0, t = 0, alive = true, px = 0, py = 0, tx = 0, ty = 0;

    /* stars on two logarithmic arms; r in 0..1 of the galaxy radius */
    var N = opts.stars || 1600, arm = [], field = [];
    for (var i = 0; i < N; i++) {
      var r = Math.pow(rnd(), .62), a = (i % 2) * Math.PI + r * 5.2 + (rnd() - .5) * (.9 - r * .5);
      var ci = Math.min(COL.length - 1, Math.floor(r * COL.length + (rnd() - .5) * 1.2));
      arm.push({ r: r, a: a, s: .8 + rnd() * (1.8 - r * .7), c: rnd() < .06 ? LILAC : COL[Math.max(0, ci)], o: .35 + rnd() * .6, z: (rnd() - .5) * .08 });
    }
    for (i = 0; i < 260; i++) field.push({ x: rnd(), y: rnd(), s: .4 + rnd() * 1.1, p: rnd() * 6.3, f: .2 + rnd() * .6 });

    var size = function () {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = el.clientWidth; H = el.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      R = Math.min(W * .62, H * .9);
    };

    var draw = function () {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      cx.globalCompositeOperation = 'lighter';
      var i, s;
      /* field stars, twinkling slowly */
      for (i = 0; i < field.length; i++) {
        s = field[i];
        cx.globalAlpha = s.f * (.55 + .45 * Math.sin(t * .6 + s.p));
        cx.fillStyle = '#fff';
        cx.fillRect(s.x * W + px * .3, s.y * H + py * .3, s.s, s.s);
      }
      /* the disc: rotated -18deg and squashed to .5 for the tilt */
      var ox = W * .5 + px, oy = H * .5 + py, rot = -.31, cr = Math.cos(rot), sr = Math.sin(rot);
      for (i = 0; i < arm.length; i++) {
        s = arm[i];
        var ang = s.a + t * (.016 / (.25 + s.r)), rr = s.r * R;
        var x = Math.cos(ang) * rr, y = Math.sin(ang) * rr * .5 + s.z * R;
        cx.globalAlpha = Math.min(1, s.o * 1.15 * (1 - s.r * .3));
        cx.fillStyle = 'rgb(' + s.c[0] + ',' + s.c[1] + ',' + s.c[2] + ')';
        cx.fillRect(ox + x * cr - y * sr, oy + x * sr + y * cr, s.s, s.s);
      }
      /* core glow, breathing */
      var br = .85 + .15 * Math.sin(t * .5), gr = cx.createRadialGradient(ox, oy, 0, ox, oy, R * .28 * br);
      gr.addColorStop(0, 'rgba(255,241,236,.55)'); gr.addColorStop(.35, 'rgba(255,138,99,.22)'); gr.addColorStop(1, 'rgba(250,70,22,0)');
      cx.globalAlpha = 1; cx.fillStyle = gr;
      cx.beginPath(); cx.arc(ox, oy, R * .28 * br, 0, 6.2832); cx.fill();
      /* the logomark at the core */
      cx.globalCompositeOperation = 'source-over';
      var mh = Math.max(26, Math.min(W, H) * .055), sc = mh / 146.4;
      cx.save();
      cx.translate(ox - 72.8 * sc, oy - 73.2 * sc); cx.scale(sc, sc);
      cx.shadowColor = 'rgba(250,70,22,.9)'; cx.shadowBlur = 28 * br;
      cx.fillStyle = '#FA4616'; cx.fill(mark);
      cx.restore();
    };

    var loop = function (now) {
      if (!alive) return;
      var dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; t += dt;
      px += (tx - px) * .04; py += (ty - py) * .04;
      draw();
      raf = requestAnimationFrame(loop);
    };
    var onMove = function (e) { tx = (e.clientX / innerWidth - .5) * -14; ty = (e.clientY / innerHeight - .5) * -10; };
    var onResize = function () { size(); draw(); };
    var onVis = function () { last = 0; };

    size();
    t = 30;
    draw();
    addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    if (!reduce) { addEventListener('pointermove', onMove); raf = requestAnimationFrame(loop); }

    return {
      destroy: function () {
        alive = false; cancelAnimationFrame(raf);
        removeEventListener('resize', onResize); removeEventListener('pointermove', onMove);
        document.removeEventListener('visibilitychange', onVis);
        el.innerHTML = ''; el.classList.remove('gx');
      }
    };
  }

  g.csod = g.csod || {};
  g.csod.mountGalaxy = mountGalaxy;
})(window);
