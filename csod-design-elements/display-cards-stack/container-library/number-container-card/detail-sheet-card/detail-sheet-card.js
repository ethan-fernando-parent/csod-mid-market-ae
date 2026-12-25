/* detail-sheet-card: see schema.json for when to use it and the data it takes */
csod.numberCards.define('detail-sheet-card', {
  type: 'detail-sheet',
  check: function (d, bad) { var seen = {}; d.items.forEach(function (p) { var k = '$' + p.title.trim().toLowerCase(); if (seen[k]) bad('"' + p.title + '" appears twice'); seen[k] = 1; }); },
  map: function (d) { return { kicker: d.kicker || '', title: d.title, button: d.button || 'See the working', items: d.items.map(function (p) { return { title: p.title, value: p.value, body: p.body || '', detail: p.detail }; }), note: d.note || '' }; }
});
