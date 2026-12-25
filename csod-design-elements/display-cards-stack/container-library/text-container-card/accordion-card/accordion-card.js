/* accordion-card: see schema.json for when to use it and the data it takes */
csod.textCards.define('accordion-card', {
  type: 'accordion',
  check: function (d, bad) { var seen = {}; d.items.forEach(function (c) { var k = '$' + c.title.trim().toLowerCase(); if (seen[k]) bad('"' + c.title + '" appears twice'); seen[k] = 1; }); ['tag', 'impact'].forEach(function (k) { var n = d.items.filter(function (p) { return p[k]; }).length; if (n && n < d.items.length) bad('give every item a ' + k + ', or none'); }); },
  map: function (d) { return { kicker: d.kicker || '', title: d.title, items: d.items }; }
});
