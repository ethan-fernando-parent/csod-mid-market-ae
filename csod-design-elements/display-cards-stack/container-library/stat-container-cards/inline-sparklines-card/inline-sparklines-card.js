/* inline-sparklines-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('inline-sparklines-card', {
  type: 'sparklines',
  check: function (d, bad) {
    [d].concat(d.more_pills || [], d.rows || []).forEach(function (p) {
      var a = p.values[0], b = p.values[p.values.length - 1], near = Math.abs(b - a) <= .05 * Math.max(Math.abs(a), Math.abs(b)), t = p.trend_direction;
      if (t === 'up' ? b <= a : t === 'down' ? b >= a : !near) bad((p.label ? '"' + p.label + '": ' : '') + 'trend_direction is ' + t + ', but the values go from ' + a + ' to ' + b);
    });
  },
  map: function (d) {
    return { pills: [d].concat(d.more_pills || []).map(function (p) { return { label: p.label || '', values: p.values, format: p.unit || 'number' }; }), columns: [d.row_heading || 'Item', d.trend_heading || 'Trend', 'Now', 'Change'], rows: d.rows || [], format: d.row_unit || 'number' };
  }
});
