/* butterfly-bar-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('butterfly-bar-card', {
  type: 'butterfly-chart',
  check: function (d, bad) { [d.left_series, d.right_series].forEach(function (s) { if (s.values.length !== d.categories.length) bad('"' + s.name + '" has ' + s.values.length + ' values for ' + d.categories.length + ' categories'); if (s.values.some(function (v) { return v < 0; })) bad('"' + s.name + '" has a negative value'); }); },
  map: function (d) {
    var t = d.target_view, v = [{ label: d.view_label || 'Two groups', format: d.unit || 'number', left: d.left_series.name, right: d.right_series.name, rows: d.categories.map(function (c, i) { return { label: c, left: d.left_series.values[i], right: d.right_series.values[i] }; }) }];
    if (t) v.push({ label: t.label || 'Against target', format: t.unit || d.unit || 'number', left: 'Below target', right: 'Above target', variance: true, rows: t.items });
    return { views: v };
  }
});
