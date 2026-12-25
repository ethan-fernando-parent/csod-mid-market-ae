/* text-and-chart-card: see schema.json for when to use it and the data it takes */
csod.statCards.define('text-and-chart-card', {
  type: 'text-and-chart',
  check: function (d, bad) { csod.statCards.checkPart(d.chart_type, d.chart_data, 'chart_data', bad); },
  map: function (d) { return { left: { type: 'text', data: { title: d.title, sub: d.subtitle || '', body: d.narrative_text, steps: d.takeaways || [], source: d.note || '' } }, right: csod.statCards.part(d.chart_type, d.chart_data) }; }
});
