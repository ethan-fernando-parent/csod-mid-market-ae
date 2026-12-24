/* small-multiples-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('small-multiples-card', {
  type: 'small-multiples',
  check: function (d, bad) { var n = d.panels[0].values.length; d.panels.forEach(function (p) { if (p.values.length !== n) bad('panel "' + p.label + '" has ' + p.values.length + ' values; the first panel has ' + n); if (Math.max.apply(0, p.values) > d.y_max) bad('panel "' + p.label + '" goes above y_max (' + d.y_max + ')'); }); if (d.time_labels && d.time_labels.length !== n) bad('time_labels has ' + d.time_labels.length + ' labels for ' + n + ' values'); },
  map: function (d) { return { charts: d.panels, max: d.y_max, labels: d.time_labels || d.panels[0].values.map(function (v, i) { return String(i + 1); }) }; }
});
