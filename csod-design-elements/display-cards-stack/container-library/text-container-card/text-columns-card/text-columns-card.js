/* text-columns-card: see schema.json for when to use it and the data it takes */
csod.textCards.define('text-columns-card', {
  type: 'text-columns',
  check: function (d, bad) { var seen = {}; d.columns.forEach(function (c) { var k = '$' + c.title.trim().toLowerCase(); if (seen[k]) bad('"' + c.title + '" appears twice'); seen[k] = 1; }); var n = d.columns.map(function (c) { return c.body.length; }); if (Math.max.apply(0, n) > 2 * Math.min.apply(0, n)) bad('the longest column is more than twice the length of the shortest'); },
  map: function (d) { return { kicker: d.kicker || '', title: d.title, columns: d.columns }; }
});
