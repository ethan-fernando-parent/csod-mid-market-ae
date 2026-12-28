/* csod-click-to-expand: click the liquid-glass logomark; it makes one full 3D rotation
   while expanding into the full Cornerstone logo, then an orange wipe reveals the page.

   The paths below are verbatim from branded-assets/logo/cornerstone-logo.svg (11 wordmark letters)
   and cornerstone-logomark.svg, so shape, weight and colour (#FA4616 / #141414) are exact.
   The wordmark clip (x = 148) and the -865 slide offset match csod-parent-home.

   Load csod-liquid-glass-ui first: the glass comes from there.
   Usage: csod.playClickToExpand({onReveal, onDone}) builds the overlay itself.
   Skip: the Skip button, or Escape. Enter/Space on the focused orb starts it.
   prefers-reduced-motion: the click reveals the page straight away.
*/
(function (g) {
  var LETTERS = [
    'M227.9,94.4c-11.9,0-20.6-9-20.6-20.7c0-11.9,8.6-20.9,20.5-20.9c7.5,0,13.7,3.7,16.5,9.2l13.3-7.5c-5.1-10.2-16.4-16.8-29.8-16.8c-20.5,0-36,15.5-36,36c0,20.5,15.7,35.8,36.1,35.8c14.4,0,26.5-7.5,31.8-18.9l-14-6.4C242.5,90.6,235.9,94.4,227.9,94.4',
    'M299.7,94.4c-11.4,0-20.2-9-20.2-20.7c0-11.9,8.8-20.9,20.2-20.9c11.4,0,20.3,9,20.3,20.9C320,85.4,311.1,94.4,299.7,94.4M299.7,37.7c-20.2,0-35.7,15.5-35.7,36c0,20.5,15.5,35.8,35.7,35.8c20.2,0,35.8-15.4,35.8-35.8C335.5,53.2,319.9,37.7,299.7,37.7',
    'M346.5,52.8v55.3h15.7V55.4c0-0.8,0.6-1.4,1.4-1.4H386v-15h-25.8C352.7,39.1,346.5,45.2,346.5,52.8',
    'M433.2,37.7c-9.2,0-16.5,4.5-20.9,12.3V39.1h-15.7v69h15.7V70.7c0-10.9,6.8-17.9,17.1-17.9c10,0,16.7,7.1,16.7,17.9v37.4h15.8V68.7C461.8,49.6,450.8,37.7,433.2,37.7',
    'M488.9,65.4c2.4-8.6,9.2-13.4,18.5-13.4c9.5,0,16.2,5.6,17.5,13.4H488.9z M508.2,37.7c-19.9,0-35.6,15.5-35.6,35.6c0,20.6,15.9,36.3,35.8,36.3c14.3,0,25.8-5.6,30.9-15l-12.6-8c-3.2,5.4-10.3,8.8-18.1,8.8c-10.7,0-18.1-6.2-20.2-16.5h52.2c0.4-2,0.6-6.4,0.6-8.2C541.4,52.1,526.9,37.7,508.2,37.7',
    'M552.4,52.8v55.3h15.7V55.4c0-0.8,0.6-1.4,1.4-1.4h22.5v-15h-25.8C558.5,39.1,552.4,45.2,552.4,52.8',
    'M612.4,58.2c0-4.5,3.8-7.3,9.6-7.3s15.7,2.5,21.2,7.3l6.2-12.1c-6.2-5.6-16.2-8.3-25.8-8.3c-15.8,0-26.8,8.9-26.8,21.7c0,25.5,38.4,16.7,38.4,29.4c0,4.4-4.5,7.6-11.4,7.6c-7.8,0-17.9-3.5-23.3-8.6l-6.2,11.9c6.8,6.1,18.8,10,29.9,10c15.8,0,27-9,27-21.5C651,62.7,612.4,69.9,612.4,58.2',
    'M685.1,91.2v-9.6V54.1h18.1v-15h-18.1V20.6h-15.7v18.5h-13.3v15h13.3v38.5v2c0,7.6,6.1,13.7,13.7,13.7h2H706V92.6h-19.6C685.7,92.6,685.1,91.9,685.1,91.2',
    'M747.1,94.4c-11.4,0-20.2-9-20.2-20.7c0-11.9,8.8-20.9,20.2-20.9c11.4,0,20.3,9,20.3,20.9C767.4,85.4,758.5,94.4,747.1,94.4M747.1,37.7c-20.2,0-35.7,15.5-35.7,36c0,20.5,15.5,35.8,35.7,35.8c20.2,0,35.8-15.4,35.8-35.8C782.9,53.2,767.3,37.7,747.1,37.7',
    'M830.5,37.7c-9.2,0-16.5,4.5-20.9,12.3V39.1h-15.7v69h15.7V70.7c0-10.9,6.8-17.9,17.1-17.9c10,0,16.7,7.1,16.7,17.9v37.4h15.8V68.7C859.1,49.6,848.1,37.7,830.5,37.7',
    'M886.2,65.4c2.4-8.6,9.2-13.4,18.5-13.4c9.5,0,16.2,5.6,17.5,13.4H886.2z M938.7,70.6c0-18.5-14.5-32.9-33.2-32.9c-19.9,0-35.6,15.5-35.6,35.6c0,20.6,15.9,36.3,35.8,36.3c14.3,0,25.8-5.6,30.9-15l-12.6-8c-3.2,5.4-10.3,8.8-18.1,8.8c-10.7,0-18.1-6.2-20.2-16.5h52.2C938.6,76.8,938.7,72.4,938.7,70.6'
  ];
  var MARK = 'M145.6,84.4c-5.4,35.1-35.7,62.1-72.4,62.1C32.8,146.4,0,113.7,0,73.2S32.8,0,73.2,0c36.6,0,67,26.9,72.4,62.1c-7.5,6-16.9,9.5-27.2,9.5c-24,0-43.6-19.1-43.6-42.9c0-0.4,0-2.3-1.6-2.3s-1.6,2-1.6,2.3c0,23-18.9,42.9-42.9,42.9c-0.3,0-2.2-0.1-2.2,1.6c0,1.7,2,1.6,2.2,1.6c23.1,0,42.9,19.1,42.9,42.9c0,0.4,0.2,2.3,1.6,2.3s1.6-1.7,1.6-2.3c0-23.5,19.4-42.9,43.6-42.9C128.5,74.8,138.1,78.4,145.6,84.4z';

  function logoSVG(clipId) {
    var lt = LETTERS.map(function (d) { return '<path d="' + d + '"/>'; }).join('');
    return '<svg viewBox="0 0 938.7 146.4" aria-hidden="true" focusable="false">' +
      '<defs><clipPath id="' + clipId + '"><rect x="148" y="-20" width="900" height="190"/></clipPath></defs>' +
      '<g clip-path="url(#' + clipId + ')"><g class="cte-letters" fill="#141414">' + lt + '</g></g>' +
      '<path class="cte-mark" fill="#FA4616" d="' + MARK + '"/></svg>';
  }
  function face(cls, clipId) {
    return '<span class="cte-face ' + cls + '"><span class="cte-glass"></span><span class="cte-sheen"></span><span class="cte-logo">' + logoSVG(clipId) + '</span></span>';
  }

  var EDGES = 7, OFF = -865, MARK_CX = 72.8, K = 1.2; /* K: the mark is 20% larger while alone in the orb */
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; };
  var easeIO = function (p) { return p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  var easeQ = function (p) { return p < .5 ? 16 * Math.pow(p, 5) : 1 - Math.pow(-2 * p + 2, 5) / 2; };

  function playClickToExpand(opts) {
    opts = opts || {};
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var uid = 'cte' + Math.random().toString(36).slice(2, 7);
    var edges = '';
    for (var i = 0; i < EDGES; i++) edges += '<span class="cte-edge" style="transform:translateZ(' + (i - (EDGES - 1) / 2) + 'px)"></span>';

    var root = document.createElement('div');
    root.id = 'cte';
    root.innerHTML =
      '<div class="cte-bg" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' +
      '<div class="cte-stage">' +
        '<span class="cte-shadow" aria-hidden="true"></span>' +
        '<div class="cte-tilt"><div class="cte-float"><div class="cte-lift">' +
          '<span class="cte-halo" aria-hidden="true"></span><span class="cte-halo" aria-hidden="true"></span>' +
          '<button class="cte-orb" type="button" aria-label="Enter: expand the Cornerstone logo">' +
            edges + face('cte-front', uid + 'f') + face('cte-back', uid + 'b') +
          '</button>' +
        '</div></div></div>' +
        '<span class="cte-hint">Unlock potential to thrive together</span>' +
      '</div>';
    var wipe = document.createElement('div'); wipe.id = 'cte-wipe';
    var skip = document.createElement('button'); skip.id = 'cte-skip'; skip.type = 'button'; skip.textContent = 'Skip intro';
    document.body.append(root, wipe, skip);

    var q = function (s) { return root.querySelector(s); };
    var qa = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
    var orb = q('.cte-orb'), tilt = q('.cte-tilt'), lift = q('.cte-lift'), shadow = q('.cte-shadow');
    var glass = qa('.cte-glass').map(function (n) { return g.csod.glass.attach(n, { look: 'light' }); });
    var logos = qa('.cte-logo'), letters = qa('.cte-letters'), sheens = qa('.cte-sheen'), edgeEls = qa('.cte-edge');

    var state = 'idle', done = false, revealed = false, anims = [], raf = 0, M = {};

    /* sizes: the full logo fits 78% of the viewport width, at most 64px tall */
    var measure = function () {
      var hl = Math.min(64, innerWidth * .78 / (938.7 / 146.4 + 1.6));
      var s = hl / 146.4, wf = 938.7 * s;
      M = { hl: hl, s: s, wf: wf, H: 2.2 * hl, W: wf + 1.6 * hl, shift: wf / 2 - MARK_CX * s };
      root.style.setProperty('--cte-h', M.H + 'px');
      root.style.setProperty('--cte-d', M.H + 'px');
      logos.forEach(function (l) {
        l.style.width = wf + 'px'; l.style.height = hl + 'px';
        l.style.margin = (-hl / 2) + 'px 0 0 ' + (-wf / 2) + 'px';
        l.style.transformOrigin = (MARK_CX * s) + 'px 50%';
      });
      pose(0, 0);
    };
    /* q: 0 = orb with the mark alone, 1 = capsule with the full logo */
    var pose = function (qv, angle) {
      var w = M.H + (M.W - M.H) * qv;
      orb.style.width = w + 'px';
      orb.style.transform = 'rotateY(' + angle + 'deg)';
      logos.forEach(function (l) { l.style.transform = 'translateX(' + (M.shift * (1 - qv)) + 'px) scale(' + (K + (1 - K) * qv) + ')'; });
      letters.forEach(function (l) { l.style.transform = 'translateX(' + (OFF * (1 - qv)) + 'px)'; });
      var c = Math.abs(Math.cos(angle * Math.PI / 180));
      shadow.style.width = (w * .8) + 'px'; shadow.style.marginLeft = (-w * .4) + 'px';
      shadow.style.transform = 'scaleX(' + (.3 + .7 * c) + ')';
      edgeEls.forEach(function (e) { e.style.opacity = (1 - c).toFixed(3); });
      var sx = 150 - ((angle % 180) / 180) * 200;
      sheens.forEach(function (sh) { sh.style.backgroundPosition = sx + '% 0'; });
    };

    var onMove = function (e) {
      if (state !== 'idle') return;
      var rx = (e.clientY / innerHeight - .5) * -16, ry = (e.clientX / innerWidth - .5) * 22;
      tilt.style.transform = 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)';
    };
    var onResize = function () { if (state === 'idle') measure(); };

    var finish = function () {
      if (done) return; done = true;
      cancelAnimationFrame(raf);
      anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
      glass.forEach(function (n) { n.destroy(); });
      [root, wipe, skip].forEach(function (el) { el.remove(); });
      document.removeEventListener('keydown', onKey, true);
      removeEventListener('pointermove', onMove);
      removeEventListener('resize', onResize);
      if (!revealed && opts.onReveal) opts.onReveal();
      if (opts.onDone) opts.onDone();
    };
    var onKey = function (e) { if (!done && e.key === 'Escape') { e.preventDefault(); finish(); } };
    var A = function (el, k, o) { var a = el.animate(k, o); anims.push(a); return a.finished.catch(function () {}); };
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

    /* one full turn, 2.2 s: the orb lifts toward the viewer, stretches into a capsule
       between 18% and 80% of the turn, and the wordmark slides out from behind the mark */
    var spin = function () {
      var T = 2200, t0 = performance.now();
      return new Promise(function (res) {
        var frame = function (now) {
          if (done) return res();
          var p = clamp((now - t0) / T);
          pose(easeQ(clamp((p - .18) / .62)), easeIO(p) * 360);
          lift.style.transform = 'translateZ(' + (Math.sin(p * Math.PI) * 120) + 'px)';
          if (p < 1) raf = requestAnimationFrame(frame); else res();
        };
        raf = requestAnimationFrame(frame);
      });
    };

    var start = async function () {
      if (state !== 'idle') return;
      if (reduce) { finish(); return; }
      state = 'spin'; root.classList.add('is-spinning');
      tilt.style.transform = 'rotateX(0deg) rotateY(0deg)';
      await spin();
      if (done) return;
      orb.style.transform = 'none'; lift.style.transform = 'none'; root.classList.add('is-open'); 
      await A(orb, [{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-in-out' });
      await wait(700);
      if (done) return;
      /* orange wipe out of the mark, as in csod-parent-home */
      var r = q('.cte-front .cte-mark').getBoundingClientRect(), d = Math.max(r.width, r.height);
      Object.assign(wipe.style, { left: (r.left + r.width / 2 - d / 2) + 'px', top: (r.top + r.height / 2 - d / 2) + 'px', width: d + 'px', height: d + 'px', opacity: 1 });
      var cover = Math.hypot(innerWidth, innerHeight) / d * 1.15;
      await A(wipe, [{ transform: 'scale(1)' }, { transform: 'scale(' + cover + ')' }], { duration: 620, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
      if (done) return;
      root.style.display = 'none';
      if (opts.onReveal) opts.onReveal();
      revealed = true;
      await A(wipe, [{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
      finish();
    };

    orb.addEventListener('click', start);
    skip.addEventListener('click', finish);
    document.addEventListener('keydown', onKey, true);
    addEventListener('pointermove', onMove);
    addEventListener('resize', onResize);
    measure();
    return { start: start, skip: finish };
  }

  g.csod = g.csod || {};
  g.csod.playClickToExpand = playClickToExpand;
})(window);
