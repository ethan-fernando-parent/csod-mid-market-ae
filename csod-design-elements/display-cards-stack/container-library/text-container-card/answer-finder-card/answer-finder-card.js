/* answer-finder-card: see schema.json for when to use it and the data it takes */
csod.textCards.define('answer-finder-card', {
  type: 'answer-finder',
  check: function (d, bad) { var seen = {}; d.items.forEach(function (p) { var k = '$' + p.q.trim().toLowerCase(); if (seen[k]) bad('"' + p.q + '" appears twice'); seen[k] = 1; }); },
  map: function (d) { return { kicker: d.kicker || '', title: d.title, placeholder: d.placeholder || 'Search', empty: d.no_match || 'Nothing matches that search.', items: d.items }; }
});
