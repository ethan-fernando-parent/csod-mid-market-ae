/* lollipop-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('lollipop-card', {
  type: 'lollipop-chart',
  map: function (d) { return { points: d.items, reference: d.benchmark_line || null, category: 'Item' }; }
});
