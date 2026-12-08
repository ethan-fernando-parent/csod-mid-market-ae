/* Logo preloader: the mark pops in at screen centre, slides left while the wordmark
   slides out from behind it, holds, consolidates back, pulses, then an orange circle
   wipes the screen and fades to reveal the page.

   Timings, easings and the -865 offset are verbatim from the v8 panel document's intro.
   Change from the source: wrapped as csod.playLogoPreloader({onReveal, onDone}) instead
   of calling the document's chapter functions directly. Skips on click, Escape, Enter or
   Space, and is skipped entirely when prefers-reduced-motion is set.

   Needs this markup (copy from index.html): #intro > svg#lg (#letters, #mark), #wipe, #skip.
*/
(function (g) {
  function playLogoPreloader(opts) {
    opts = opts || {};
    var $ = function (id) { return document.getElementById(id); };
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var done = false, revealed = false, anims = [], timers = [];
    var intro = $('intro');

    var finish = function () {
      if (done) return; done = true;
      anims.forEach(function (a) { try { a.cancel(); } catch (e) {} });
      timers.forEach(clearTimeout);
      ['intro', 'wipe', 'skip'].forEach(function (id) { var el = $(id); if (el) el.remove(); });
      document.removeEventListener('keydown', onKey, true);
      if (!revealed && opts.onReveal) opts.onReveal();
      if (opts.onDone) opts.onDone();
    };
    var onKey = function (e) {
      if (!done && (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); finish(); }
    };
    document.addEventListener('keydown', onKey, true);
    $('skip').addEventListener('click', finish);
    intro.addEventListener('click', finish);

    var A = function (el, k, o) { var a = el.animate(k, o); anims.push(a); return a.finished.catch(function () {}); };

    var run = async function () {
      var svg = $('lg'), mark = $('mark'), lt = $('letters');
      var EZ = 'cubic-bezier(.65,0,.25,1)', OFF = -865;
      var r0 = mark.getBoundingClientRect(), dx = innerWidth / 2 - (r0.left + r0.width / 2), dy = innerHeight / 2 - (r0.top + r0.height / 2);
      var atC = 'translate(' + dx + 'px,' + dy + 'px)', home = 'translate(0px,0px)';
      svg.style.transform = atC; lt.style.transform = 'translateX(' + OFF + 'px)';
      await A(mark, [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1.15)', fill: 'forwards' });
      await A(mark, [{ opacity: 1 }, { opacity: 1 }], { duration: 200 });
      if (done) return;
      /* mark moves left while the wordmark slides out from behind it */
      await Promise.all([A(svg, [{ transform: atC }, { transform: home }], { duration: 850, easing: EZ, fill: 'forwards' }), A(lt, [{ transform: 'translateX(' + OFF + 'px)' }, { transform: 'translateX(0px)' }], { duration: 850, easing: EZ, fill: 'forwards' })]);
      if (done) return;
      await A(mark, [{ opacity: 1 }, { opacity: 1 }], { duration: 900 });
      if (done) return;
      /* consolidate: the word slides back behind the mark as one solid piece, mark returns to centre */
      await Promise.all([A(svg, [{ transform: home }, { transform: atC }], { duration: 750, easing: EZ, fill: 'forwards' }), A(lt, [{ transform: 'translateX(0px)' }, { transform: 'translateX(' + OFF + 'px)' }], { duration: 750, easing: EZ, fill: 'forwards' })]);
      if (done) return;
      await A(mark, [{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-in-out' });
      if (done) return;
      var r2 = mark.getBoundingClientRect(), d = Math.max(r2.width, r2.height);
      var w = $('wipe');
      Object.assign(w.style, { left: (r2.left + r2.width / 2 - d / 2) + 'px', top: (r2.top + r2.height / 2 - d / 2) + 'px', width: d + 'px', height: d + 'px', opacity: 1 });
      mark.style.opacity = 0;
      var cover = Math.hypot(innerWidth, innerHeight) / d * 1.15;
      await A(w, [{ transform: 'scale(1)' }, { transform: 'scale(' + cover + ')' }], { duration: 620, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
      if (done) return;
      intro.style.display = 'none';
      if (opts.onReveal) opts.onReveal();
      revealed = true;
      await A(w, [{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' });
      finish();
    };
    if (reduce) finish(); else run();
    return { skip: finish };
  }

  g.csod = g.csod || {};
  g.csod.playLogoPreloader = playLogoPreloader;
})(window);
