/* csod-galaxy (v2, "rainbow bridge"): a light lilac sky crossed by a bridge of light. A fan
   of curved streaks sweeps from a vanishing point beyond the top right down to the bottom
   left, widening as it comes toward you, after the csod-galaxy-rainbow-bridge reference.

   Colours are sampled from that reference:
     sky     #FFFFFF  #F9F2FE  #F1E6F7  #EED2E2
     bridge  #F3B1B6  #F899AA  #ED8D9E  #E4767C  #EA7973  #F07452  #FD9273  #F86232
     streaks #D00D7D  #EC348F  #D93CA5  #FF7D31  #FFAF4C  #FFBD1F

   Motion, all slow:
   - flow: light dashes stream along the streaks toward you, and small dots ride them,
     speeding up as they come near (perspective);
   - pulse: the bridge breathes (6 s) and a wave of brightness rolls across the streaks;
   - undulation: the streaks bend gently, so the bridge never sits still;
   - shooting stars: now and then a comet races down a streak, or a meteor crosses the sky;
   - the sky above has faint twinkling stars, and stays light, so text over it reads easily.

   Usage (the host must be a positioned box, e.g. position:fixed; inset:0):
     <div id="bg" style="position:fixed;inset:0;z-index:0" aria-hidden="true"></div>
     <script src="csod-galaxy.js"></script>
     <script>const bg = csod.mountGalaxy(document.getElementById('bg'));</script>
   Options: seed (11). Returns { destroy }. prefers-reduced-motion: one still frame.
*/
(function (g) {
  var BAND = ['#F3B1B6', '#F899AA', '#ED8D9E', '#E4767C', '#EA7973', '#F07452', '#FD9273', '#F86232'];
  var LINES = ['#D00D7D', '#EC348F', '#D93CA5', '#FF7D31', '#FFAF4C', '#FFBD1F', '#FD9273', '#F86270'];
  var STARS = ['#D9B8E8', '#F3B1B6', '#EED2E2', '#FFFFFF'];

  function hexA(h, a) { var n = parseInt(h.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')'; }

  function mountGalaxy(el, opts) {
    opts = opts || {};
    var seed = opts.seed || 11;
    var rnd = function () { return (seed = seed * 16807 % 2147483647) / 2147483647; };
    var pick = function (a) { return a[Math.floor(rnd() * a.length)]; };
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

    el.classList.add('gx');
    el.innerHTML = '<canvas class="gx-c"></canvas>';
    var cv = el.querySelector('canvas'), cx = cv.getContext('2d');
    var W, H, dpr, k, raf = 0, last = 0, t = 0, alive = true;

    /* streaks: u = 0 is the top (far, pale) edge of the bridge, u = 1 the bottom (near, deep orange) */
    var bands = [], lines = [], dots = [], stars = [], comets = [], nextComet = 1.5, nextMeteor = 3;
    for (var i = 0; i < 26; i++) {
      var u = i / 25;
      bands.push({ u: u, c: BAND[Math.min(BAND.length - 1, Math.floor(u * BAND.length + (rnd() - .5) * 1.4))] || BAND[0], w: 10 + rnd() * 26, a: .22 + rnd() * .2 });
    }
    for (i = 0; i < 46; i++) {
      var lu = Math.pow(rnd(), .8) * 1.02;
      lines.push({ u: lu, c: lu < .2 ? pick(['#F899AA', '#EC348F', '#F86270']) : pick(LINES), w: .6 + rnd() * 2.2 * (.4 + lu), a: .45 + rnd() * .45, dash: rnd() < .6, ds: 120 + rnd() * 260, dg: 260 + rnd() * 520, sp: 70 + rnd() * 150, ph: rnd() * 6.3 });
    }
    for (i = 0; i < 36; i++) dots.push({ l: Math.floor(rnd() * lines.length), p: rnd(), v: .03 + rnd() * .05 });
    for (i = 0; i < 90; i++) stars.push({ x: rnd(), y: Math.pow(rnd(), 1.4) * .55, s: .6 + rnd() * 1.4, c: pick(STARS), ph: rnd() * 6.3, f: .4 + rnd() * .8 });

    var size = function () {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = el.clientWidth; H = el.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      k = Math.max(.6, Math.min(W, H) / 800);
    };

    /* the curve for fan position u: quadratic from the vanishing point V to an end point
       below the left edge, sagging slightly and undulating over time */
    var curve = function (u) {
      var vx = W * 2.25, vy = H * .18;
      var ex = W * (-.14 + .46 * u), ey = H * (.5 + .72 * u);
      var mx = (vx + ex) / 2, my = (vy + ey) / 2, dx = ex - vx, dy = ey - vy, len = Math.hypot(dx, dy);
      var nx = -dy / len, ny = dx / len; if (ny < 0) { nx = -nx; ny = -ny; }
      var sag = len * (.055 + .03 * u + .01 * Math.sin(t * .35 + u * 4));
      /* extend the same curve to 1.6x its length (a quadratic restricted to [0, e] has control
         P0 + e(P1 - P0) and end B(e)), so no streak ever ends on screen */
      var x1 = mx + nx * sag, y1 = my + ny * sag, e = 1.6, q = 1 - e;
      return { x0: vx, y0: vy, x1: vx + e * (x1 - vx), y1: vy + e * (y1 - vy),
        x2: q * q * vx + 2 * q * e * x1 + e * e * ex, y2: q * q * vy + 2 * q * e * y1 + e * e * ey };
    };
    var at = function (c, p) {
      var q = 1 - p;
      return { x: q * q * c.x0 + 2 * q * p * c.x1 + p * p * c.x2, y: q * q * c.y0 + 2 * q * p * c.y1 + p * p * c.y2 };
    };
    var stroke = function (c) { cx.beginPath(); cx.moveTo(c.x0, c.y0); cx.quadraticCurveTo(c.x1, c.y1, c.x2, c.y2); cx.stroke(); };

    var draw = function () {
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.clearRect(0, 0, W, H);
      cx.lineCap = 'round';
      var pulse = .5 + .5 * Math.sin(t * 2 * Math.PI / 6), i, c, l;

      /* sky stars, twinkling */
      for (i = 0; i < stars.length; i++) {
        var st = stars[i];
        cx.globalAlpha = .25 + .35 * (.5 + .5 * Math.sin(t * st.f + st.ph));
        cx.fillStyle = st.c;
        cx.beginPath(); cx.arc(st.x * W, st.y * H, st.s * k, 0, 6.2832); cx.fill();
      }

      /* the body of the bridge: fill between the top and bottom curves */
      var top = curve(0);
      var gr = cx.createLinearGradient(W * .55, H * .38, W * .3, H * 1.05);
      gr.addColorStop(0, hexA('#F3B1B6', .55)); gr.addColorStop(.3, hexA('#ED8D9E', .75)); gr.addColorStop(.6, hexA('#F07452', .85)); gr.addColorStop(1, hexA('#F86232', .95));
      cx.globalAlpha = .88 + .12 * pulse;
      cx.fillStyle = gr;
      cx.beginPath(); cx.moveTo(top.x0, top.y0); cx.quadraticCurveTo(top.x1, top.y1, top.x2, top.y2);
      cx.lineTo(-W, H * 3); cx.lineTo(W * 3, H * 3); cx.lineTo(top.x0, top.y0); cx.closePath(); cx.fill();
      /* soft glow along the top edge */
      cx.globalAlpha = .35 + .2 * pulse; cx.strokeStyle = '#F899AA'; cx.lineWidth = 22 * k; cx.filter = 'blur(' + (10 * k).toFixed(1) + 'px)'; stroke(top); cx.filter = 'none';

      /* broad soft bands */
      for (i = 0; i < bands.length; i++) {
        var b = bands[i];
        cx.globalAlpha = b.a * (.85 + .15 * pulse); cx.strokeStyle = b.c; cx.lineWidth = b.w * k * (.5 + b.u);
        stroke(curve(b.u));
      }

      /* fine streaks: a wave of brightness rolls across them; dashed ones stream toward you */
      for (i = 0; i < lines.length; i++) {
        l = lines[i]; c = curve(l.u); l.c2 = c;
        var wave = .7 + .3 * Math.sin(t * 1.1 - l.u * 6 + l.ph * .2);
        cx.globalAlpha = l.a * .6 * wave;
        cx.strokeStyle = l.c; cx.lineWidth = l.w * k;
        stroke(c);
        if (l.dash) { /* a brighter stream of light flowing along the streak toward you */
          cx.globalAlpha = Math.min(1, l.a * 1.25 * wave); cx.lineWidth = l.w * k * 1.6;
          cx.setLineDash([l.ds * k, l.dg * k]); cx.lineDashOffset = -t * l.sp * k;
          stroke(c); cx.setLineDash([]);
        }
      }

      /* dots riding the streaks, faster and bigger as they come near */
      for (i = 0; i < dots.length; i++) {
        var d = dots[i]; l = lines[d.l];
        var pt = at(l.c2, d.p), r = (1 + 3.2 * d.p * d.p) * k;
        cx.globalAlpha = .55 + .4 * d.p; cx.fillStyle = l.c === '#FFBD1F' || l.c === '#FFAF4C' ? '#FF7D31' : l.c;
        cx.beginPath(); cx.arc(pt.x, pt.y, r, 0, 6.2832); cx.fill();
      }

      /* shooting stars: comets down a streak, meteors across the sky */
      for (i = 0; i < comets.length; i++) {
        var m = comets[i], age = (t - m.t0) / m.life;
        if (age < 0 || age > 1) continue;
        var fade = Math.sin(age * Math.PI);
        if (m.l != null) {
          var cc = lines[m.l].c2, hp = .15 + .85 * age * age, tp = Math.max(0, hp - .16);
          var h = at(cc, hp), tl = at(cc, tp);
          var tg = cx.createLinearGradient(tl.x, tl.y, h.x, h.y);
          tg.addColorStop(0, 'rgba(255,255,255,0)'); tg.addColorStop(1, 'rgba(255,255,255,.95)');
          cx.globalAlpha = fade; cx.strokeStyle = tg; cx.lineWidth = (1.5 + 2.5 * hp) * k;
          cx.beginPath(); cx.moveTo(tl.x, tl.y);
          for (var s = 1; s <= 8; s++) { var q = at(cc, tp + (hp - tp) * s / 8); cx.lineTo(q.x, q.y); }
          cx.stroke();
          cx.fillStyle = '#FFF6D6'; cx.shadowColor = '#FFBD1F'; cx.shadowBlur = 14 * k;
          cx.beginPath(); cx.arc(h.x, h.y, (1.8 + 2.4 * hp) * k, 0, 6.2832); cx.fill(); cx.shadowBlur = 0;
        } else {
          var hx = m.x - m.dx * age, hy = m.y + m.dy * age, len = 170 * k;
          var mg = cx.createLinearGradient(hx + m.ux * len, hy - m.uy * len, hx, hy);
          mg.addColorStop(0, 'rgba(236,52,143,0)'); mg.addColorStop(.7, 'rgba(248,153,170,.55)'); mg.addColorStop(1, 'rgba(255,255,255,.95)');
          cx.globalAlpha = fade; cx.strokeStyle = mg; cx.lineWidth = 1.6 * k;
          cx.beginPath(); cx.moveTo(hx + m.ux * len, hy - m.uy * len); cx.lineTo(hx, hy); cx.stroke();
          cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(hx, hy, 1.6 * k, 0, 6.2832); cx.fill();
        }
      }
      cx.globalAlpha = 1;
    };

    var step = function (dt) {
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        d.p += d.v * (.35 + 2.2 * d.p) * dt;
        if (d.p > 1.02) { d.p = 0; d.l = Math.floor(rnd() * lines.length); }
      }
      if (t >= nextComet) { comets.push({ t0: t, life: 1.3 + rnd() * .6, l: Math.floor(rnd() * lines.length) }); nextComet = t + 2.5 + rnd() * 2.5; }
      if (t >= nextMeteor) {
        var ang = .32 + rnd() * .12;
        comets.push({ t0: t, life: .9 + rnd() * .4, x: W * (.55 + rnd() * .45), y: H * (.04 + rnd() * .2), dx: W * .45, dy: W * .45 * Math.tan(ang), ux: Math.cos(ang), uy: Math.sin(ang) });
        nextMeteor = t + 5 + rnd() * 4;
      }
      comets = comets.filter(function (m) { return t - m.t0 < m.life; });
    };

    var loop = function (now) {
      if (!alive) return;
      var dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now; t += dt;
      step(dt); draw();
      raf = requestAnimationFrame(loop);
    };
    var onResize = function () { size(); draw(); };
    var onVis = function () { last = 0; };

    size();
    t = 4;
    draw();
    addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    if (!reduce) raf = requestAnimationFrame(loop);

    return {
      destroy: function () {
        alive = false; cancelAnimationFrame(raf);
        removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVis);
        el.innerHTML = ''; el.classList.remove('gx');
      }
    };
  }

  g.csod = g.csod || {};
  g.csod.mountGalaxy = mountGalaxy;
})(window);
