/* slope-and-dumbbell-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('slope-and-dumbbell-card', {
  type: 'slope-dumbbell-chart',
  map: function (d) { return { from: d.start_label, to: d.end_label, rows: d.items.map(function (q) { return { label: q.label, from: q.start_value, to: q.end_value }; }) }; }
});
