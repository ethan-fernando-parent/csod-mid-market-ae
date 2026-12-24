/* funding-bar-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('funding-bar-card', {
  type: 'funding-bar',
  check: function (d, bad) { var t = d.allocations.reduce(function (a, p) { return a + p.amount; }, 0); if (Math.abs(t - d.total) > 1e-6 * d.total) bad('the allocations add up to ' + +t.toFixed(4) + ', but total is ' + d.total); if (d.marker && d.marker.value > d.total) bad('marker is beyond the total'); },
  map: function (d) { return { badge: d.badge || '', marker: d.marker || null, parts: d.allocations.map(function (p) { return { label: p.label + ' (' + p.phase_or_type + ')', value: p.amount }; }) }; }
});
