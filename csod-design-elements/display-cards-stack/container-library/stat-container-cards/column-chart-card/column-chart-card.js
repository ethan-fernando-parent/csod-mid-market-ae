/* column-chart-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('column-chart-card', {
  type: 'column-chart',
  check: function (d, bad) { if (d.labels.length !== d.values.length) bad('there are ' + d.values.length + ' values for ' + d.labels.length + ' labels'); },
  map: function (d) { return { allValues: true, bars: d.labels.map(function (l, i) { return { label: l, value: d.values[i] }; }) }; }
});
