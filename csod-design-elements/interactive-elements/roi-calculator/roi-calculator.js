/* roi-calculator: the customer moves their own assumptions and reads the return on the platform investment.
   Savings come from data.drivers (a monthly formula over inputs and constants). Cost is setup once, then the subscription at the start of each year.
   Needs navigation-bar-ui.js for its two navigation bars. The hover lens follows the pointer with no dragging; options named in data.intelligence get the csod intelligence background.
     data.chart         'area' | 'waterfall' | 'flow'
     data.hidden        options left out of the bars, e.g. ['Stretch', '3 Years']
     data.selectOn      'click' | 'hover' (rest the pointer on an option for a moment)
     data.standOut      figures shown in colour as well as bold: roi, savings, investment, net, paid, sliders */
(function () {
'use strict';
var C = window.csod, I = C.interactive, K = I.kit, fmt = K.fmt, esc = K.esc;
if (!C.mountNavBar) throw new Error('roi-calculator.js needs navigation-bar-ui.js first');

/* headers and labels: every main word capitalised, as in "Return on Investment" */
var SMALL = /^(a|an|and|as|at|but|by|for|from|in|of|on|or|per|the|to|vs|with)$/i;
function T(s) { var w = String(s == null ? '' : s).split(' '); return w.map(function (q, i) { return i && i < w.length - 1 && SMALL.test(q) ? q.toLowerCase() : q.replace(/^([^A-Za-z0-9]*)([a-z])/, function (m, a, b) { return a + b.toUpperCase(); }); }).join(' '); }
/* every number inside a sentence in bold. Runs on escaped text, so it leaves entities alone */
function bold(h) { return h.replace(/&#?\w+;|<[^>]+>|\u2212?\$?\d[\d,]*(?:\.\d+)?[%KM]?/g, function (m) { return /^[&<]/.test(m) ? m : '<b class="num">' + m + '</b>'; }); }
function mix(a, b, p) {
  if (typeof b === 'number') return typeof a === 'number' ? a + (b - a) * p : b;
  if (Array.isArray(b)) return b.map(function (q, i) { return mix(a && a[i], q, p); });
  if (b && typeof b === 'object') { var o = {}; Object.keys(b).forEach(function (k) { o[k] = mix(a && a[k], b[k], p); }); return o; }
  return b;
}
function tx(x, y, cls, s, end) { return '<text class="' + cls + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (end ? ' text-anchor="' + end + '"' : '') + '>' + esc(s) + '</text>'; }
/* the exact figure on hover, through the card's own tooltip */
function tip(name, v) { return ' data-tipl="' + esc(name) + '" data-tip="' + esc(fmt(v, 'money')) + '"'; }
/* keep labels at least `gap` apart and inside lo..hi, moving each as little as possible */
function spread(ys, gap, lo, hi) {
  var o = ys.map(function (y, i) { return i; }).sort(function (a, b) { return ys[a] - ys[b]; }), r = ys.slice(), i;
  o.forEach(function (k, n) { r[k] = Math.max(r[k], n ? r[o[n - 1]] + gap : lo); });
  for (i = o.length - 1; i >= 0; i--) r[o[i]] = Math.min(r[o[i]], i === o.length - 1 ? hi : r[o[i + 1]] - gap);
  return r;
}

/* ---------------------------------------------------------------- the three diagrams. Each draws one frame from plain numbers, so a change glides */
var N = 240, uid = 0, CHARTS = {
  /* one continuous picture: no gridlines or money axis, the lines carry their own values */
  area: {
    title: 'Savings Against Investment',
    frame: function (q) { var s = [], c = []; for (var i = 0; i <= N; i++) { var m = q.months * i / N; s.push(q.saved(m)); c.push(q.spent(m)); } return { s: s, c: c, max: Math.max(q.s, q.c, 1) * 1.06, pay: q.back == null ? 0 : q.back / q.months, pv: q.back == null ? 0 : q.saved(q.back) }; },
    draw: function (f, q, W, H, id, D) {
      var L = 2, R = W < 380 ? 82 : 104, t = 12, B = 30, w = W - L - R, X = function (p) { return L + w * p; }, Y = function (v) { return t + (H - t - B) * (1 - v / f.max); }, base = Y(0);
      /* the investment steps up at each renewal; the corner is rounded, the values either side are exact */
      function line(a, soft) { var r = soft ? 1 : 0; return a.map(function (v, i) { var k = 0, n = 0; for (var j = -r; j <= r; j++) { k += a[K.clamp(i + j, 0, N)]; n++; } return (i ? 'L' : 'M') + X(i / N).toFixed(1) + ' ' + Y(k / n).toFixed(1); }).join(''); }
      var s = line(f.s), c = line(f.c, true), last = spread([Y(f.s[N]), Y(f.c[N])], 44, t + 14, base - 20);
      var h = '<defs><linearGradient id="' + id + 'f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--s1)" stop-opacity="' + D.areaOpacity * 1.9 + '"/><stop offset="1" stop-color="var(--s1)" stop-opacity="0"/></linearGradient>' +
        '<linearGradient id="' + id + 'l" gradientUnits="userSpaceOnUse" x1="' + L + '" y1="0" x2="' + (L + w) + '" y2="0"><stop offset="0" stop-color="var(--s1)" stop-opacity=".35"/><stop offset=".45" stop-color="var(--s1)"/></linearGradient></defs>' +
        '<path d="' + s + 'L' + X(1) + ' ' + base + 'L' + X(0) + ' ' + base + 'Z" fill="url(#' + id + 'f)"/><line class="base" x1="' + L + '" x2="' + X(1) + '" y1="' + base + '" y2="' + base + '"/>' +
        '<path class="ln inv" pathLength="1" d="' + c + '"/><path class="ln" pathLength="1" d="' + s + '" stroke="url(#' + id + 'l)"/>';
      [[f.s[N], last[0], 'Savings', 'var(--s1)'], [f.c[N], last[1], 'Investment', 'var(--cl-totalColor)']].forEach(function (e) { h += '<circle class="end" cx="' + X(1) + '" cy="' + Y(e[0]) + '" r="5" style="fill:' + e[3] + '"/>' + tx(X(1) + 14, e[1] + 1, 'v', fmt(e[0], 'moneyShort')) + tx(X(1) + 14, e[1] + 19, 'n', e[2]); });
      if (q.back != null) {
        var px = X(f.pay), py = Y(f.pv), low = base - py > 50, right = f.pay > .7, lx = low ? px + (right ? -12 : 12) : Math.max(L, px - 34),
          /* too close to the baseline for a label below: lift it clear of the savings line instead */
          ly = low ? py + 22 : Math.max(14, Y(f.s[Math.min(N, Math.ceil((lx + 68 - L) / w * N))]) - 34);
        if (!low) h += '<line class="drop" x1="' + px + '" x2="' + px + '" y1="' + (ly + 26) + '" y2="' + py + '"/>';
        h += '<line class="drop" x1="' + px + '" x2="' + px + '" y1="' + py + '" y2="' + base + '"/><circle class="halo" cx="' + px + '" cy="' + py + '" r="12"/><circle class="pay" cx="' + px + '" cy="' + py + '" r="6"/>' + tx(lx, ly, 'n o', 'Paid Back', low && right ? 'end' : '') + tx(lx, ly + 18, 'v o hot', q.paid, low && right ? 'end' : '');
      }
      [0, .5, 1].forEach(function (p) { h += tx(X(p), H - 6, 'n', p ? 'Month ' + q.months * p : 'Start', p === 1 ? 'end' : p ? 'middle' : ''); });
      return h + '<g class="xh" style="visibility:hidden"><line y1="' + t + '" y2="' + base + '"/><circle r="5" style="fill:var(--s1)"/><circle r="5" style="fill:var(--cl-totalColor)"/></g>';
    },
    hover: function (box, f, q, W, H, e, x) {
      var g = box.querySelector('.xh'); if (!g) return; if (!e) { g.style.visibility = 'hidden'; x.untip(); return; }
      var L = 2, R = W < 380 ? 82 : 104, w = W - L - R, r = box.getBoundingClientRect(), m = Math.round(K.clamp((e.clientX - r.left - L) / w, 0, 1) * q.months), px = L + w * m / q.months, Y = function (v) { return 12 + (H - 42) * (1 - v / f.max); }, k = g.children;
      g.style.visibility = ''; k[0].setAttribute('x1', px); k[0].setAttribute('x2', px); [q.saved(m), q.spent(m)].forEach(function (v, i) { k[i + 1].setAttribute('cx', px); k[i + 1].setAttribute('cy', Y(v)); });
      x.tip(e.clientX, e.clientY + 14, m ? 'Month ' + m : 'Start', [[fmt(q.saved(m), 'money'), 'Savings', x.design().series1], [fmt(q.spent(m), 'money'), 'Investment', x.design().totalColor]]);
    }
  },
  /* from waterfall-chart-card: savings build up, costs come off, the net return is what is left */
  waterfall: {
    title: 'From Savings to Net Return',
    frame: function (q) { var run = 0, hi = 1, lo = 0, b = q.gains.concat(q.costs).map(function (g) { var a = run; run += g.v; hi = Math.max(hi, a, run); lo = Math.min(lo, a, run); return { a: a, b: run, v: g.v }; }); b.push({ a: 0, b: run, v: run }); return { b: b, hi: hi, lo: lo }; },
    draw: function (f, q, W, H) {
      var names = q.gains.concat(q.costs, [{ name: 'Net Return', total: 1 }]), n = names.length, t = 26, B = 46, Y = function (v) { return t + (H - t - B) * (f.hi - v) / (f.hi - f.lo); }, col = W / n, w = Math.min(54, col * .62), h = '<line class="base" x1="0" x2="' + W + '" y1="' + Y(0) + '" y2="' + Y(0) + '"/>';
      /* phone width: the same steps as rows, so the names have room */
      if (W < 420) {
        var row = (H - 8) / n, a0 = 98, x1 = W - 68, XX = function (v) { return a0 + (x1 - a0) * (v - f.lo) / (f.hi - f.lo); }, bh = Math.min(24, row * .6);
        return '<line class="base" x1="' + XX(0) + '" x2="' + XX(0) + '" y1="0" y2="' + (H - 8) + '"/>' + names.map(function (e, i) {
          var b = f.b[i], cy = row * (i + .5), l = XX(Math.min(b.a, b.b)), wd = Math.max(2, XX(Math.max(b.a, b.b)) - l), color = e.total && b.v < 0 ? 'var(--ie-neg)' : !e.total && b.v < 0 ? 'var(--cl-totalColor)' : 'var(--s1)';
          return tx(0, cy + 5, 'n', e.name) + '<rect' + tip(e.name, b.v) + ' x="' + l + '" y="' + (cy - bh / 2) + '" width="' + wd + '" height="' + bh + '" rx="' + Math.min(6, wd / 2) + '" style="fill:' + color + ';opacity:' + (e.total ? 1 : .55) + '"/>' + tx(W, cy + 5, 'v' + (e.total ? (b.v < 0 ? ' neg' : ' hot') : ''), fmt(b.v, 'moneyShort'), 'end');
        }).join('');
      }
      names.forEach(function (e, i) {
        var b = f.b[i], cx = col * (i + .5), y = Y(Math.max(b.a, b.b)), ht = Math.max(2, Y(Math.min(b.a, b.b)) - y), color = e.total ? (b.v < 0 ? 'var(--ie-neg)' : 'var(--s1)') : b.v < 0 ? 'var(--cl-totalColor)' : 'var(--s1)';
        if (i < n - 1) h += '<line class="join" x1="' + (cx + w / 2) + '" x2="' + (cx + col - w / 2) + '" y1="' + Y(b.b) + '" y2="' + Y(b.b) + '"/>';
        h += '<rect' + tip(e.name, b.v) + ' x="' + (cx - w / 2) + '" y="' + y + '" width="' + w + '" height="' + ht + '" rx="' + Math.min(6, ht / 2) + '" style="fill:' + color + ';opacity:' + (e.total ? 1 : .55) + '"/>' + tx(cx, y - 8, 'v' + (e.total ? (b.v < 0 ? ' neg' : ' hot') : ''), fmt(b.v, 'moneyShort'), 'middle');
        var word = e.name.split(' '); (col < 74 ? word : word.length > 1 ? [word.slice(0, -1).join(' '), word[word.length - 1]] : word).forEach(function (s, j) { h += tx(cx, H - B + 20 + j * 16, 'n', s, 'middle'); });
      });
      return h;
    }
  },
  /* from sankey-card: where the savings come from, and what they pay for */
  flow: {
    title: 'Where the Savings Flow',
    frame: function (q) { var net = q.s - q.c; return { i: q.gains.map(function (g) { return g.v; }).concat(Math.max(0, -net)), o: [Math.max(0, net)].concat(q.costs.map(function (g) { return -g.v; })) }; },
    draw: function (f, q, W, H, id, D) {
      var inn = q.gains.map(function (g) { return g.name; }).concat('Shortfall'), out = ['Net Return'].concat(q.costs.map(function (g) { return g.name; })), sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); }, total = Math.max(1, sum(f.i)), small = W < 420, l = small ? 100 : 112, r = small ? 88 : 112, nw = 12, top = 40, gap = 26, k = (H - top - 8 - gap * 2) / total, mid = (l + W - r) / 2 - nw / 2, h = '';
      function side(vals, names, left) {
        var live = vals.map(function (v, i) { return { v: v, name: names[i], i: i }; }).filter(function (e) { return e.v * k > .4; }), hh = total * k + gap * (live.length - 1), y = top + (H - top - 8 - hh) / 2, m = top + (H - top - 8 - total * k) / 2, x = left ? l : W - r - nw, ys = [];
        live.forEach(function (e) {
          var t = e.v * k, a = left ? x + nw : mid + nw, b = left ? mid : x, y0 = left ? y : m, y1 = left ? m : y, c = (a + b) / 2, col = e.name === 'Shortfall' ? 'var(--ie-neg)' : left || e.name === 'Net Return' ? 'var(--s1)' : 'var(--cl-totalColor)'; e.col = col;
          h += '<path class="rib2"' + tip(e.name, e.v) + ' d="M' + a + ' ' + y0 + 'C' + c + ' ' + y0 + ' ' + c + ' ' + y1 + ' ' + b + ' ' + y1 + 'v' + t + 'C' + c + ' ' + (y1 + t) + ' ' + c + ' ' + (y0 + t) + ' ' + a + ' ' + (y0 + t) + 'Z" style="fill:' + col + '"/><rect' + tip(e.name, e.v) + ' x="' + x + '" y="' + y + '" width="' + nw + '" height="' + Math.max(2, t) + '" rx="' + Math.min(5, t / 2) + '" style="fill:' + col + '"/>';
          ys.push(y + t / 2); y += t + gap; m += t;
        });
        spread(ys, 40, top + 4, H - 22).forEach(function (yy, i) { var e = live[i], px = left ? x - 10 : x + nw + 10, an = left ? 'end' : ''; h += tx(px, yy, 'v' + (e.name === 'Net Return' ? ' hot' : e.name === 'Shortfall' ? ' neg' : ''), fmt(e.v, 'moneyShort'), an) + tx(px, yy + 17, 'n', e.name, an); });
      }
      side(f.i, inn, true); side(f.o, out, false);
      var my = top + (H - top - 8 - total * k) / 2; h += '<rect x="' + mid + '" y="' + my + '" width="' + nw + '" height="' + total * k + '" rx="5" style="fill:var(--cl-ink)"/>' + tx(mid + nw / 2, my - 26, 'v', fmt(total, 'moneyShort'), 'middle') + tx(mid + nw / 2, my - 9, 'n', q.s < q.c ? 'Investment' : 'Savings', 'middle');
      return h;
    }
  }
};
function diagram(x, box, kind) {
  var A = CHARTS[kind] || CHARTS.area, now = null, to = null, q = null, raf = 0, W = 0, H = 0, id = 'roi' + (++uid);
  function paint() { W = box.clientWidth; H = box.clientHeight; if (!W || !H || !now) return; box.innerHTML = '<svg width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(q.title) + '">' + A.draw(now, q, W, H, id, x.design()) + '</svg>'; }
  x.off.push(function () { cancelAnimationFrame(raf); }); x.watch(box, paint); x.redraw.push(function () { requestAnimationFrame(paint); });
  if (A.hover) { box.addEventListener('pointermove', function (e) { if (now) A.hover(box, now, q, W, H, e, x); }); box.addEventListener('pointerleave', function () { if (now) A.hover(box, now, q, W, H, null, x); }); }
  return function (spec) {
    q = spec; to = A.frame(q); cancelAnimationFrame(raf); if (!now || K.reduce) { now = to; paint(); return; }
    var from = now, t0 = performance.now(); (function step(t) { var p = K.clamp((t - t0) / 420, 0, 1); now = p < 1 ? mix(from, to, 1 - Math.pow(1 - p, 3)) : to; paint(); if (p < 1) raf = requestAnimationFrame(step); })(t0);
  };
}

/* ---------------------------------------------------------------- navigation bars: the approved navigation-bar-ui, stretched to the column */
var NAV = { navOpacity: .3, navBlur: 14, navRefraction: .65, navShadow: .5, navRadius: 16, navPadding: 5, navGap: 2, navItemPadX: 10, navItemPadY: 9, navFontSize: 14, navFontWeight: 500, navStiffness: 75, navDamping: 15, navElasticity: .6, navMagnet: .25, navLabelLag: 3, navShine: .85, navDividerOpacity: .22,
  navIntelFill: .92, navIntelGlow: .75, navIntelGlowSize: 18, navIntelSpeed: 6, navIntelRing: 1, navIntelRingSpeed: 2.4, navIntelRingWidth: 1.6, navIntelTwinkle: .9 };
function wireNav(x, slot, options, d, label, change) {
  var el = document.createElement('nav'), timer = 0, last = null; slot.append(el); slot.classList.add('ie-nav');
  function look() { var D = x.design(), o = { layout: D.navShape === 'pill' ? 'pill' : 'rounded-rectangle', ink: D.ink, accent: D.theme === 'dark' ? D.ink : D.accentText, glow: D.theme === 'dark' ? .15 : .5, tint: D.theme === 'dark' ? '#48484e' : '#ffffff' }; Object.keys(NAV).forEach(function (k) { o[k.charAt(3).toLowerCase() + k.slice(4)] = D[k]; }); slot.dataset.theme = D.theme; return o; }
  var bar = C.mountNavBar(el, Object.assign(look(), { items: options.map(function (s) { return { id: s, label: s }; }), active: '', title: '', label: label, intelligence: options.filter(function (s) { return K.arr(d.intelligence).indexOf(s) >= 0; }), onSelect: function (id) { clearTimeout(timer); change(id); } }));
  if (d.selectOn === 'hover') {
/* only real movement counts, so a page that scrolls or redraws under a still pointer never changes the choice */
    var over = null; el.addEventListener('pointermove', function (e) { var b = e.pointerType === 'mouse' && (e.movementX || e.movementY) && e.target.closest('.nv-item'); if (!b || b === over) return; over = b; clearTimeout(timer); if (b.dataset.id !== last) timer = setTimeout(function () { change(b.dataset.id); }, 140); });
    el.addEventListener('pointerleave', function () { over = null; clearTimeout(timer); });
  }
  x.off.push(function () { clearTimeout(timer); bar.destroy(); }); x.redraw.push(function () { bar.set(look()); });
  return { set: function (id) { if (id !== last) { last = id; bar.select(id); } } };
}
function months(n) { return n + (n === 1 ? '-Month' : '-Months'); }
function years(n) { return n + (n === 1 ? ' Year' : ' Years'); }
function pages(d) { var show = function (s) { return K.arr(d.hidden).indexOf(s) < 0; }, y = []; for (var i = 1; i <= d.maxYears; i++) y.push(years(i)); return { assumptions: Object.keys(d.presets || {}).concat('Custom').filter(show), years: y.filter(show) }; }

I.define('roi-calculator', {
  label: 'ROI Calculator', use: 'Let the customer set the assumptions and see the return, the payback month and the working.',
  own: Object.assign({ numberWeight: 700, supportWeight: 400, navShape: 'rounded-rectangle' }, NAV), design: { chartHeight: 272 }, charts: CHARTS, pages: pages, titleCase: T,
  data: {
    kicker: 'Return on Investment', title: 'What Does the Platform Give Back?', sub: 'Move Each Assumption to Match Your Operation',
    chart: 'area', hidden: [], intelligence: ['Stretch', 'Custom', '3 Years'], selectOn: 'click', standOut: ['roi', 'net', 'paid'], preset: 'Conservative',
    presets: { Conservative: { rate: 28, cut: 10, cost: 5000, external: 15, hours: 15 }, Target: { rate: 32, cut: 15, cost: 6000, external: 20, hours: 20 }, Stretch: { rate: 38, cut: 20, cost: 7000, external: 30, hours: 25 } },
    savingsTitle: 'Savings', investTitle: 'Investment',
    inputs: [
      { key: 'rate', label: 'Warehouse Turnover Rate', min: 15, max: 45, step: 1, value: 28, format: 'percent' },
      { key: 'cut', label: 'Reduction in Turnover', min: 5, max: 25, step: 1, value: 10, format: 'percent' },
      { key: 'cost', label: 'Cost to Replace One Worker', min: 2500, max: 10000, step: 250, value: 5000, format: 'money' },
      { key: 'external', label: 'Robotics Roles Filled Within, Not Hired', min: 5, max: 40, step: 1, value: 15, format: 'percent' },
      { key: 'hours', label: 'Weekly Spreadsheet Admin', min: 5, max: 30, step: 1, value: 15, format: 'hours' }],
    invest: [
      { key: 'subscription', label: 'Platform Subscription per Year', min: 40000, max: 250000, step: 2500, value: 107500, format: 'money' },
      { key: 'setup', label: 'Setup, Once', min: 0, max: 100000, step: 2500, value: 25000, format: 'money' },
      { key: 'realised', label: 'Share of Savings Realised', min: 50, max: 100, step: 5, value: 100, format: 'percent' }],
    constants: { staff: 1000, roles: 400, hire: 8000, wage: 65 },
    drivers: [
      { label: 'Fewer Leavers to Replace', short: 'Turnover', monthly: 'staff*rate/100*cut/100*cost/12' },
      { label: 'External Robotics Hires Avoided', short: 'Robotics Hires', monthly: 'roles*external/100*hire/18', months: 18 },
      { label: 'Admin Hours Returned', short: 'Admin Time', monthly: 'hours*52*wage/12', optional: true, on: false }],
    optionalLabel: 'Count Admin Time as Savings', years: 1, maxYears: 3,
    note: 'Illustrative planning model. Assumes 1,000 floor staff, 400 changing roles over 18 months, $8,000 per external hire and $65 an hour for admin.'
  },
  tune: [['constants.staff', 'Floor Staff', 100, 5000, 50], ['constants.roles', 'Changing Roles', 0, 1000, 10], ['constants.hire', 'Cost per External Hire', 1000, 20000, 500], ['constants.wage', 'Admin Rate per Hour', 30, 150, 5]],
  render: function (d) {
    var hot = function (k) { return K.arr(d.standOut).indexOf(k) >= 0 ? ' hot' : ''; }, P = pages(d), range = function (s) { return K.range(Object.assign({}, s, { label: T(s.label) })); };
    var head = K.head({ kicker: '~', title: T(d.title), sub: T(d.sub) }, P.assumptions.length ? '<div data-c="preset"></div>' : '').replace(/<p class="cl-kick">.*?<\/p>/, d.kicker ? '<p class="cl-kick">' + esc(T(d.kicker)) + '</p>' : '');
    return head +
      K.sides(K.fig('Return on Investment', 'hero' + hot('roi')) + '<div class="ie-figs">' + [['Savings', 'savings'], ['Investment', 'investment'], ['Net Return', 'net'], ['Paid Back', 'paid']].map(function (l) { return K.fig(l[0], hot(l[1]).trim()); }).join('') + '</div>', K.plot((CHARTS[d.chart] || CHARTS.area).title).replace('ie-chart', 'roi-chart'), 'ie-res') +
      '<div class="ie-rule" data-a><div class="cl-side ie-set' + hot('sliders') + '"><div><h3 class="cl-h3">' + esc(T(d.savingsTitle)) + '</h3>' + d.inputs.map(range).join('') + '</div><div><h3 class="cl-h3">' + esc(T(d.investTitle)) + '</h3>' + d.invest.map(range).join('') +
      (P.years.length ? '<div class="ie-range roi-years"><p><span>Time Horizon</span></p><div data-c="years"></div></div>' : '') + (d.drivers.some(function (q) { return q.optional; }) ? '<div class="ie-line"><span>' + esc(T(d.optionalLabel)) + '</span><div data-c="extra"></div></div>' : '') + '</div></div></div>' + (d.note ? '<p class="cl-note" data-a>' + bold(K.md(d.note)) + '</p>' : '');
  },
  wire: function (root, d, x) {
    var all = d.inputs.concat(d.invest), V = {}, term = d.years, extra = d.drivers.some(function (q) { return q.optional && q.on; }), names = Object.keys(d.presets || {}), P = pages(d), at = function (s) { return root.querySelector('[data-c=' + s + ']'); };
    all.forEach(function (s) { V[s.key] = s.value; }); if (d.preset && d.presets[d.preset]) Object.assign(V, d.presets[d.preset]);
    var box = K.$$(root, '.ie-set .ie-range:not(.roi-years)'), ctl = all.map(function (s, i) { return K.wireRange(x, box[i], s, V[s.key], function (v) { V[s.key] = v; custom = false; draw(); }); });
    /* Custom keeps the current values; it is also where the bar goes once a slider leaves a preset */
    var custom = d.preset === 'Custom';
    var pre = at('preset') && wireNav(x, at('preset'), P.assumptions, d, 'Assumptions', function (s) { custom = s === 'Custom'; if (d.presets[s]) Object.assign(V, d.presets[s]); draw(); });
    var yr = at('years') && wireNav(x, at('years'), P.years, d, 'Time Horizon', function (s) { term = parseInt(s, 10); draw(); });
    var ex = at('extra') && K.wireSwitch(x, at('extra'), T(d.optionalLabel), extra, function (v) { extra = v; ex.set(v); draw(); });
    var f = K.$$(root, '.cl-fig'), pct = K.glide(x, f[0], function (v) { return fmt(v, 'percent'); }), cash = [1, 2, 3].map(function (n) { return K.glide(x, f[n], function (v) { return fmt(v, 'money'); }); });
    var chart = diagram(x, root.querySelector('.roi-chart'), d.chart), view = root.querySelector('.cl-tview');
    function draw() {
      var vars = Object.assign({}, d.constants, V), used = d.drivers.filter(function (q) { return !q.optional || extra; }), n = term * 12, share = V.realised == null ? 1 : V.realised / 100;
      function saved(m) { return used.reduce(function (a, q) { return a + K.earned(q, vars, m); }, 0) * share; }
      function spent(m) { return V.setup + V.subscription * Math.min(term, Math.floor(m / 12 + 1e-9) + 1); }
      /* paid back once savings pass the cost and stay past it, including at each yearly renewal */
      var back = null; for (var m = 0; m <= n + 1e-9; m += .05) { if (saved(m) >= spent(m)) { if (back == null) back = m; } else back = null; }
      var s = saved(n), c = spent(n), roi = c ? (s - c) / c * 100 : 0, paid = back == null ? 'Not Yet' : back < .05 ? 'At Once' : months(Math.ceil(back - 1e-6));
      all.forEach(function (q, i) { ctl[i].set(V[q.key]); }); if (yr) yr.set(years(term));
      var k = custom ? 'Custom' : names.filter(function (p) { return Object.keys(d.presets[p]).every(function (q) { return V[q] === d.presets[p][q]; }); })[0] || 'Custom'; if (pre) pre.set(k);
      pct(roi); cash[0](s); cash[1](c); cash[2](s - c); f[4].textContent = paid;
      [[0, roi < 0], [3, s < c], [4, back == null]].forEach(function (q) { f[q[0]].parentNode.classList.toggle('neg', q[1]); });
      chart({ title: 'Savings of ' + fmt(s, 'money') + ' against an investment of ' + fmt(c, 'money') + ' over ' + years(term), months: n, saved: saved, spent: spent, s: s, c: c, back: back, paid: paid,
        gains: used.map(function (q) { return { name: q.short || T(q.label), v: K.earned(q, vars, n) * share }; }), costs: [{ name: 'Subscription', v: -V.subscription * term }, { name: 'Setup', v: -V.setup }] });
      var rows = used.map(function (q) { return [T(q.label), fmt(K.earned(q, vars, n) * share, 'money')]; }); rows.push(['Savings', fmt(s, 'money')], ['Subscription, ' + years(term), fmt(-V.subscription * term, 'money')], ['Setup', fmt(-V.setup, 'money')], ['Net Return', fmt(s - c, 'money')]);
      view.innerHTML = K.table(['Working', 'Over ' + years(term)], rows, 'How the Return Is Worked Out');
      view.classList.toggle('neg', s < c);
      x.emit({ page: { assumptions: k, years: years(term) }, assumptions: Object.assign({}, V), years: term, adminCounted: extra, savings: Math.round(s), investment: Math.round(c), net: Math.round(s - c), roiPercent: Math.round(roi), paybackMonth: back == null ? null : Math.ceil(back - 1e-6) });
    }
    draw();
  }
});
})();
