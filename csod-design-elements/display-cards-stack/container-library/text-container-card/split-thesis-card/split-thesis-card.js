/* split-thesis-card: see schema.json for when to use it and the data it takes */
csod.textCards.define('split-thesis-card', {
  type: 'split-thesis',
  check: function (d, bad) { if (!/\?\s*$/.test(d.question) || d.question.split('?').length !== 2) bad('question must be one question that ends with a question mark'); if ((d.body.match(/\*\*[^*]+\*\*/g) || []).length > 3) bad('body emphasises more than three phrases'); },
  map: function (d) { return { kicker: d.kicker || '', title: d.title, sub: d.question, body: d.body }; }
});
