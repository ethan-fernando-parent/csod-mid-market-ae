/* decision-prompt-card: see schema.json for when to use it and the data it takes */
csod.textCards.define('decision-prompt-card', {
  type: 'decision-prompt',
  check: function (d, bad) { var seen = {}; if (!/\?\s*$/.test(d.title)) bad('title must be a question that ends with a question mark'); d.choices.forEach(function (c) { var k = '$' + c.label.trim().toLowerCase(); if (seen[k]) bad('"' + c.label + '" is offered twice'); seen[k] = 1; }); },
  map: function (d) { return { kicker: d.kicker || '', title: d.title, choices: d.choices }; }
});
