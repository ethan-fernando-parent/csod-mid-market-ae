/* line-chart-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('line-chart-card', {
  type: 'line-chart',
  check: function (d, bad) { d.series.forEach(function (s) { if (s.values.length !== d.time_labels.length) bad('series "' + s.name + '" has ' + s.values.length + ' values for ' + d.time_labels.length + ' time labels'); if (s.values.some(function (v) { return v < 0; })) bad('series "' + s.name + '" has a negative value'); }); },
  map: function (d) { return { labels: d.time_labels, series: d.series, reference: d.reference_line || null }; }
});
