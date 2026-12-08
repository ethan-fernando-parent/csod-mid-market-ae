/* Hover-to-expand glass cards ("Operational Reality").
   The hovered card takes the full row and the others shrink, animated with the
   View Transitions API (each card has its own view-transition-name). On touch and
   keyboard, tap or focus toggles. Includes the source's guard rails: a 180 ms hover
   intent delay, a 520 ms lock after each change, and a pointer-still-inside check,
   because a view transition briefly moves hit-testing and fires a false pointerleave.

   Logic verbatim from the v8 panel document. Change from the source: wrapped as
   csod.mountExpandingCards(container, cards), with cards as
   [{n:'3', unit:'Acquired Businesses', title:'...', detail:'<p>...</p>'}].
*/
(function (g) {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mountExpandingCards(box, RC) {
    var uid = Math.random().toString(36).slice(2, 7);
    var openRc = -1, rcLock = 0, rcT = 0, rcClose = 0, rcVT = null;
    var drawRc = function () {
      box.classList.toggle('has-open', openRc >= 0);
      box.innerHTML = RC.map(function (c, i) {
        return '<div class="glass rc' + (openRc === i ? ' open' : openRc >= 0 ? ' shut' : '') + '" tabindex="0" data-i="' + i + '" aria-expanded="' + (openRc === i) + '" style="view-transition-name:rc' + uid + i + '"><div><div class="n">' + c.n + '<small>' + c.unit + '</small></div><h3 style="margin-top:8px">' + c.title + '</h3></div>' + (openRc === i ? '<div class="det">' + c.detail + '</div>' : '') + '</div>';
      }).join('');
    };
    var setRc = function (i) {
      if (i === openRc) return;
      var upd = function () { openRc = i; drawRc(); };
      rcLock = performance.now() + 520;
      if (document.startViewTransition && !reduce) {
        var vt = document.startViewTransition(upd); rcVT = vt;
        vt.finished.finally(function () { if (rcVT === vt) rcVT = null; });
      } else upd();
    };
    drawRc();
    var mouseSeen = matchMedia('(hover: hover)').matches;
    /* open only on real pointer movement, after a short pause, so layout changes never trigger a chain of openings */
    box.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return; mouseSeen = true; clearTimeout(rcClose);
      var c = e.target.closest('.rc'); if (!c) return; var i = +c.dataset.i;
      if (i === openRc) { clearTimeout(rcT); return; }
      clearTimeout(rcT);
      rcT = setTimeout(function () {
        if (performance.now() < rcLock) return;
        var under = document.elementFromPoint(e.clientX, e.clientY), cc = under && under.closest('.rc');
        if (cc && +cc.dataset.i === i) setRc(i);
      }, 180);
    });
    var rcX = -1, rcY = -1;
    addEventListener('pointermove', function (e) { rcX = e.clientX; rcY = e.clientY; }, { passive: true });
    var rcStillIn = function () { var u = document.elementFromPoint(rcX, rcY); return !!(u && box.contains(u)); };
    var rcTryClose = function () {
      clearTimeout(rcClose);
      rcClose = setTimeout(function () { if (rcVT) { rcVT.finished.finally(rcTryClose); return; } if (!rcStillIn()) setRc(-1); }, 250);
    };
    box.addEventListener('pointerleave', function (e) { if (e.pointerType !== 'mouse') return; clearTimeout(rcT); rcTryClose(); });
    box.addEventListener('focusin', function (e) { var c = e.target.closest('.rc'); if (c && !mouseSeen) return; if (c) setRc(+c.dataset.i); });
    box.addEventListener('click', function (e) {
      if (mouseSeen && e.pointerType === 'mouse') return;
      var c = e.target.closest('.rc'); if (!c) return; var i = +c.dataset.i; setRc(openRc === i ? -1 : i);
    });
    return { open: setRc };
  }

  g.csod = g.csod || {};
  g.csod.mountExpandingCards = mountExpandingCards;
})(window);
