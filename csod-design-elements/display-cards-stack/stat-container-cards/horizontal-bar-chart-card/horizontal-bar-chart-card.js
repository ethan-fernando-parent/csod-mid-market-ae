/* horizontal-bar-chart-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('horizontal-bar-chart-card', {
  type: 'bar-chart',
  map: function (d) { return { bars: d.items, ranked: !d.keep_order }; }
});
