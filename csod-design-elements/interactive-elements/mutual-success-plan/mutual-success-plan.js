/* mutual-success-plan: the 90-day mutual success plan as a calendar waffle. The plan and the current deliverable share a split thesis at the
   top, every working day to signature is one square coloured by its phase, and what each side is responsible for sits below.
   A navigation bar below switches between the phases, and so do the days. The signature date is worked back from a compelling event:
   event - weeks to go live = signature. signature - the plan's weeks = kick-off. Dates on a weekend or holiday move to the working day before.
     data.event         { label, date: 'YYYY-MM-DD' }: what the signature is anchored to
     data.lead          weeks needed between signature and the event
     data.phases        { from, to: weeks; name; stage: the stage of the deal; deliverable; color: optional; customer, supplier: [[role, expectation]] }
     data.selected      the phase shown first, from 1
     data.selectOn      'hover' (a click works too) | 'click'
     design.display     'card' | 'full' (fills the window; the whole design scales in proportion) */
(function () {
'use strict';
var I = window.csod.interactive, K = I.kit, esc = K.esc, T = K.titleCase, DAY = 864e5;
function iso(t) { return t.toISOString().slice(0, 10); }
function col(p, i) { return p.color || 'var(--s' + [1, 2, 4, 5][i % 4] + ')'; }
function length(d) { return Math.max.apply(null, d.phases.map(function (p) { return p.to; })); }
I.define('mutual-success-plan', {
  label: 'Mutual Success Plan', use: 'Agree a 90-day plan: a deliverable for each phase and a responsibility for each person.',
  own: Object.assign({}, K.NAV, { navItemPadX: 18, navShape: 'rounded-rectangle', display: 'card', screenMargin: 24, calloutWeight: 600, calloutColor: '', dayHeight: 40, dayGap: 5, dayRadius: 9, dayText: 13, dayAhead: .2, dayDone: .5, dayNow: 1, ripple: 14, signColor: '', hoverTint: .55, hoverBuild: .4, hoverFade: 2.4, separatorWidth: 2, separatorOpacity: .5, glideTime: .6, slide: 18 }),
  design: { heroSize: 34, headingSize: 34, bodySize: 15, kickerSize: 13 },
  scale: ['bodySize', 'kickerSize', 'headingSize', 'heroSize', 'shellPadding', 'gap', 'dayHeight', 'dayGap', 'dayRadius', 'dayText', 'navFontSize', 'navItemPadX', 'navItemPadY'],
  data: {
    kicker: 'Cornerstone Roadmap', title: '90-Day Mutual Success Plan', event: { label: 'Retail Audit', date: '2027-07-01' }, lead: 14, selected: 1, selectOn: 'hover', customer: 'Bramble', supplier: 'Cornerstone', signDay: 'Close',
    /* national days that fall on a weekday; add state holidays for the customer's sites */
    holidays: { '2026-12-25': 'Christmas Day', '2026-12-28': 'Boxing Day Holiday', '2027-01-01': 'New Year\u2019s Day', '2027-01-26': 'Australia Day', '2027-03-26': 'Good Friday', '2027-03-29': 'Easter Monday' },
    phases: [
      { from: 1, to: 2, name: 'Audit Scope', stage: 'Discovery', deliverable: 'Confirmed Retail Audit & Technical Scope', customer: [['Operations Director', 'Confirm automation timeline'], ['GM P&C', 'Share retail audit clauses']], supplier: [['Account Executive', 'Agree measures and owners'], ['Solution Consultant', 'Scope 9 sites and systems']] },
      { from: 3, to: 5, name: 'Walkthroughs', stage: 'Evaluation', deliverable: 'Validated Phased Rollout Blueprint', customer: [['GM P&C', 'Supply licence records'], ['Site Managers', 'Host site walks']], supplier: [['Solution Consultant', 'Run Role-Based walkthroughs'], ['Implementation Lead', 'Map one role structure']] },
      { from: 6, to: 8, name: 'Business Case', stage: 'Approval', deliverable: 'CFO-Ready Investment Case', customer: [['CFO', 'Validate figures and budget'], ['MSP Partner', 'Complete security review']], supplier: [['Account Executive', 'Deliver the proposal'], ['Value Consultant', 'Co-Build the value case']] },
      { from: 9, to: 12, name: 'Signature', stage: 'Close', deliverable: 'Signed Partnership & 30-Day Audit Launch', customer: [['CEO', 'Make the Go / No-Go decision'], ['CFO', 'Approve the contract']], supplier: [['Executive Sponsor', 'Lead the executive review'], ['Account Executive', 'Prepare the phase 01 kickoff']] }]
  },
  tune: [['lead', 'Weeks Needed to Go Live', 8, 20, 1]],
  render: function (d) {
    var P = d.phases;
    function stack(cls, f) { return '<div class="rm-stack ' + cls + '">' + P.map(function (p, i) { return f(p, i); }).join('') + '</div>'; }
    function side(l, a) { return '<h3 class="cl-h3">' + esc(l) + '</h3>' + stack('', function (p, i) { return '<ul class="rm-pan" data-i="' + i + '">' + p[a].map(function (q) { return '<li><span>' + esc(q[0]) + '</span><span class="ex">' + esc(T(q[1])) + '</span></li>'; }).join('') + '</ul>'; }); }
    return K.sides(K.head({ kicker: T(d.kicker), title: T(d.title), sub: '~' }).replace(' data-a', ''), '<div aria-live="polite">' + stack('rm-call', function (p, i) { return '<div class="rm-pan" data-i="' + i + '"><p class="ph">Phase ' + (i + 1) + ' Deliverable</p><p class="big">' + esc(T(p.deliverable)) + '</p><p class="dt"></p></div>'; }) + '</div>', 'rm-split') +
      '<div class="rm-plan" data-a style="--n:' + length(d) + '"><div class="rm-days" aria-hidden="true"></div></div>' +
      '<div class="rm-pick" data-a><div class="rm-nav"></div></div>' +
      '<div class="rm-teams">' + K.sides(side(d.customer, 'customer'), side(d.supplier, 'supplier'), 'ie-foot') + K.note(d) + '</div>';
  },
  wire: function (root, d, x) {
    var P = d.phases, H = length(d), sel = -1, hot = 0, last = 0, wait = 0, next = -1, $ = function (s) { return root.querySelector(s); }, all$ = function (s) { return K.$$(root, s); };
    var grid = $('.rm-days'), plan = $('.rm-plan'), pans = all$('.rm-pan');
    function shape() { root.dataset.display = x.design().display; } shape(); x.redraw.push(shape);
    /* the plan, worked back from the event */
    function work(t) { var k = t.getUTCDay(); return k > 0 && k < 6 && !(d.holidays && d.holidays[iso(t)]); }
    function before(t) { while (!work(t)) t = K.addDays(t, -1); return t; }
    function show(t) { return K.show(t, { day: 'numeric', month: 'long' }); }
    var sign = before(K.addDays(K.date(d.event.date), -d.lead * 7)), start = K.addDays(sign, -((sign.getUTCDay() + 6) % 7) - (H - 1) * 7), kick = start, due = P.map(function (p) { return p.to === H ? sign : before(K.addDays(start, p.to * 7 - 3)); });
    while (!work(kick)) kick = K.addDays(kick, 1);
    $('.cl-sub').textContent = 'Signature by ' + show(sign) + ', ' + d.lead + ' Weeks Before the ' + T(d.event.label); all$('.rm-call .rm-pan').forEach(function (n, i) { n.querySelector('.dt').textContent = (P[i].stage ? T(P[i].stage) + ' by ' : 'By ') + K.show(due[i], { month: 'long' }).slice(0, 3) + '-' + due[i].getUTCDate(); });
    /* the waffle: a column a week, a row a weekday. Holidays, and days after signature, stay uncoloured */
    var days = [], html = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(function (n, i) { return '<b style="--r:' + (i + 1) + '">' + n + '</b>'; }).join(''), month = -1;
    for (var w = 0; w < H; w++) {
      var f = K.addDays(start, w * 7 + 4); if (f > sign) f = sign;
      if (f.getUTCMonth() !== month) { month = f.getUTCMonth(); html += '<em style="--w:' + (w + 1) + '">' + K.show(f, { month: 'long' }) + '</em>'; }
      for (var k = 0; k < 5; k++) {
        var t = K.addDays(start, w * 7 + k), i = P.findIndex(function (p) { return w + 1 >= p.from && w + 1 <= p.to; }), end = iso(t) === iso(sign), free = i < 0 || !work(t) || t > sign;
        days.push({ i: free ? -1 : i, w: w, k: k, h: 0, g: 0 }); html += '<i data-n="' + (days.length - 1) + '" class="' + (free ? 'free' : end ? 'sign' : '') + '" style="--w:' + (w + 1) + ';--r:' + (k + 1) + (free ? '' : ';--c:' + col(P[i], i)) + '"><span>' + t.getUTCDate() + '</span>' + (end ? '<u>' + esc(d.signDay) + '</u>' : '') + '</i>';
      }
    }
    grid.innerHTML = html; var cells = K.$$(grid, 'i');
    var nav = K.wireNav(x, $('.rm-nav'), P.map(function (p, i) { return String(i); }), d, 'Phase', function (v) { pick(+v); }, P.map(function (p) { return p.name; }));
    /* the summary and deliverable arrive first, then what each side is responsible for */
    /* deliverable and responsibilities slide the way the bar is moving */
    function pick(i, still) {
      if (i === sel) return; var dir = i > sel ? 1 : -1, was = sel, from = was < 0 ? 0 : dir > 0 ? P[was].to : P[was].from - 2, D = x.design(), time = D.glideTime * 1000; sel = i; nav.set(String(i)); root.style.setProperty('--now', col(P[i], i));
      /* the colour spreads square by square from the phase you were on */
      cells.forEach(function (n, j) { var q = days[j]; n.style.setProperty('--d', still || K.reduce ? '0ms' : Math.max(0, (q.w - from) * dir * 1.6 + q.k) * D.ripple + 'ms'); n.classList.toggle('on', q.i === i); n.classList.toggle('done', q.i >= 0 && q.i < i); });
      pans.forEach(function (n) {
        var j = +n.dataset.i; n.getAnimations().forEach(function (a) { a.cancel(); }); n.classList.toggle('on', j === i); n.setAttribute('aria-hidden', String(j !== i)); if (still || K.reduce || !time) return;
        if (j === was) n.animate([{ opacity: 1, transform: 'none', visibility: 'visible' }, { opacity: 0, transform: 'translateX(' + -dir * D.slide * .6 + 'px)', visibility: 'visible' }], { duration: time * .2, easing: 'ease-out' });
        var late = n.closest('.rm-teams') ? .45 : .2; if (j === i) n.animate([{ opacity: 0, transform: 'translateX(' + dir * D.slide + 'px)' }, { opacity: 1, transform: 'none' }], { duration: time * .8, delay: time * late, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)' });
      });
      x.emit({ phase: i + 1, name: P[i].name, stage: P[i].stage, deliverable: P[i].deliverable, due: iso(due[i]), kickOff: iso(kick), signBy: iso(sign), event: d.event, weeksToGoLive: d.lead });
    }
    /* hover colour, as on cost-of-inaction: the squares under the pointer gain a light tint, crossing again adds to it, and it fades away */
    function warm(t) {
      var D = x.design(), s = Math.min(.05, Math.max(0, (t - last) / 1000)), busy = false; last = t;
      days.forEach(function (q, j) { if (!q.h && !q.g) return; q.h = Math.max(0, q.h - s / Math.max(.1, D.hoverFade)); q.g += (q.h - q.g) * (1 - Math.exp(-s / .08)); if (!q.h && q.g < .004) q.g = 0; else busy = true; cells[j].style.setProperty('--h', (q.g * D.hoverTint).toFixed(3)); });
      hot = busy ? requestAnimationFrame(warm) : 0;
    }
    function heat(n) { if (K.reduce) return; var c = days[n], B = x.design().hoverBuild; days.forEach(function (q) { var far = Math.hypot(q.w - c.w, q.k - c.k); if (q.i >= 0 && far < 2.3) q.h = Math.min(1, q.h + B * (1 - far / 2.3)); }); if (!hot) { last = performance.now(); hot = requestAnimationFrame(warm); } }
    /* a short pause stops a quick pass from flickering through every phase, and only real movement counts */
    function want(i) { if (i === next) return; next = i; clearTimeout(wait); if (i >= 0) wait = setTimeout(function () { pick(i); }, 80); }
    var over = -1;
    plan.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return; var c = e.target.closest('i'), n = c ? +c.dataset.n : -1; if (n >= 0 && n !== over) { over = n; heat(n); }
      if (d.selectOn === 'click' || !(e.movementX || e.movementY)) return; if (n >= 0 && days[n].i >= 0) want(days[n].i);
    });
    plan.addEventListener('pointerleave', function () { over = -1; want(-1); });
    grid.addEventListener('click', function (e) { var c = e.target.closest('i'); if (c && days[+c.dataset.n].i >= 0) pick(days[+c.dataset.n].i); });
    x.off.push(function () { cancelAnimationFrame(hot); clearTimeout(wait); });
    pick(K.clamp(Math.round(d.selected) - 1, 0, P.length - 1), true);
  }
});
})();
