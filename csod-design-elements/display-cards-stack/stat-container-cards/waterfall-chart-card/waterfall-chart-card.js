/* waterfall-chart-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('waterfall-chart-card', {
  type: 'waterfall-chart',
  check: function (d, bad) { var t = d.steps.reduce(function (a, s) { return a + s.delta; }, d.baseline); if (Math.abs(t - d.target_total) > 1e-6 * Math.max(1, Math.abs(d.baseline), Math.abs(t))) bad('baseline plus the steps is ' + +t.toFixed(4) + ', but target_total is ' + d.target_total); },
  map: function (d) {
    var less = d.decrease_label || 'Decrease', more = d.increase_label || 'Increase', low = !!d.lower_is_better;
    return { lessIsGood: low, gainLabel: low ? less : more, lossLabel: low ? more : less,
      steps: [{ label: d.baseline_label || 'Today', value: d.baseline, total: true }].concat(d.steps.map(function (s) { return { label: s.label, value: s.delta }; }), { label: d.target_label || 'Target', value: d.target_total, total: true }) };
  }
});
