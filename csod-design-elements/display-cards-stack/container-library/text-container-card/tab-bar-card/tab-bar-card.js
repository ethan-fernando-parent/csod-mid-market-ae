/* tab-bar-card: see schema.json for when to use it and the data it takes */
csod.textCards.define('tab-bar-card', {
  type: 'tab-bar-deck',
  check: function (d, bad) { var seen = {}; d.slides.forEach(function (c) { var k = '$' + c.label.trim().toLowerCase(); if (seen[k]) bad('"' + c.label + '" is used twice'); seen[k] = 1; }); var n = d.slides.filter(function (s) { return s.value; }).length; if (n && n < d.slides.length) bad('give every slide a value, or none'); },
  map: function (d) { return { kicker: d.kicker || '', title: d.title, slides: d.slides, note: d.note || '' }; }
});
