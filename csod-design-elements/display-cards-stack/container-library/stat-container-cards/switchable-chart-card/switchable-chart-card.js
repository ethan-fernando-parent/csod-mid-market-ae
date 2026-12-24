/* switchable-chart-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('switchable-chart-card', {
  type: 'switchable-chart',
  check: function (d, bad) { d.tabs.forEach(function (t) { var q = t.data, n = t.chart_type === 'column' ? q.labels.length : t.chart_type === 'line' ? q.time_labels.length : 0; (t.chart_type === 'column' ? [q.values] : t.chart_type === 'line' ? q.series.map(function (s) { return s.values; }) : []).forEach(function (v) { if (v.length !== n) bad('tab "' + t.tab_label + '" has ' + v.length + ' values for ' + n + ' labels'); if (v.some(function (x) { return x < 0; })) bad('tab "' + t.tab_label + '" has a negative value'); }); }); },
  map: function (d) {
    return { views: d.tabs.map(function (t) {
      var q = t.data, v = { label: t.tab_label, chart: t.chart_type, format: t.unit || 'number' };
      if (t.chart_type === 'line') { v.labels = q.time_labels; v.series = q.series; v.reference = q.reference_line || null; }
      else v.bars = t.chart_type === 'bar' ? q.items.slice().sort(function (a, b) { return b.value - a.value; }) : q.labels.map(function (l, i) { return { label: l, value: q.values[i] }; });
      return v;
    }) };
  }
});
