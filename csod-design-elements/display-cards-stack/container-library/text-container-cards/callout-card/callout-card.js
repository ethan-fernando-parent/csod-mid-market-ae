/* callout-card: see schema.json for when to use it and the data it takes */
csod.textCards.define('callout-card', {
  type: 'callout',
  check: function (d, bad) { if ((d.body.match(/\*\*[^*]+\*\*/g) || []).length > 2) bad('body emphasises more than two phrases'); if ((d.body.replace(/\*\*/g, '').match(/[.!?](?=\s+[A-Z]|\s*$)/g) || []).length > 2) bad('body has more than two sentences'); },
  map: function (d) { return { kicker: d.kicker || '', body: d.body, source: d.source || '' }; }
});
