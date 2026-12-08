/* v8 Liquid Glass behaviour.
   1. Injects the #lgr refraction filter (feTurbulence noise -> feDisplacementMap),
      verbatim from the panel document. .seg (and .plat/.brand in the source) use it via
      backdrop-filter: url(#lgr). Chromium only; other browsers keep the blur fallback.
   2. Specular highlight follows the pointer: sets --mx/--my on the .glass element under it
      (the ::before radial gradient reads them). Same handler as the source, bound to `root`.

   Usage: <script src="liquid-glass.js"></script><script>csod.liquidGlass(document.body)</script>
*/
(function (g) {
  var LGR = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="lgr" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves="2" seed="7" result="n"/><feGaussianBlur in="n" stdDeviation="2.5" result="nb"/><feDisplacementMap in="SourceGraphic" in2="nb" scale="34" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';

  function liquidGlass(root) {
    root = root || document.body;
    if (!document.getElementById('lgr')) document.body.insertAdjacentHTML('afterbegin', LGR);
    root.addEventListener('pointermove', function (e) {
      var gl = e.target.closest && e.target.closest('.glass');
      if (!gl) return;
      var b = gl.getBoundingClientRect();
      gl.style.setProperty('--mx', (e.clientX - b.left) + 'px');
      gl.style.setProperty('--my', (e.clientY - b.top) + 'px');
    });
  }

  g.csod = g.csod || {};
  g.csod.liquidGlass = liquidGlass;
})(window);
