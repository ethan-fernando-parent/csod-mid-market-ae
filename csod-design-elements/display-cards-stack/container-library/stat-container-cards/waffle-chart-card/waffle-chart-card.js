/* waffle-chart-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('waffle-chart-card', {
  type: 'waffle-chart',
  check: function (d, bad) { var t = d.groups.reduce(function (a, g) { return a + g.percentage; }, 0); if (Math.abs(t - 100) > .5) bad('the groups add up to ' + +t.toFixed(2) + '%, not 100%'); },
  map: function (d) { return { category: 'Group', measure: d.unit_name || 'Units', parts: d.groups.map(function (g) { return { label: g.label, value: g.percentage * d.total_units / 100, rest: !!g.remainder }; }) }; }
});
