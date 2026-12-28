// Collects every <element>/schema.json into manifest.json: what the user chooses, the fixed rules for what opens each element, then the elements themselves.
// Run after editing a schema:   node build.mjs          Check nothing is stale:   node build.mjs --check
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const here = import.meta.dirname, ui = join(here, '../dynamic-ui-displays/navigation-bar-ui'), cards = join(here, '../display-cards-stack/container-library/text-container-card');
/* where each trigger lives, so a rule can only name something that exists */
const SOURCE = { 'navigation-bar-ui': join(ui, 'navigation-bar-ui.js'), 'csod-roadmap-ui': join(ui, 'csod-roadmap-ui/csod-roadmap.js'), 'question-prompt-card': join(cards, 'question-prompt-card/schema.json') };
const rules = [], elements = [], taken = {};
for (const e of readdirSync(here, { withFileTypes: true }).filter(e => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
  const f = join(here, e.name, 'schema.json'); if (!existsSync(f)) continue;
  const s = JSON.parse(readFileSync(f, 'utf8')), bad = m => { throw new Error(`${e.name}/schema.json: ${m}`); };
  for (const k of ['description', 'use_when', 'avoid_when', 'opens_from', 'data_constraints', 'required_fields']) if (!s[k]?.length) bad(`${k} is missing`);
  if (!existsSync(join(here, e.name, e.name + '.js'))) throw new Error(`${e.name}/${e.name}.js is missing`);
  for (const r of s.opens_from) {
    if (!SOURCE[r.trigger]) bad(`unknown trigger ${r.trigger}`);
    const src = readFileSync(SOURCE[r.trigger], 'utf8'), key = [r.trigger, r.match?.id].filter(Boolean).join(' > ');
    if (r.event && !src.includes(`'${r.event}'`)) bad(`${r.trigger} does not send ${r.event}`);
    if (r.match && !src.includes(`{ id: '${r.match.id}'`)) bad(`${r.trigger} has no option ${r.match.id}`);
    for (const k of Object.keys(r.set || {})) if (!JSON.parse(src).properties[k]) bad(`${r.trigger} has no field ${k}`);
    if (r.opens !== '#' + e.name) bad(`a rule opens ${r.opens}`);
    if (taken[key]) bad(`${key} already opens ${taken[key]}`);
    taken[key] = e.name;
    const { opens, ...rest } = r; rules.push({ element: e.name, ...rest, opens });
  }
  elements.push({ name: e.name, title: s.title, description: s.description, use_when: s.use_when, avoid_when: s.avoid_when, data_constraints: s.data_constraints, required_fields: s.required_fields, schema: `${e.name}/schema.json`, script: `${e.name}/${e.name}.js`, preview: `${e.name}/index.html` });
}
/* what the user decides. The options are read from the elements, so the lists cannot go stale */
const list = (p, re, what) => { const all = [...readFileSync(p, 'utf8').matchAll(re)].map(m => m[1]); if (!all.length) throw new Error('no ' + what + ' found'); return all; };
const navJs = SOURCE['navigation-bar-ui'], opensNav = rules.filter(r => r.trigger === 'navigation-bar-ui').map(r => r.match.id);
const chapters = list(navJs, /\{ id: '([\w-]+)', label:/g, 'navigation options'), optional = chapters.filter(c => opensNav.includes(c));
const folders = p => readdirSync(join(here, p), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name).sort();
const user_choices = [
  { choice: 'logo-INT', ask: 'Which logo animation opens the page?', pick: 'one', options: folders('../logo-INT'),
    then: 'It is the opening screen of the HTML: it plays first, over everything, then reveals the page. Use only the chosen one. Set it up as in its index.html.' },
  { choice: 'dynamic-background', ask: 'Which background?', pick: 'one', options: folders('../dynamic-background') },
  { choice: 'navigation-bar-ui', ask: 'Which navigation bar format?', pick: 'one', options: list(navJs, /^    '(pill|rounded-rectangle|directory-tree)': \{/gm, 'navigation formats'), set: 'layout' },
  { choice: 'navigation-bar-options', ask: 'Which of ROI, Value and Solution appear in the navigation bar?', pick: 'one or more', options: optional, always_shown: chapters.filter(c => !optional.includes(c)), set: 'items',
    then: 'Leave an option that is not chosen out of items. Its navigation rule no longer applies, so do not add its element for that rule.' }
];
const text = JSON.stringify({
  description: 'Interactive elements. Ask the user for every item in user_choices before building, and never choose, recommend a default or change one for them. Then apply rules: a locked rule always opens its element, and nothing else may be opened from that trigger. A navigation rule applies only when the user chose that option. use_when and avoid_when only decide whether to place an element anywhere else. Then check data_constraints and fill the fields in the element\'s schema.',
  target: 'Give the section that holds an element its name as its id, such as id="roi-calculator", so opens finds it.',
  user_choices, rules, elements }, null, 2) + '\n';
const file = join(here, 'manifest.json'), stale = !existsSync(file) || readFileSync(file, 'utf8') !== text;
if (process.argv.includes('--check')) { if (stale) { console.error('stale: manifest.json. Run node build.mjs'); process.exit(1); } console.log(`${elements.length} elements, ${rules.length} rules, up to date`); }
else { if (stale) writeFileSync(file, text); console.log(`${elements.length} elements, ${rules.length} rules, wrote ${stale ? 'manifest.json' : 'nothing'}`); }
