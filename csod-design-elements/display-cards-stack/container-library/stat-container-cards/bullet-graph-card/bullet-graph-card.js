/* bullet-graph-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('bullet-graph-card', {
  type: 'bullet-graph',
  check: function (d, bad) {
    [d].concat(d.more_measures || []).forEach(function (m) {
      var r = m.ranges, w = '"' + m.label + '": ';
      if (r[0].min !== 0) bad(w + 'the first range must start at 0');
      r.forEach(function (q, i) { if (q.max <= q.min) bad(w + 'range "' + q.band + '" must end above where it starts'); if (i && q.min !== r[i - 1].max) bad(w + 'range "' + q.band + '" must start where "' + r[i - 1].band + '" ends'); if (q.band !== d.ranges[i].band) bad(w + 'the band names must match the first measure'); });
      if (m.actual > r[2].max || m.target > r[2].max) bad(w + 'actual and target must fit inside the ranges');
    });
  },
  map: function (d) { return { max: 0, bands: d.ranges.map(function (r) { return r.band; }), rows: [d].concat(d.more_measures || []).map(function (m) { return { label: m.label, value: m.actual, target: m.target, max: m.ranges[2].max, ranges: [m.ranges[0].max, m.ranges[1].max] }; }) }; }
});
