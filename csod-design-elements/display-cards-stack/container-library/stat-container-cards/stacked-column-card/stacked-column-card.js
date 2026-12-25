/* stacked-column-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('stacked-column-card', {
  type: 'stacked-column-chart',
  check: function (d, bad) { d.segments.forEach(function (s) { if (s.values.length !== d.categories.length) bad('segment "' + s.name + '" has ' + s.values.length + ' values for ' + d.categories.length + ' categories'); if (s.values.some(function (v) { return v < 0; })) bad('segment "' + s.name + '" has a negative value'); }); },
  map: function (d) { return { labels: d.categories, series: d.segments, category: d.category_heading || 'Category' }; }
});
