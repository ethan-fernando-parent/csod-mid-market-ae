/* question-prompt-card: see schema.json for when to use it and the data it takes */
csod.textCards.define('question-prompt-card', {
  type: 'question-prompt',
  check: function (d, bad) { if (!/\?\s*$/.test(d.body) || d.body.split('?').length !== 2) bad('body must be one question that ends with a question mark'); if (!/^(https?:\/\/|mailto:|#|\.{0,2}\/)/i.test(d.href)) bad('href must start with https://, mailto:, #, / or ./'); },
  map: function (d) { return { kicker: d.kicker || '', body: d.body, action: d.action, href: d.href }; }
});
