/* scope-builder: a value pipeline in three stages. The open stage widens to show its execution steps beside the challenges they solve; the others
   fold to a headline and one figure. Adding steps fills the pipeline and crosses out each challenge once every step it needs is in scope.
     data.stages        { name, headline; overview: a sentence under it; value, valueLabel: the stage's figure; color: optional;
                          steps: [[name, summary]]; solves: [{ today, after, steps: the steps it needs, from 1 }] }
     data.scope         the steps in scope at the start, one list a stage, from 1
     data.selected      the stage open first, from 1; 0 opens with none chosen
     data.intro         the callout shown until a stage is chosen: { label, headline, overview }
     data.selectOn      'hover' (a click works too) | 'click'
     design.openShare   how much wider the open stage is than a folded one
     design.display     'card' | 'full' (fills the window; the whole design scales in proportion) */
(function () {
'use strict';
var I = window.csod.interactive, K = I.kit, esc = K.esc, T = K.titleCase;
function col(p, i) { return p.color || 'var(--s' + [1, 2, 4, 5][i % 4] + ')'; }
I.define('scope-builder', {
  label: 'Scope Builder', use: 'Agree what is in scope, step by step, and show which challenges each step solves.',
  own: { display: 'card', screenMargin: 24, calloutWeight: 600, calloutColor: '', openShare: 3.4, pipeHeight: 58, pipeRadius: 20, pipeLine: 1, stepHeight: 54, stepGap: 6, stepRadius: 12, stepText: 15, figureText: 34, inNow: 1, inRest: .5, stepTint: .4, outTint: .1, panelTint: .09, solvedWeight: 600, focusBlur: 2.5, focusFade: .35, focusTime: .7, separatorWidth: 2, separatorOpacity: .5, glideTime: .7, slide: 18 },
  design: { heroSize: 34, headingSize: 34, bodySize: 15, kickerSize: 13 },
  scale: ['bodySize', 'kickerSize', 'headingSize', 'heroSize', 'shellPadding', 'gap', 'pipeHeight', 'pipeRadius', 'stepHeight', 'stepGap', 'stepRadius', 'stepText', 'figureText', 'focusBlur'],
  data: {
    kicker: 'Cornerstone Solution', title: 'Value Pipeline', selected: 0, selectOn: 'hover', stepsLabel: 'Execution Steps', solvesLabel: 'Challenges Solved', scope: [[], [], []],
    intro: { label: 'Three Stages', headline: 'Protect, Stabilise, Transform', overview: 'Choose a stage to see its steps and the challenges they solve.' },
    stages: [
      { name: 'Protect', headline: 'Audit-Ready in One Click', overview: 'Every licence and course in one record, with evidence ready for the retailer.', value: '1,300', valueLabel: 'staff in one compliance record',
        steps: [['Load all 1,300 staff records', 'From your HRIS, by role and site'], ['Migrate spreadsheets and LMS', 'Past training records move across'], ['Automate renewals and alerts', 'Reminders 60 days before expiry'], ['Rehearse the retailer audit', 'Evidence report built and tested early']],
        solves: [{ today: 'No single view of licences', after: 'Every licence by role and site', steps: [1, 3, 4] }, { today: 'Spreadsheets and a free LMS', after: 'One system of record', steps: [2] }] },
      { name: 'Stabilise', headline: 'One Platform, One Bramble', overview: 'One onboarding path for every site, and common roles across three acquisitions.', value: '3 \u2192 1', valueLabel: 'acquisitions on one onboarding path',
        steps: [['Set 90-Day milestones', 'Clear onboarding from the first week'], ['Align roles across acquisitions', 'One definition for each role'], ['Launch a frontline leader program', 'For current and new supervisors'], ['Run quarterly Check-Ins', 'Tied to safety and retention goals']],
        solves: [{ today: 'Three acquisitions, different roles', after: 'Common roles and onboarding', steps: [1, 2] }, { today: 'Untrained supervisors', after: 'Leaders trained for shift outcomes', steps: [3] }, { today: '38% annual turnover', after: 'Faster onboarding, visible careers', steps: [1, 4] }] },
      { name: 'Transform', headline: 'Robotic Sites Staffed from Within', overview: 'Pathways from picker to technician, with readiness tracked before each go-live.', value: '400', valueLabel: 'changing roles staffed from within',
        steps: [['Map current and future skills', 'With the Operations Director'], ['Plan for every skill gap', 'Build, buy, borrow or automate'], ['Open technician pathways', '3 months before each site goes live'], ['Name successors', 'For site manager roles']],
        solves: [{ today: 'Around 400 roles changing', after: 'Readiness tracked site by site', steps: [1, 2, 3] }, { today: 'Thin site manager bench', after: 'Named successors, clear readiness', steps: [4] }] }]
  },
  tune: [],
  render: function (d) {
    var P = d.stages, id = 'sb' + Math.random().toString(36).slice(2, 7);
    function figure(p) { return '<p class="fg"><b>' + esc(p.value) + '</b><span>' + esc(T(p.valueLabel)) + '</span></p>'; }
    return K.sides(K.head({ kicker: T(d.kicker), title: T(d.title), sub: '~' }).replace(' data-a', ''), '<div aria-live="polite"><div class="sb-stack sb-call">' + P.map(function (p, i) { return '<div class="sb-pan" data-i="' + i + '"><p class="ph">Stage ' + (i + 1) + ': ' + esc(T(p.name)) + '</p><p class="big">' + esc(T(p.headline)) + '</p><p class="pr">' + esc(p.overview) + '</p></div>'; }).join('') + '<div class="sb-pan"><p class="ph">' + esc(T(d.intro.label)) + '</p><p class="big">' + esc(T(d.intro.headline)) + '</p><p class="pr">' + esc(d.intro.overview) + '</p></div></div></div>', 'sb-split') +
      '<div class="sb-line" data-a><div class="sb-pipe" role="tablist" aria-label="Stages">' + P.map(function (p, i) { return '<button type="button" role="tab" data-i="' + i + '" id="' + id + i + '" aria-controls="' + id + 'p' + i + '" style="--c:' + col(p, i) + '"><s></s><span>' + esc(T(p.name)) + '</span></button>'; }).join('') + '</div>' +
      '<div class="sb-cols">' + P.map(function (p, i) {
        return '<div class="sb-col" data-i="' + i + '" role="tabpanel" id="' + id + 'p' + i + '" aria-labelledby="' + id + i + '" style="--i:' + i + ';--c:' + col(p, i) + '"><div class="fo" aria-hidden="true"><p class="hl">' + esc(T(p.headline)) + '</p>' + figure(p) + '</div>' +
          '<div class="op"><div class="ex"><h3 class="cl-h3">' + esc(d.stepsLabel) + '</h3><div class="sts">' + p.steps.map(function (s, j) { return '<button type="button" class="st" data-j="' + j + '"><i><em>' + (j + 1) + '</em><svg viewBox="0 0 12 12" aria-hidden="true"><path pathLength="1" d="M2 6.5 5 9.2 10 3"/></svg></i><span><b>' + esc(T(s[0])) + '</b><small>' + esc(s[1]) + '</small></span></button>'; }).join('') + '</div></div>' +
          '<div class="ch"><h3 class="cl-h3">' + esc(d.solvesLabel) + '</h3><ul>' + p.solves.map(function (q, j) { return '<li data-m="' + j + '"><p class="td"><span>' + esc(T(q.today)) + '</span></p><p class="fix"><span>' + esc(T(q.after)) + '</span><span class="need"></span></p></li>'; }).join('') + '</ul>' + figure(p) + '</div></div></div>'; }).join('') + '</div></div>' + K.note(d);
  },
  wire: function (root, d, x) {
    var P = d.stages, sel = -2, wait = 0, next = -1, $ = function (s) { return root.querySelector(s); }, all$ = function (s) { return K.$$(root, s); };
    var on = P.map(function (p, i) { return p.steps.map(function (s, j) { return K.arr(d.scope[i]).indexOf(j + 1) >= 0; }); }), line = $('.sb-line'), tabs = all$('.sb-pipe button'), cols = all$('.sb-col'), pans = all$('.sb-call .sb-pan'), sts = cols.map(function (n) { return K.$$(n, '.st'); }), rows = cols.map(function (n) { return K.$$(n, 'li'); });
    /* both contents keep their final width while the stage moves, so no text rewraps on the way */
    function shape() {
      var D = x.design(), w = line.clientWidth, all = D.openShare + P.length - 1; root.dataset.display = D.display; line.style.setProperty('--t', K.reduce ? '0s' : D.glideTime + 's');
      line.style.setProperty('--ow', w * D.openShare / all + 'px'); line.style.setProperty('--fw', w / all + 'px'); line.style.setProperty('--cols', P.map(function (p, i) { return (i === sel ? D.openShare : 1) + 'fr'; }).join(' ')); line.classList.toggle('none', sel < 0);
    }
    function left(i, q) { return q.steps.filter(function (s) { return !on[i][s - 1]; }).length; }
    function draw() {
      var n = 0, all = 0, ok = 0, pr = 0;
      P.forEach(function (p, i) {
        var c = on[i].filter(Boolean).length; n += c; all += p.steps.length; tabs[i].style.setProperty('--f', c / p.steps.length);
        sts[i].forEach(function (b, j) { b.classList.toggle('in', on[i][j]); b.setAttribute('aria-pressed', String(on[i][j])); });
        rows[i].forEach(function (b, j) { var m = left(i, p.solves[j]); pr++; if (!m) ok++; b.classList.toggle('ok', !m); b.querySelector('.need').textContent = m ? 'Add ' + m + (m > 1 ? ' Steps' : ' Step') : 'Solved'; });
      });
      $('.cl-sub').textContent = n + ' of ' + all + ' Steps in Scope, ' + ok + ' of ' + pr + ' Challenges Solved';
      x.emit({ stage: sel + 1, name: sel < 0 ? '' : P[sel].name, scope: on.map(function (a) { return a.map(function (v, j) { return v ? j + 1 : 0; }).filter(Boolean); }), steps: n, solved: [].concat.apply([], P.map(function (p, i) { return p.solves.filter(function (q) { return !left(i, q); }).map(function (q) { return q.today; }); })) });
    }
    function pick(i, still) {
      if (i === sel) return; var dir = i > sel ? 1 : -1, none = P.length, was = sel < 0 ? none : sel, at = i < 0 ? none : i, D = x.design(), time = D.glideTime * 1000; sel = i; hint(-1); K.choose(tabs, [], i); if (i < 0) { tabs[0].tabIndex = 0; root.style.removeProperty('--now'); } else root.style.setProperty('--now', col(P[i], i)); shape();
      cols.forEach(function (n, j) { n.classList.toggle('on', i === j); n.querySelector('.op').inert = i !== j; });
      pans.forEach(function (n, j) {
        n.getAnimations().forEach(function (a) { a.cancel(); }); n.classList.toggle('on', j === at); n.setAttribute('aria-hidden', String(j !== at)); if (still || K.reduce || !time) return;
        if (j === was) n.animate([{ opacity: 1, transform: 'none', visibility: 'visible' }, { opacity: 0, transform: 'translateX(' + -dir * D.slide * .6 + 'px)', visibility: 'visible' }], { duration: time * .2, easing: 'ease-out' });
        if (j === at) n.animate([{ opacity: 0, transform: 'translateX(' + dir * D.slide + 'px)' }, { opacity: 1, transform: 'none' }], { duration: time * .8, delay: time * .2, fill: 'backwards', easing: 'cubic-bezier(.22,1,.36,1)' });
      });
      draw();
    }
    /* pointing at a step picks out the challenges it helps to solve, and pointing at a challenge picks out its steps */
    function hint(j, m) {
      if (sel < 0) return; var q = P[sel].solves;
      rows[sel].forEach(function (b, k) { b.classList.toggle('dim', j >= 0 && q[k].steps.indexOf(j + 1) < 0); });
      sts[sel].forEach(function (b, k) { b.classList.toggle('dim', m >= 0 && q[m].steps.indexOf(k + 1) < 0); });
    }
    /* the stage under the pointer stays sharp, and the other two blur out of focus */
    function focus(i) { [tabs, cols].forEach(function (a) { a.forEach(function (n, j) { n.classList.toggle('away', i >= 0 && i !== j); }); }); }
    function want(i) { if (i === next) return; next = i; clearTimeout(wait); if (i >= 0 && i !== sel) wait = setTimeout(function () { pick(i); }, 120); }
    line.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse' || !(e.movementX || e.movementY)) return; var a = e.target.closest('[data-i]'), b = e.target.closest('.st'), c = e.target.closest('li'); if (!a) return; focus(+a.dataset.i);
      if (+a.dataset.i === sel) hint(b ? +b.dataset.j : -1, c ? +c.dataset.m : -1); if (d.selectOn !== 'click') want(+a.dataset.i);
    });
    line.addEventListener('pointerleave', function () { want(-1); hint(-1); focus(-1); });
    line.addEventListener('focusin', function (e) { var b = e.target.closest('.st'); if (b && b.matches(':focus-visible')) hint(+b.dataset.j); if (e.target.matches(':focus-visible')) focus(+e.target.closest('[data-i]').dataset.i); });
    line.addEventListener('focusout', function (e) { if (!line.contains(e.relatedTarget) && !line.matches(':hover')) { focus(-1); hint(-1); } });
    cols.forEach(function (n, i) { n.addEventListener('click', function (e) { clearTimeout(wait); var b = e.target.closest('.st'); if (i !== sel) pick(i); else if (b) { on[i][+b.dataset.j] = !on[i][+b.dataset.j]; draw(); } }); });
    K.tabs(tabs, function (i) { clearTimeout(wait); pick(i); }); x.off.push(function () { clearTimeout(wait); });
    pick(K.clamp(Math.round(d.selected) - 1, -1, P.length - 1), true); x.redraw.push(shape); x.watch(line, shape);
  }
});
})();
