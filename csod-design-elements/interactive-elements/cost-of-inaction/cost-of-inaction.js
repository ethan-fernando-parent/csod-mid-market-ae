/* cost-of-inaction: the customer moves time, and sees the savings lost against deciding now.
   The cost is only what a decision would have avoided: data.drivers, summed month by month over data.months.
   One colour per saving on every diagram: solid is already missed, pale is still ahead.
   Needs navigation-bar-ui.js for the bar that switches diagrams (top right).
     data.view          the diagram shown first: area, columns, waterfall, flow, donut, waffle, bullet, butterfly, dumbbell or bar
     data.views         the diagrams offered in the navigation bar. One or none hides the bar
     data.intelligence  options with the csod intelligence background on hover. None by default
     design.display     'card' | 'full' (fills the window; the whole design scales in proportion) */
(function () {
'use strict';
var I = window.csod.interactive, K = I.kit, fmt = K.fmt, esc = K.esc, T = K.titleCase, tx = K.tx, months = K.months, COLORS = ['series1', 'series2', 'series4', 'series5'], PALE = .2, INK = 'var(--cl-ink)', GREY = 'var(--cl-totalColor)';
function col(i) { return 'var(--s' + [1, 2, 4, 5][i % 4] + ')'; }
function brief(v) { return fmt(v, 'moneyShort'); }
function rect(x, y, w, h, r, color, i, o) { return h < .2 || w < .2 ? '' : '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + Math.min(r, w / 2, h / 2).toFixed(1) + '" style="fill:' + color + (o == null ? '' : ';opacity:' + o.toFixed(2)) + '"' + (i == null ? '' : ' data-i="' + i + '"') + '/>'; }
/* rounded top, square base */
function bar(x, y, w, h, color, i, o) { var r = Math.min(6, w / 2, h); return h < .2 ? '' : '<path d="M' + x.toFixed(1) + ' ' + (y + h).toFixed(1) + 'v' + (r - h).toFixed(1) + 'q0 ' + -r + ' ' + r + ' ' + -r + 'h' + (w - 2 * r).toFixed(1) + 'q' + r + ' 0 ' + r + ' ' + r + 'v' + (h - r).toFixed(1) + 'Z" style="fill:' + color + ';opacity:' + (o == null ? 1 : o.toFixed(2)) + '" data-i="' + i + '"/>'; }
function line(x1, y1, x2, y2, cls, style) { return '<line class="' + cls + '" x1="' + x1 + '" x2="' + x2 + '" y1="' + y1 + '" y2="' + y2 + '"' + (style ? ' style="' + style + '"' : '') + '/>'; }
function pair(x, y, v, n, end) { return tx(x, y, 'val', v, end) + tx(x, y + 18, 'ax', n, end); }
function two(s) { var w = s.split(' '), k = Math.ceil(w.length / 2); return w.length < 2 ? [s] : [w.slice(0, k).join(' '), w.slice(k).join(' ')]; }
/* the money axis and dashed gridlines of the time chart, shared by every diagram that has an axis */
var L = 56, R = 14;
function grid(q, W, t, base) { var h = '', Y = function (v) { return base - (base - t) * v / q.max; }; for (var i = 0; i < 5; i++) { var v = q.max * i / 4; h += line(L, Y(v), W - R, Y(v), 'g') + tx(L - 10, Y(v) + 4, 'ax', brief(v), 'end'); } return { h: h, Y: Y }; }
function rule(q, W, Y) { return q.compare.value ? line(L, Y(q.compare.value), W - R, Y(q.compare.value), 'ref') + tx(W - R - 4, Y(q.compare.value) - 8, 'reft halo', T(q.compare.label), 'end') : ''; }
/* the parts of one total: each saving missed (solid), then each still kept (pale) */
function slices(q) { return q.dr.map(function (g, i) { return { v: g.lost, c: g.c, o: 1, i: i }; }).concat(q.dr.map(function (g, i) { return { v: g.all - g.lost, c: g.c, o: PALE, i: i }; })); }
function list(q, x, H, f) { var n = q.dr.length + 1, y = H / 2 - n * 23 + 14, h = ''; q.dr.forEach(function (g, i) { h += rect(x, y + 46 * i - 10, 12, 12, 4, g.c) + tx(x + 22, y + 46 * i, 'val', f(g.lost)) + tx(x + 22, y + 46 * i + 18, 'ax', g.name); }); y += 46 * (n - 1); return h + rect(x, y - 10, 12, 12, 4, GREY, null, .4) + tx(x + 22, y, 'val', f(q.kept)) + tx(x + 22, y + 18, 'ax', 'Kept'); }
function each(q) { return q.dr.map(function (g) { return [g.name, [[fmt(g.lost, 'money'), 'Missed', g.hex], [fmt(g.all - g.lost, 'money'), 'Kept', '']]]; }); }

var V = {
  area: { label: 'Area Over Time', nav: 'Over Time', title: 'Cost as Time Passes' },
  columns: { label: 'Stacked Columns', nav: 'Month by Month', title: 'Cost Month by Month',
    draw: function (q, W, H, D) {
      var t = 24, base = H - 30, a = grid(q, W, t, base), Y = a.Y, c = (W - L - R) / q.H, w = Math.min(D.barSize * 1.7, c * .62), h = a.h, every = c < 24 ? 3 : 1;
      for (var m = 1; m <= q.H; m++) {
        var x = L + c * (m - .5) - w / 2, y = base, o = PALE + (1 - PALE) * K.clamp(q.now - m + 1, 0, 1); h += '<rect x="' + (L + c * (m - 1)) + '" y="' + t + '" width="' + c + '" height="' + (base - t) + '" fill="transparent" data-i="' + (m - 1) + '"/>';
        q.dr.forEach(function (g, i) { var v = base - Y(g.at(m)), top = i === q.dr.length - 1, k = Math.max(0, v - (i ? 2 : 0)); h += top ? bar(x, y - v, w, k, g.c, m - 1, o) : rect(x, y - v, w, k, 0, g.c, m - 1, o); y -= v; });
        if (m % every === 0) h += tx(L + c * (m - .5), H - 6, 'ax', String(m), 'middle');
      }
      return h + rule(q, W, Y);
    },
    tips: function (q) { var a = []; for (var m = 1; m <= q.H; m++) a.push([q.date(m), q.dr.map(function (g) { return [fmt(g.at(m), 'money'), g.name, g.hex]; }).concat([[fmt(q.total(m), 'money'), 'Total', '']])]); return a; } },
  waterfall: { label: 'Waterfall', nav: 'Step by Step', title: 'What Waiting Takes Away',
    draw: function (q, W, H, D) {
      var t = 26, base = H - 46, small = W < 460, l0 = small ? 0 : L, a = small ? { h: line(0, base, W, base, 'join'), Y: function (v) { return base - (base - t) * v / Math.max(1, q.all); } } : grid(q, W, t, base), Y = a.Y, names = ['Decide Now'].concat(q.dr.map(function (g) { return g.name; }), [small ? 'Decide Later' : q.soon]), n = names.length, c = (W - l0 - (small ? 0 : R)) / n, w = Math.min(D.barSize * 4, c * .56), run = q.all, h = a.h;
      names.forEach(function (s, i) {
        var cx = l0 + c * (i + .5), g = i && i < n - 1 ? q.dr[i - 1] : null, v = g ? g.lost : run, top = Y(run); if (g) run -= v;
        h += g ? rect(cx - w / 2, top, w, Math.max(2, Y(run) - top), 6, g.c, i) : bar(cx - w / 2, top, w, base - top, GREY, i, i ? .55 : 1);
        if (i < n - 1) h += line(cx + w / 2, Y(run), cx + c - w / 2, Y(run), 'join');
        h += tx(cx, top - 9, 'val halo', (g && v > .5 ? '\u2212' : '') + brief(v), 'middle'); (c < 130 ? two(s) : [s]).forEach(function (l, j) { h += tx(cx, base + 20 + j * 16, 'ax', l, 'middle'); });
      });
      return h;
    },
    tips: function (q) { return [['Decide Now', [[fmt(q.all, 'money'), 'Savings', '']]]].concat(q.dr.map(function (g) { return [g.name, [[fmt(g.lost, 'money'), 'Missed', g.hex]]]; }), [[q.soon, [[fmt(q.kept, 'money'), 'Savings Left', '']]]]); } },
  flow: { label: 'Sankey Flow', nav: 'Where It Goes', title: 'Where the Savings Go',
    draw: function (q, W, H) {
      var small = W < 460, l = small ? 118 : 138, r = small ? 62 : 84, nw = 12, gap = 30, k = (H - 20 - gap * 2) / Math.max(1, q.all), x0 = l, x1 = W - r - nw, h = '', outs = [q.lost, q.kept], y = (H - q.all * k - gap * (q.dr.length - 1)) / 2, o0 = (H - q.all * k - gap) / 2, oy = [o0, o0 + q.lost * k + (q.lost ? gap : gap / 2)], start = oy.slice(), ys = [];
      q.dr.forEach(function (g, i) {
        var at = y; [g.lost, g.all - g.lost].forEach(function (v, j) { var t = v * k; if (t < .3) return; var a = x0 + nw, c = (a + x1) / 2, b = oy[j]; h += '<path class="rb" data-i="' + i + '" d="M' + a + ' ' + at + 'C' + c + ' ' + at + ' ' + c + ' ' + b + ' ' + x1 + ' ' + b + 'v' + t + 'C' + c + ' ' + (b + t) + ' ' + c + ' ' + (at + t) + ' ' + a + ' ' + (at + t) + 'Z" style="fill:' + g.c + ';opacity:' + (j ? PALE * .8 : .62) + '"/>'; at += t; oy[j] += t; });
        h += rect(x0, y, nw, Math.max(2, g.all * k), 5, g.c, i); ys.push(y + g.all * k / 2); y += g.all * k + gap;
      });
      K.spread(ys, 44, 14, H - 22).forEach(function (yy, i) { h += pair(x0 - 14, yy - 2, brief(q.dr[i].all), q.dr[i].name, 'end'); });
      var ends = K.spread(outs.map(function (v, j) { return start[j] + v * k / 2; }), 44, 14, H - 22); outs.forEach(function (v, j) { if (v < .5) return; h += rect(x1, start[j], nw, Math.max(2, v * k), 5, j ? GREY : INK, q.dr.length + j) + pair(x1 + nw + 14, ends[j] - 2, brief(v), j ? 'Kept' : 'Missed'); }); return h;
    },
    tips: function (q) { return each(q).concat([['Missed', q.dr.map(function (g) { return [fmt(g.lost, 'money'), g.name, g.hex]; })], ['Kept', q.dr.map(function (g) { return [fmt(g.all - g.lost, 'money'), g.name, g.hex]; })]]); } },
  donut: { label: 'Donut', nav: 'Share', title: 'Share of Savings Missed',
    draw: function (q, W, H, D) {
      var small = W < 460, all = Math.max(1, q.all), r = Math.min(H - 12, W * (small ? .46 : .5)) / 2, th = Math.min(D.donutThickness * 1.25, r * .34), Q = r - th / 2, side = small ? 134 : 170, cx = (W - side) / 2, cy = H / 2, c = 2 * Math.PI * Q, a = 0, h = '';
      slices(q).forEach(function (s) { var len = c * s.v / all, g = len > 5 ? 3 : 0; if (len > .3) h += '<circle cx="' + cx + '" cy="' + cy + '" r="' + Q + '" fill="none" stroke-width="' + th + '" stroke-dasharray="' + (len - g) + ' ' + (c - len + g) + '" stroke-dashoffset="' + -(a + g / 2) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')" style="stroke:' + s.c + ';opacity:' + s.o + '" data-i="' + s.i + '"/>'; a += len; });
      return h + tx(cx, cy + 6, 'mid', Math.round(q.lost / all * 100) + '%', 'middle') + tx(cx, cy + 28, 'ax', 'Missed', 'middle') + list(q, cx + r + (small ? 16 : 36), H, brief);
    }, tips: each },
  waffle: { label: 'Waffle', nav: 'Out of 100', title: 'Out of Every $100 in Savings',
    draw: function (q, W, H) {
      var small = W < 460, s = Math.min(H - 4, W - (small ? 136 : 190)), g = 5, c = (s - g * 9) / 10, x0 = (W - s - (small ? 134 : 170)) / 2, y0 = (H - s) / 2, all = Math.max(1, q.all), sum = 0, ends = slices(q).map(function (p) { sum += p.v / all * 100; return { to: Math.round(sum), p: p }; }), h = '';
      for (var i = 0; i < 100; i++) { var e = ends.filter(function (z) { return i < z.to; })[0]; h += rect(x0 + (i % 10) * (c + g), y0 + Math.floor(i / 10) * (c + g), c, c, 6, e ? e.p.c : GREY, e ? e.p.i : null, e ? e.p.o : .2); }
      var by = q.dr.map(function (d, i) { return ends[i].to - (i ? ends[i - 1].to : 0); }), k = q.dr.length ? 100 - ends[q.dr.length - 1].to : 0;
      return h + list(Object.assign({}, q, { kept: k, dr: q.dr.map(function (d, i) { return { lost: by[i], c: d.c, name: d.name }; }) }), x0 + s + (small ? 16 : 36), H, function (v) { return '$' + v; });
    }, tips: each },
  bullet: { label: 'Bullet', nav: 'Against Cost', title: 'Missed Against Platform Cost',
    draw: function (q, W, H, D) {
      var x0 = 2, x1 = W - 4, X = function (v) { return x0 + (x1 - x0) * v / q.max; }, b = Math.min(D.barSize * 4, H * .26), y = H / 2 - b / 2, x = x0, cx = X(q.compare.value), end = cx > W * .6, h = '';
      for (var i = 0; i < 5; i++) h += line(X(q.max * i / 4), y - 18, X(q.max * i / 4), y + b + 18, 'g') + (W < 460 && i % 2 ? '' : tx(X(q.max * i / 4), y + b + 38, 'ax', brief(q.max * i / 4), i === 4 ? 'end' : i ? 'middle' : ''));
      slices(q).forEach(function (s) { var w = X(s.v) - x0; h += rect(x, y, w - (w > 4 ? 2 : 0), b, 7, s.c, s.i, s.o); x += w; });
      return h + (q.compare.value ? line(cx, y - 12, cx, y + b + 12, 'mark') + tx(W < 460 ? 0 : cx + (end ? -8 : 8), y - 26, 'reft halo', T(q.compare.label) + ', ' + brief(q.compare.value), end && W >= 460 ? 'end' : '') : '');
    }, tips: each },
  butterfly: { label: 'Butterfly', nav: 'Side by Side', title: 'Missed and Kept, Side by Side',
    draw: function (q, W, H, D) {
      var n = Math.max(1, q.dr.length), row = Math.min((H - 24) / n, 110), y0 = 24 + (H - 24 - row * n) / 2, half = W / 2, room = half - 62, b = Math.min(D.barSize * 2, row * .36), max = 1, h = tx(half - 14, 14, 'ax', 'Missed', 'end') + tx(half + 14, 14, 'ax', 'Kept') + line(half, 0, half, H, 'join'); q.dr.forEach(function (g) { max = Math.max(max, g.all); });
      q.dr.forEach(function (g, i) { var cy = y0 + row * (i + .5) + 12, a = room * g.lost / max, k = room * (g.all - g.lost) / max; h += tx(half, cy - b / 2 - 11, 'ax halo', g.name, 'middle') + rect(half - 2 - a, cy - b / 2, a, b, 7, g.c, i) + rect(half + 2, cy - b / 2, k, b, 7, g.c, i, PALE * 1.6) + tx(half - a - 12, cy + 5, 'val', brief(g.lost), 'end') + tx(half + k + 12, cy + 5, 'val', brief(g.all - g.lost)); });
      return h;
    }, tips: each },
  dumbbell: { label: 'Dumbbell', nav: 'Now and Later', title: 'Savings Now and Later',
    draw: function (q, W, H) {
      var rows = q.dr.concat(q.dr.length > 1 ? [{ name: 'Total', all: q.all, lost: q.lost, c: INK }] : []), small = W < 520, l = small ? 0 : 118, top = 26, row = (H - top) / Math.max(1, rows.length), X = function (v) { return l + 56 + (W - l - 124) * v / Math.max(1, q.all); }, h = '<circle class="hollow" cx="7" cy="9" r="6" style="stroke:' + GREY + '"/>' + tx(20, 14, 'ax', 'Decide Now') + '<circle cx="117" cy="9" r="6" style="fill:' + GREY + '"/>' + tx(130, 14, 'ax', q.soon);
      rows.forEach(function (g, i) { var cy = top + row * (i + .5) + (small ? 8 : 0), a = X(g.all), k = X(g.all - g.lost), near = a - k < 18; h += tx(0, small ? cy - 18 : cy + 5, 'ax', g.name) + line(l, cy, W, cy, 'g') + line(k, cy, a, cy, 'link', 'stroke:' + g.c) + '<circle class="hollow" cx="' + a + '" cy="' + cy + '" r="8" style="stroke:' + g.c + '" data-i="' + i + '"/><circle cx="' + k + '" cy="' + cy + '" r="8" style="fill:' + g.c + '" data-i="' + i + '"/>' + (near ? '' : tx(k - 16, cy + 5, 'val halo', brief(g.all - g.lost), 'end')) + tx(a + 16, cy + 5, 'val halo', brief(g.all)); });
      return h;
    }, tips: function (q) { return each(q).concat([['Total', [[fmt(q.lost, 'money'), 'Missed', ''], [fmt(q.kept, 'money'), 'Kept', '']]]]); } },
  bar: { label: 'Split Bar', nav: 'Split', title: 'How the Savings Split',
    draw: function (q, W, H, D) {
      var all = Math.max(1, q.all), b = Math.min(D.barSize * 5, H * .32), y = H / 2 - b / 2 + 12, x = 0, cut = W * q.lost / all, h = '';
      slices(q).forEach(function (s) { var w = W * s.v / all; h += rect(x, y, w - (w > 4 ? 3 : 0), b, 10, s.c, s.i, s.o); x += w; });
      return h + (q.lost > 0 ? pair(0, y - 36, brief(q.lost), 'Missed') : '') + pair(W, y - 36, brief(q.kept), 'Kept', 'end') + tx(0, y + b + 26, 'ax', q.date(0)) + tx(W, y + b + 26, 'ax', q.date(q.H), 'end') + (cut > 110 && cut < W - 110 ? tx(cut, y + b + 26, 'ax', q.date(q.now), 'middle') : '');
    }, tips: each }
};
function offered(d) { return K.arr(d.views).filter(function (v) { return V[v]; }); }
function tick(s) { return '<li><span class="ie-tick"><svg viewBox="0 0 12 12"><path d="M3 3l6 6M9 3l-6 6"/></svg></span><span>' + esc(T(s)) + '</span><span class="st"></span></li>'; }

I.define('cost-of-inaction', {
  label: 'Cost of Inaction', use: 'Turn a delayed decision into a figure the customer can date.', catalog: V,
  own: Object.assign({}, K.NAV, { navItemPadX: 14, navShape: 'rounded-rectangle', display: 'card', screenMargin: 24, calloutWeight: 400, calloutColor: '', pipeHeight: 60, pipeGap: 60, pipeLine: 1, pipeLineHeight: 38, pipeLineOpacity: .28, pipeText: 15, pipeHover: .7, pipeBuild: .4, pipeFade: 3, pipeHoverColor: '', separatorWidth: 2, separatorOpacity: .5, missedColor: '#c2410c' }), design: { heroSize: 84, chartHeight: 212 },
  /* everything that grows or shrinks together in the full-screen display */
  scale: ['bodySize', 'kickerSize', 'headingSize', 'heroSize', 'figureSize', 'shellPadding', 'gap', 'chartHeight', 'pipeHeight', 'pipeGap', 'pipeText', 'navFontSize', 'navItemPadX', 'navItemPadY', 'navPadding'],
  data: {
    kicker: 'Cost of Inaction', title: 'What Does Waiting Cost?', sub: 'Move Through Time to See What a Later Decision Gives Up', start: '2026-12-01',
    view: 'area', views: ['area', 'bullet', 'columns', 'waterfall', 'flow'], intelligence: [], selectOn: 'click',
    months: 12, value: 4, timeLabel: 'Time Without a Decision', resultLabel: 'Savings Given Up',
    constants: { staff: 1000, rate: 28, cut: 10, cost: 5000, roles: 400, external: 15, hire: 8000, hours: 15, wage: 65 },
    drivers: [
      { label: 'Leavers Still Being Replaced', short: 'Turnover', monthly: 'staff*rate/100*cut/100*cost/12', on: true },
      { label: 'Robotics Roles Hired Externally', short: 'Robotics Hiring', monthly: 'roles*external/100*hire/18', months: 18, on: true },
      { label: 'Admin Hours on Spreadsheets', short: 'Admin Time', monthly: 'hours*52*wage/12', on: false }],
    compare: { label: 'Year-One Platform Cost', value: 132500 }, countedTitle: 'What Is Counted', missedTitle: 'What Is Missed',
    events: [{ month: 7, label: 'Retail Audit', detail: 'Assumed date' }, { month: 9, label: 'Robotics, Site 1' }, { month: 13, label: 'Robotics, Site 2' }, { month: 17, label: 'Robotics, Site 3' }],
    note: 'Illustrative planning model using the conservative ROI assumptions. Audit and go-live dates are assumptions to confirm.'
  },
  tune: [['value', 'Months Without a Decision', 0, 12, 1], ['months', 'Months in the Pipeline', 6, 24, 1], ['compare.value', 'Year-One Platform Cost', 0, 400000, 2500], ['constants.staff', 'Floor Staff', 100, 5000, 50], ['constants.rate', 'Turnover Rate', 5, 60, 1], ['constants.cut', 'Reduction in Turnover', 1, 30, 1], ['constants.cost', 'Cost to Replace One Worker', 1000, 20000, 250], ['constants.external', 'Robotics Roles Filled Within', 5, 60, 1]],
  render: function (d) {
    var n = Math.round(K.clamp(d.months, 1, 36)), seg = '', ev = d.events.filter(function (e) { return e.month <= n; }); for (var i = 1; i <= n; i++) seg += '<span>' + i + '</span>';
    /* two equal halves with the month bar between them, so the bar always sits on the middle line of the glass */
    return '<div class="half">' + K.head({ kicker: d.kicker && '~', title: T(d.title), sub: T(d.sub) }, offered(d).length > 1 ? '<div data-c="views"></div>' : '').replace('>~<', '>' + esc(T(d.kicker)) + '<') +
      K.sides(K.fig(T(d.resultLabel), 'hero') + '<p class="when"></p><div class="ie-figs">' + K.fig('Each Month') + K.fig('Each Working Day') + '</div>', K.plot(V.area.title).replace('<div class="cl-line ie-chart"></div>', '<div class="coi-stage"><div class="cl-line ie-chart"></div><div class="cl-line coi-chart"></div></div>'), 'ie-res') +
      '</div><div class="ie-time" data-a><p class="lab"><span class="cl-h3">' + esc(T(d.timeLabel)) + '</span><output></output></p><div class="track" style="--n:' + n + '"><div class="slot"></div><div class="segs" aria-hidden="true">' + seg + '</div></div></div><div class="half">' +
      K.sides('<h3 class="cl-h3">' + esc(T(d.countedTitle)) + '</h3>' + d.drivers.map(function (q, i) { return '<div class="ie-line"><span><i class="ie-dotk" style="--c:' + col(i) + '"></i>' + esc(T(q.label)) + '</span><div class="slot"></div></div>'; }).join(''),
        '<h3 class="cl-h3">' + esc(T(d.missedTitle)) + '</h3><ul class="ie-events">' + d.drivers.map(function (q) { return tick(q.short || q.label); }).join('') + ev.map(function (e) { return tick(e.label); }).join('') + '</ul>', 'ie-foot') + K.note(d) + '</div>';
  },
  wire: function (root, d, x) {
    var H = Math.round(K.clamp(d.months, 1, 36)), now = K.clamp(Math.round(d.value), 0, H), pos = now, view = V[d.view] ? d.view : 'area', on = d.drivers.map(function (q) { return q.on !== false; }), start = K.date(d.start), raf = 0, events = d.events.filter(function (e) { return e.month <= H; });
    var $ = function (s) { return root.querySelector(s); }, all$ = function (s) { return K.$$(root, s); }, f = all$('.ie-res .cl-fig'), cells = all$('.segs span'), li = all$('.ie-events li'), title = $('.ie-res .cl-headrow .cl-h3'), tview = $('.cl-tview'), timeBox = $('.ie-chart'), box = $('.coi-chart'), segs = $('.segs'), track = $('.track'), last = d.drivers.length - 1;
    var money = function (v) { return fmt(v, 'money'); };
    function shape() { root.dataset.display = x.design().display; } shape(); x.redraw.push(shape);
    function at(m, o) { return K.show(K.addMonths(start, Math.floor(m + 1e-9)), o || { month: 'long', year: 'numeric' }); }
    function when(m) { return at(m, { month: 'short', year: 'numeric' }); }
    function one(i, m) { return on[i] ? K.earned(d.drivers[i], d.constants, m) : 0; }
    function upto(k, m) { var a = 0; for (var i = 0; i <= k; i++) a += one(i, m); return a; }
    /* every figure and diagram follows one moving point in time, so a change glides instead of jumping */
    function go(m) {
      cancelAnimationFrame(raf); now = K.clamp(Math.round(m), 0, H); var from = pos, t0 = performance.now(); if (K.reduce || from === now) { pos = now; draw(); return; }
      (function step(t) { var p = K.clamp((t - t0) / 380, 0, 1); pos = p < 1 ? from + (now - from) * (1 - Math.pow(1 - p, 3)) : now; draw(p < 1); if (p < 1) raf = requestAnimationFrame(step); })(t0);
    }
    x.off.push(function () { cancelAnimationFrame(raf); });
    /* the approved glass slider carries the fill, the keyboard and screen readers. The months sit on top, so a click lands on a whole month */
    var sl = K.control(x, $('.track .slot'), 'GlassSlider', { min: 0, max: H, step: 1, value: now, showThumb: false, 'aria-label': T(d.timeLabel), tint: 'var(--cl-accent)', onChange: go }), cell = function (e) { var r = segs.getBoundingClientRect(); return K.clamp(Math.ceil((e.clientX - r.left) / r.width * H), 1, H); };
    /* hover colour: every month the pointer crosses gains a light tint, crossing again adds to it, and it fades away over pipeFade seconds.
       heat is where each month is heading, glow is what shows. One soft gradient, so the months blend into each other */
    var heat = cells.map(function () { return 0; }), glow = heat.slice(), over = -1, hot = 0, was = 0;
    /* a light mint ahead of the chosen month, and only a faint shine on the chosen ones, so the selection always reads first */
    function shade(at, g, lit) { var D = x.design(), dark = D.theme === 'dark', c = lit ? '#fff' : D.pipeHoverColor || (dark ? 'var(--cl-accent)' : 'color-mix(in srgb,var(--cl-accent) 58%,#fff)'); return 'color-mix(in srgb,' + c + ' ' + (g * D.pipeHover * (lit ? .3 : dark ? .7 : 1) * 100).toFixed(1) + '%,transparent) ' + (at * 100).toFixed(2) + '%'; }
    function tint() {
      if (!glow.some(function (g) { return g > .004; })) { segs.style.backgroundImage = ''; return; }
      var edge = pos / H, stops = [], mid = function (i) { return (i + .5) / H; }, level = function (p) { var k = K.clamp(p * H - .5, 0, H - 1), i = Math.floor(k); return glow[i] + ((glow[i + 1] == null ? glow[i] : glow[i + 1]) - glow[i]) * (k - i); };
      glow.forEach(function (g, i) { if (mid(i) < edge) stops.push(shade(mid(i), g, true)); });
      if (edge > 0 && edge < 1) stops.push(shade(edge, level(edge), true), shade(edge, level(edge), false));
      glow.forEach(function (g, i) { if (mid(i) >= edge) stops.push(shade(mid(i), g, false)); });
      segs.style.backgroundImage = 'linear-gradient(90deg,' + (stops.length > 1 ? stops : stops.concat(stops)).join(',') + ')';
    }
    function warm(t) {
      var D = x.design(), s = Math.min(.05, Math.max(0, (t - was) / 1000)), busy = false; was = t;
      heat = heat.map(function (h, i) { return Math.max(i === over ? D.pipeBuild : 0, h - s / Math.max(.1, D.pipeFade)); });
      glow = glow.map(function (g, i) { var n = g + (heat[i] - g) * (1 - Math.exp(-s / .09)); if (Math.abs(heat[i] - n) < .003) n = heat[i]; if (n !== heat[i] || heat[i] > (i === over ? D.pipeBuild : 0)) busy = true; return n; });
      tint(); hot = busy ? requestAnimationFrame(warm) : 0;
    }
    function wake() { if (K.reduce) { glow = heat.map(function (h, i) { return i === over ? x.design().pipeBuild : 0; }); tint(); } else if (!hot) { was = performance.now(); hot = requestAnimationFrame(warm); } }
    function cross(i) {
      if (i === over) return; var add = x.design().pipeBuild, from = over < 0 ? i : over, dir = i > from ? 1 : -1;
      /* a fast pointer can skip months, so fill in the ones between */
      for (var k = over < 0 ? i : from + dir; ; k += dir) { heat[k] = Math.min(1, heat[k] + add); if (k === i) break; }
      over = i; wake();
    }
    x.off.push(function () { cancelAnimationFrame(hot); });
    segs.addEventListener('pointermove', function (e) { var m = cell(e); cross(m - 1); x.tip(e.clientX, e.clientY + 18, 'Decide in ' + at(m), [[money(upto(last, m)), 'Given Up', '']]); e.stopPropagation(); });
    segs.addEventListener('pointerleave', function () { over = -1; wake(); x.untip(); });
    /* the first month, chosen again, goes back to deciding now */
    segs.addEventListener('click', function (e) { var m = cell(e); go(m === 1 && now === 1 ? 0 : m); });
    x.watch(track, function () { track.classList.toggle('tight', track.clientWidth / H < 24); });
    var sw = d.drivers.map(function (q, i) { return K.wireSwitch(x, all$('.ie-line .slot')[i], T(q.label), on[i], function (v) { on[i] = v; sw[i].set(v); draw(); }); });
    var names = {}; Object.keys(V).forEach(function (k) { names[k] = d.names && d.names[k] || V[k].nav; });
    var nav = $('[data-c=views]') && K.wireNav(x, $('[data-c=views]'), offered(d), d, 'Diagram', function (v) { if (v === view) return; view = v; if (!K.reduce) $('.coi-stage').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 360, easing: 'ease-out' }); draw(); }, names);
    var time = K.chart(x, timeBox, go), q = null;
    function other() { var W = box.clientWidth, h = box.clientHeight; if (view === 'area' || !W || !h || !q) return; box.innerHTML = '<svg width="' + W + '" height="' + h + '" role="img" aria-label="' + esc(V[view].title + ': ' + money(q.lost) + ' missed') + '">' + V[view].draw(q, W, h, x.design()) + '</svg>'; }
    x.watch(box, other); x.redraw.push(function () { requestAnimationFrame(other); });
    box.addEventListener('pointermove', function (e) { var m = e.target.closest('[data-i]'), t = m && V[view].tips(q)[+m.dataset.i]; if (t) x.tip(e.clientX, e.clientY + 14, t[0], t[1]); else x.untip(); }); box.addEventListener('pointerleave', x.untip);
    function draw(live) {
      var all = upto(last, H), lost = upto(last, pos), kept = all - lost, D = x.design(), a = Math.min(H - 1, Math.max(0, now)), step = upto(last, a + 1) - upto(last, a), whole = Math.floor(pos + 1e-6), share = d.compare.value ? lost / d.compare.value : 0, max = K.niceMax(Math.max(d.compare.value, all) * 1.02);
      f[0].textContent = money(lost); f[1].textContent = money(step); f[2].textContent = money(step * 12 / 260);
      $('.when').innerHTML = whole <= 0 ? 'Deciding in <b class="em">' + esc(at(0)) + '</b> gives up nothing.' : 'Deciding in <b class="em">' + esc(at(whole)) + '</b> instead of ' + esc(at(0)) + '.' + (share ? ' That is ' + (share >= 1 ? fmt(share, 'times') : fmt(share * 100, 'percent')) + ' the ' + esc(d.compare.label.toLowerCase()) + '.' : '');
      sl.set({ value: pos, 'aria-valuetext': months(whole) + ', ' + money(lost) + ' given up' }); $('.ie-time output').textContent = whole ? months(whole) : 'Decide Now'; cells.forEach(function (c, i) { c.classList.toggle('on', i < pos - .5); }); tint();
      li.forEach(function (n, i) { var e = events[i - d.drivers.length], hit = e ? pos >= e.month - 1e-6 : one(i, pos) > .5; n.classList.toggle('on', hit); n.classList.toggle('uncounted', !e && !on[i]); n.lastChild.textContent = e ? (hit ? 'Missed' : when(e.month)) : money(one(i, pos)); });
      if (nav) nav.set(view); title.textContent = V[view].title; timeBox.classList.toggle('hide', view !== 'area'); box.classList.toggle('hide', view === 'area');
      q = { H: H, now: pos, max: max, all: all, lost: lost, kept: kept, soon: whole ? 'Decide ' + when(whole) : 'Decide Later', total: function (m) { return upto(last, m); }, date: when, compare: d.compare,
        dr: d.drivers.map(function (g, i) { return { name: T(g.short || g.label), c: col(i), hex: D[COLORS[i % 4]], all: one(i, H), lost: one(i, pos), at: function (m) { return one(i, m); } }; }).filter(function (g, i) { return on[i]; }) };
      if (view === 'area') time.draw({ title: T(d.resultLabel) + ' over time: ' + money(lost) + ' after ' + months(whole), months: H, max: max, head: pos, rule: d.compare.value ? { value: d.compare.value, label: T(d.compare.label) } : null,
        series: d.drivers.map(function (g, i) { return { name: g.label, color: col(i), area: true, solid: true, at: function (m) { return upto(i, m); }, base: function (m) { return i ? upto(i - 1, m) : 0; } }; }).filter(function (g, i) { return on[i]; }),
        dots: events.map(function (e) { return { m: e.month, label: at(e.month), tip: T(e.label) + (e.detail ? ' (' + e.detail.toLowerCase() + ')' : ''), on: pos >= e.month }; }),
        xLabel: function (m) { return at(m, { month: 'short', year: '2-digit' }); }, tipTitle: function (m) { return at(m); }, rows: function (m) { return d.drivers.map(function (g, i) { return on[i] ? [money(one(i, m)), T(g.label), D[COLORS[i % 4]]] : null; }).filter(Boolean).concat([[money(upto(last, m)), 'Total', '']]); } });
      else other();
      if (live) return;
      var rows = []; for (var m = 0; m <= H; m += H > 12 ? 4 : 2) rows.push([when(m), m ? months(m) : 'None', money(upto(last, m)), money(all - upto(last, m))]);
      tview.innerHTML = K.table(['Decide In', 'Delay', 'Given Up', 'Kept'], rows, 'Cost by Decision Date');
      x.emit({ view: view, months: now, decideIn: at(now), missed: Math.round(lost), kept: Math.round(kept), ifDecidedNow: Math.round(all), perMonth: Math.round(step), counted: d.drivers.filter(function (g, i) { return on[i]; }).map(function (g) { return g.label; }), eventsMissed: events.filter(function (e) { return now >= e.month; }).map(function (e) { return e.label; }) });
    }
    draw();
  }
});
})();
