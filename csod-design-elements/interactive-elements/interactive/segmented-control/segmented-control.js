/* Glass segmented control. The white thumb slides to the selected tab on a springy
   cubic-bezier(.3,1.3,.5,1) (CSS) and squashes (1.12 x .84) as it lands (WAAPI, 520 ms).
   moveThumb() is verbatim from the v8 panel document.
   Change from the source: wrapped as csod.mountSegmented(nav, labels, onChange) with
   arrow-key support inside the tablist; the source routed keys through its chapter player.
*/
(function (g) {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mountSegmented(nav, labels, onChange) {
    var cur = 0, uid = nav.id || ('seg' + Math.random().toString(36).slice(2, 7));
    var th = nav.querySelector('.thumb');
    if (!th) { nav.insertAdjacentHTML('afterbegin', '<span class="thumb"></span>'); th = nav.querySelector('.thumb'); }
    nav.insertAdjacentHTML('beforeend', labels.map(function (c, i) {
      return '<button class="tab" role="tab" id="' + uid + '-t' + i + '" aria-selected="false" tabindex="-1">' + c + '<i></i></button>';
    }).join(''));
    var tab = function (i) { return document.getElementById(uid + '-t' + i); };

    var moveThumb = function () {
      var t = tab(cur); if (!t) return;
      if (th.style.width && !reduce) th.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12,.84)' }, { transform: 'scale(.98,1.04)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.3,1.2,.5,1)' });
      th.style.left = t.offsetLeft + 'px'; th.style.width = t.offsetWidth + 'px';
      t.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    };
    var select = function (i, focus) {
      cur = (i + labels.length) % labels.length;
      labels.forEach(function (_, j) { var t = tab(j); t.setAttribute('aria-selected', j === cur); t.tabIndex = j === cur ? 0 : -1; });
      moveThumb();
      if (focus) tab(cur).focus();
      if (onChange) onChange(cur);
    };
    nav.addEventListener('click', function (e) { var b = e.target.closest('.tab'); if (b) select(+b.id.split('-t').pop()); });
    nav.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); select(cur + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); select(cur - 1, true); }
    });
    addEventListener('resize', moveThumb);
    select(0);
    return { select: select };
  }

  g.csod = g.csod || {};
  g.csod.mountSegmented = mountSegmented;
})(window);
