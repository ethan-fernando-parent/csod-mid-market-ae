/* funnel-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('funnel-card', {
  type: 'funnel-chart',
  check: function (d, bad) { if (!(d.stages[0].count > 0)) bad('the first stage must have a count above zero'); d.stages.forEach(function (s, i) { if (i && s.count > d.stages[i - 1].count) bad('stage "' + s.stage_name + '" (' + s.count + ') is larger than "' + d.stages[i - 1].stage_name + '" (' + d.stages[i - 1].count + ')'); }); },
  map: function (d) { return { stages: d.stages.map(function (s) { return { label: s.stage_name, value: s.count }; }) }; }
});
