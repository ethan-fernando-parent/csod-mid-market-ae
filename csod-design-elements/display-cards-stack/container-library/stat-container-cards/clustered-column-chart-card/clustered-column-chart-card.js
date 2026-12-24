/* clustered-column-chart-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('clustered-column-chart-card', {
  type: 'clustered-column-chart',
  check: function (d, bad) { d.series.forEach(function (s) { if (s.values.length !== d.categories.length) bad('series "' + s.name + '" has ' + s.values.length + ' values for ' + d.categories.length + ' categories'); if (s.values.some(function (v) { return v < 0; })) bad('series "' + s.name + '" has a negative value'); }); },
  map: function (d) { return { labels: d.categories, series: d.series }; }
});
