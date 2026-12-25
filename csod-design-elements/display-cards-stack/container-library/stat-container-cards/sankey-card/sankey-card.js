/* sankey-card: see schema.json for when to use it and the data it takes */
(function () {
/* a node's stage is the longest route that reaches it; -1 means the links loop */
function stages(d) {
  var at = {}, i, moved = true; d.nodes.forEach(function (n) { at[n.id] = 0; });
  for (i = 0; moved && i <= d.nodes.length; i++) { moved = false; d.links.forEach(function (l) { if (at[l.target] < at[l.source] + 1) { at[l.target] = at[l.source] + 1; moved = true; } }); }
  return moved ? null : at;
}
csod.statCards.define('sankey-card', {
  type: 'sankey-chart',
  check: function (d, bad) {
    var ids = {}, names = {}, into = {}, out = {}, ok = true;
    d.nodes.forEach(function (n) { if (ids[n.id]) bad('node id "' + n.id + '" is used twice'); if (names[n.label]) bad('node label "' + n.label + '" is used twice'); ids[n.id] = names[n.label] = 1; });
    d.links.forEach(function (l) { [l.source, l.target].forEach(function (i) { if (!ids[i]) { bad('a link uses "' + i + '", which is not in nodes'); ok = false; } }); out[l.source] = (out[l.source] || 0) + l.value; into[l.target] = (into[l.target] || 0) + l.value; });
    if (!ok) return;
    d.nodes.forEach(function (n) { if (!into[n.id] && !out[n.id]) bad('node "' + n.label + '" has no links'); if (into[n.id] && out[n.id] > into[n.id] * 1.000001) bad('node "' + n.label + '" sends out ' + out[n.id] + ' but receives ' + into[n.id]); });
    var at = stages(d), count = []; if (!at) return bad('the links loop back on themselves');
    d.nodes.forEach(function (n) { count[at[n.id]] = (count[at[n.id]] || 0) + 1; });
    if (count.length > 4) bad('the links make ' + count.length + ' stages; the limit is 4');
    if (count[0] > 5) bad('there are ' + count[0] + ' sources; the limit is 5');
    if (Math.max.apply(0, count) > 6) bad('a stage has ' + Math.max.apply(0, count) + ' nodes; the limit is 6');
    if (d.stage_labels && d.stage_labels.length !== count.length) bad('stage_labels has ' + d.stage_labels.length + ' headings for ' + count.length + ' stages');
  },
  map: function (d) {
    var at = stages(d), name = {}, st = []; d.nodes.forEach(function (n) { var i = at[n.id]; name[n.id] = n.label; (st[i] = st[i] || { label: (d.stage_labels || [])[i] || '', nodes: [] }).nodes.push(n.label); });
    return { stages: st, measure: d.value_label || 'Value', links: d.links.map(function (l) { return { from: name[l.source], to: name[l.target], value: l.value }; }) };
  }
});
})();
