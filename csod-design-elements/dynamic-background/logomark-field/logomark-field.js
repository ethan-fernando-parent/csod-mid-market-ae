/* Logomark field background.
   Adapted from the "background logomark field" block of the v8 panel document:
   same seeded PRNG (Park-Miller, seed 11), same blob/bubble recipe and ranges.
   Change from the source: wrapped as csod.mountLogomarkField(el, options) so it
   can target any element, and the bubble count, seed and cool layer are options.

   Usage:
     <div id="bgf" aria-hidden="true"></div>
     <script src="logomark-field.js"></script>
     <script>csod.mountLogomarkField(document.getElementById('bgf'))</script>
*/
(function (g) {
  var MARK = '<path d="M984.7,574.3c-35.8,234-237.9,413.2-481.9,413.2C233.6,987.5,15.3,769.2,15.3,500S233.6,12.5,502.8,12.5c244,0,446.1,179.2,481.9,413.2c-49.6,39.7-112.5,63.5-181,63.5c-159.8,0-290-127.2-290-285.6c0-2.3-0.3-15.3-10.8-15.3S492,201.5,492,203.6c0,153.3-125.8,285.6-285.9,285.6c-1.7,0-15-0.8-15,10.9s13.3,10.8,15,10.8c153.7,0,285.9,127.3,285.9,285.7c0,2.7,1.1,15,10.9,15s10.8-11.5,10.8-15c0-156.2,129-285.8,290-285.8C871.2,510.8,935.1,534.6,984.7,574.3z"/>';

  function mountLogomarkField(el, opts) {
    opts = opts || {};
    var r = opts.seed || 11;
    var count = opts.count == null ? 24 : opts.count;
    var rnd = function () { return (r = r * 16807 % 2147483647) / 2147483647; };
    var h = '<div class="cool"' + (opts.cool ? ' style="opacity:1"' : '') + '><i style="width:44vw;height:44vw;left:-10vw;top:-12vw;background:#BAE6FD;opacity:.55"></i><i style="width:36vw;height:36vw;right:-8vw;top:18%;background:#F8FAFC;opacity:.9;--x:-30px;--y:24px"></i><i style="width:30vw;height:30vw;left:30%;bottom:-14vw;background:#FDE68A;opacity:.28;--x:26px"></i></div>'
      + '<div class="blob" style="width:46vw;height:46vw;left:-12vw;top:-14vw;background:#FFD6C7"></div><div class="blob" style="width:38vw;height:38vw;right:-10vw;top:22%;background:#FFE7DD;--x:-30px;--y:24px"></div><div class="blob" style="width:30vw;height:30vw;left:34%;bottom:-16vw;background:#EFE4FB;opacity:.5;--x:26px"></div>';
    for (var i = 0; i < count; i++) {
      var sz = Math.round(18 + rnd() * rnd() * 64), op = (.06 + rnd() * .10).toFixed(3), dur = (48 + rnd() * 40).toFixed(1), del = (-rnd() * dur).toFixed(1);
      h += '<span class="bub" style="left:' + (rnd() * 98).toFixed(2) + '%;--dur:' + dur + 's;--del:' + del + 's"><svg viewBox="0 0 1000 1000" style="width:' + sz + 'px;height:' + sz + 'px;opacity:' + op + ';--sw:' + (7 + rnd() * 6).toFixed(1) + 's;--sx:' + (12 + rnd() * 22).toFixed(0) + 'px;--rot:' + ((rnd() - .5) * 40).toFixed(0) + 'deg">' + MARK + '</svg></span>';
    }
    el.innerHTML = h;
    return {
      /* the v8 document ships the cool (diagnostic) layer at opacity 0; this fades it in or out */
      setCool: function (on) { el.querySelector('.cool').style.opacity = on ? 1 : 0; }
    };
  }

  g.csod = g.csod || {};
  g.csod.mountLogomarkField = mountLogomarkField;
})(window);
