/* Hero reveal: staggered rise-in of [data-a] blocks (80 ms apart) and an ease-out-cubic
   count-up for [data-count] figures (1.2 s, 300 ms delay, en-AU grouping).
   Verbatim timings from the v8 panel document's show() and runCurrent().
   Change from the source: wrapped as csod.revealScene(sceneEl) and csod.countUp(root).
*/
(function (g) {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function revealScene(s) {
    s.classList.add('on');
    s.scrollTop = 0; s.classList.remove('play'); void s.offsetWidth;
    s.querySelectorAll('[data-a]').forEach(function (el, k) { el.style.setProperty('--d', (k * 80) + 'ms'); });
    s.classList.add('play');
  }

  function countUp(root) {
    (root || document).querySelectorAll('[data-count]').forEach(function (el) {
      var to = +el.dataset.count;
      if (reduce) { el.textContent = to.toLocaleString('en-AU'); return; }
      var t0 = performance.now() + 300, d = 1200;
      var f = function (now) {
        var p = Math.min(1, Math.max(0, (now - t0) / d)), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(to * e).toLocaleString('en-AU');
        if (p < 1) requestAnimationFrame(f);
      };
      el.textContent = '0'; requestAnimationFrame(f);
    });
  }

  g.csod = g.csod || {};
  g.csod.revealScene = revealScene;
  g.csod.countUp = countUp;
})(window);
