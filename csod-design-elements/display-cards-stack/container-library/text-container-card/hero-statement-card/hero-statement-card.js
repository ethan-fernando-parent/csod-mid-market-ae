/* hero-statement-card: see schema.json for when to use it and the data it takes */
csod.textCards.define('hero-statement-card', {
  type: 'hero-statement',
  check: function (d, bad) { d.stats.forEach(function (s) { if (!/\d/.test(s.value)) bad('"' + s.value + '" is not a figure'); }); },
  map: function (d) { return { kicker: d.kicker || '', title: d.title, body: d.body, stats: d.stats }; }
});
