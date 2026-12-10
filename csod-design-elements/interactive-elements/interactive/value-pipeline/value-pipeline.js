/* Value pipeline: glass stages that tilt in 3D toward the open stage, which grows
   (flex-grow 2.6) and cross-fades from a summary into full detail. The flow links
   between stages light up, with a glow, up to the open stage.

   Markup builder and draw() are verbatim from the v8 panel document's "solution:
   value pipeline". Change from the source: wrapped as csod.mountValuePipeline(el, stages),
   with stages as [{n, ph, tag, hl, m, ml, vs, ex:[...], ba:[[before, after], ...]}].
   Wrap the pipeline in an element with id="s2"; the extracted CSS uses #s2 for the open-stage glass.
*/
(function (g) {
  function mountValuePipeline(pipe, ST) {
    var op = 0, uid = Math.random().toString(36).slice(2, 7);
    var link = function (i) { return '<div class="sl-link" data-l="' + i + '" aria-hidden="true"><svg viewBox="0 0 60 20" preserveAspectRatio="none"><defs><linearGradient id="slg' + uid + i + '" x1="0" x2="1"><stop offset="0" stop-color="#FFB08F"/><stop offset="1" stop-color="#FA4616"/></linearGradient></defs><path class="base" d="M2 10 H58"/><path class="flow" d="M2 10 H58" stroke="url(#slg' + uid + i + ')"/><circle cx="58" cy="10" r="3.2"/></svg></div>'; };
    var pad = function (k) { return ('0' + k).slice(-2); };
    pipe.innerHTML = ST.map(function (s, i) {
      return (i ? link(i) : '') + '<article class="glass stg" data-i="' + i + '" tabindex="0" role="button" aria-expanded="false" aria-label="Phase ' + s.n + ', ' + s.ph + ': ' + s.hl.replace(/&amp;/g, 'and') + '">'
        + '<div class="sum"><span class="badge">Phase ' + s.n + '</span><span class="ph">' + s.ph + '</span><h3>' + s.hl + '</h3><p class="stag">' + s.tag + '</p><div class="am"><b>' + s.m + '</b><span>' + s.ml + '</span></div><span class="go">Explore phase <i>+</i></span></div>'
        + '<div class="full"><div class="fh"><span class="badge">Phase ' + s.n + ' &middot; ' + s.ph + '</span><span class="tg">' + s.tag + '</span><div class="am2"><b>' + s.m + '</b><span>' + s.ml + '</span></div></div>'
        + '<h2>' + s.hl + '</h2><p class="vs">' + s.vs + '</p>'
        + '<div class="cols"><div class="exs"><h4>Execution steps</h4><ol>' + s.ex.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol></div>'
        + '<div class="bas"><h4>Challenges solved</h4>' + s.ba.map(function (x) { return '<div class="ba"><span class="bf">' + x[0] + '</span><span class="ar" aria-hidden="true">&#8594;</span><span class="af">' + x[1] + '</span></div>'; }).join('') + '</div></div><div class="rail" aria-hidden="true">' + ST.map(function (_, j) { return '<i class="' + (j < i ? 'done' : j === i ? 'now' : '') + '"></i>'; }).join('') + '<span>Phase ' + s.n + ' of ' + pad(ST.length) + '</span></div></div>'
        + '</article>';
    }).join('');
    var draw = function () {
      pipe.querySelectorAll('.stg').forEach(function (el, i) { el.classList.toggle('open', i === op); el.classList.toggle('before', i < op); el.classList.toggle('after', i > op); el.setAttribute('aria-expanded', i === op); });
      pipe.querySelectorAll('.sl-link').forEach(function (l) { l.classList.toggle('lit', +l.dataset.l <= op); });
    };
    var pick = function (i) { if (i === op) return; op = i; draw(); };
    pipe.addEventListener('click', function (e) { var c = e.target.closest('.stg'); if (c) pick(+c.dataset.i); });
    pipe.addEventListener('keydown', function (e) { var c = e.target.closest('.stg'); if (!c) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(+c.dataset.i); } });
    draw();
    return { open: pick };
  }

  g.csod = g.csod || {};
  g.csod.mountValuePipeline = mountValuePipeline;
})(window);
