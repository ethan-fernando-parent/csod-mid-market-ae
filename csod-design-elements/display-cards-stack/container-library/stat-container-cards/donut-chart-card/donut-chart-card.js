/* donut-chart-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('donut-chart-card', {
  type: 'donut-chart',
  check: function (d, bad) { var t = d.slices.reduce(function (a, q) { return a + q.value; }, 0); if (d.unit === 'percent' && Math.abs(t - 100) > .5) bad('the slices add up to ' + +t.toFixed(2) + '%, not 100%'); },
  map: function (d) { return { centre: d.center_metric, centreLabel: d.center_label, parts: d.slices }; }
});
