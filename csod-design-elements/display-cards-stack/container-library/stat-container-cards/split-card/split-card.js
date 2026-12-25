/* split-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('split-card', {
  type: 'split',
  check: function (d, bad) { ['left_panel', 'right_panel'].forEach(function (k) { csod.statCards.checkPart(d[k].type, d[k].data, k + '.data', bad); }); },
  map: function (d) { return { left: csod.statCards.part(d.left_panel.type, d.left_panel.data), right: csod.statCards.part(d.right_panel.type, d.right_panel.data) }; }
});
