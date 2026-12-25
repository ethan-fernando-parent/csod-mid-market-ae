/* tabs-card: see schema.json for when to use it and the data it takes */
csod.textCards.define('tabs-card', {
  type: 'tabs',
  check: function (d, bad) { var seen = {}; d.tabs.forEach(function (c) { var k = '$' + c.label.trim().toLowerCase(); if (seen[k]) bad('"' + c.label + '" is used twice'); seen[k] = 1; }); },
  map: function (d) { return { kicker: d.kicker || '', title: d.title, tabs: d.tabs }; }
});
