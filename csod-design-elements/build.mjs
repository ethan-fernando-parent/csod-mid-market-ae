// Writes manifest.json, the one file an agent reads first: what the user chooses, what opens what, every element, and how to load it.
// Everything about the cards, interactive elements, choices and rules comes from the manifests in their folders, so edit those, not this output.
// Run after any of them changes:   node build.mjs          Check nothing is stale:   node build.mjs --check
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const here = import.meta.dirname, read = p => JSON.parse(readFileSync(join(here, p), 'utf8'));
const LIB = 'display-cards-stack/container-library/', UI = 'dynamic-ui-displays/', NAV = UI + 'navigation-bar-ui/', INT = 'interactive-elements/', BG = 'dynamic-background/', LOGO = 'logo-INT/';
/* the folders' own manifests must be up to date first */
if (process.argv.includes('--check')) for (const d of [LIB + 'stat-container-cards', LIB + 'text-container-card', LIB + 'number-container-card', INT]) execFileSync(process.execPath, [join(here, d, 'build.mjs'), '--check'], { stdio: ['ignore', 'ignore', 'inherit'] });

const inter = read(INT + 'manifest.json');
/* how to load each option a user can choose. An option without an entry here stops the build */
const OPTIONS = {
  'logo-INT': {
    'csod-parent-home': { looks_like: 'Plays by itself: the logomark pops in, the wordmark slides out and back, then an orange wipe reveals the page.', css: [LOGO + 'csod-parent-home/logo-preloader.css'], js: [LOGO + 'csod-parent-home/logo-preloader.js'], markup: 'Copy #intro, #wipe and #skip from its index.html, as the first elements in body.', call: 'csod.playLogoPreloader({ onReveal, onDone })' },
    'csod-click-to-expand': { looks_like: 'Waits for a click: the glass logo makes one 3D turn, opens into the full logo, then an orange wipe reveals the page.', css: [LOGO + 'csod-click-to-expand/csod-click-to-expand.css'], js: [LOGO + 'csod-click-to-expand/csod-click-to-expand.js'], call: 'csod.playClickToExpand({ onReveal, onDone })' }
  },
  'dynamic-background': {
    'csod-galaxy': { looks_like: 'Three glass ribbons of fine lines rise as one wave, with logomark glimmers.', css: [BG + 'csod-galaxy/csod-galaxy.css'], js: [BG + 'csod-galaxy/csod-galaxy.js'], call: 'csod.mountGalaxy(el)' },
    'csod-logo-ninja': { looks_like: 'Soft warm shapes drift behind 3D glass logomarks that turn slowly.', css: [BG + 'csod-logo-ninja/csod-logo-ninja.css'], js: [BG + 'csod-logo-ninja/csod-logo-ninja.js'], call: 'csod.mountLogoNinja(el)' },
    'csod-step-&-repeat': { looks_like: 'A grid of glass logomarks grows toward the edges, with a gentle ripple.', css: [BG + 'csod-step-&-repeat/csod-step-and-repeat.css'], js: [BG + 'csod-step-&-repeat/csod-step-and-repeat.js'], call: 'csod.mountStepRepeat(el)' }
  },
  'navigation-bar-ui': {
    pill: { looks_like: 'A floating capsule with short dividers.', folder: NAV + 'pill-bar-ui/' },
    'rounded-rectangle': { looks_like: 'The same bar with squared-off corners.', folder: NAV + 'rounded-rectangle-bar-ui/' },
    'directory-tree': { looks_like: 'A vertical panel with each chapter as a folder.', folder: NAV + 'directory-tree-ui/' }
  }
};
const FOLDER = { 'logo-INT': LOGO, 'dynamic-background': BG };
const user_choices = inter.user_choices.map(c => {
  const known = OPTIONS[c.choice]; if (!known) return c;
  return { ...c, options: c.options.map(name => {
    if (!known[name]) throw new Error(`${c.choice}: say how to load ${name} in build.mjs`);
    const { folder = FOLDER[c.choice] + name + '/', ...o } = known[name];
    return { name, ...o, preview: folder + 'index.html' };
  }) };
});

const SETS = [
  { set: 'text-container-card', holds: 'Written content: statements, questions, findings.', api: 'csod.textCards', js: [LIB + 'text-container-card/schemas.js', LIB + 'text-container-card/text-container-card.js'] },
  { set: 'stat-container-cards', holds: 'Charts and comparisons.', api: 'csod.statCards', js: [LIB + 'stat-container-cards/schemas.js'] },
  { set: 'number-container-card', holds: 'Figures with the working behind them.', api: 'csod.numberCards', js: [LIB + 'number-container-card/schemas.js', LIB + 'number-container-card/number-container-card.js'] }
];
const cards = SETS.map(({ set, holds, api, js }) => ({
  set, holds, js, mount: `${api}.mount(el, name, data, { look })`, check: `${api}.check(name, data)`,
  cards: read(LIB + set + '/manifest.json').cards.map(c => ({ name: c.name, use_when: c.use_when, avoid_when: c.avoid_when, schema: LIB + set + '/' + c.schema, js: LIB + set + '/' + c.script }))
}));
const interactive = { folder: INT, css: [INT + 'backend-infa-code/interactive-elements.css'], js: [INT + 'backend-infa-code/interactive-elements.js'], mount: 'csod.interactive.mount(el, name, { look, data })',
  elements: inter.elements.map(e => ({ name: e.name, use_when: e.use_when, avoid_when: e.avoid_when, schema: INT + e.schema, css: `${INT}${e.name}/${e.name}.css`, js: INT + e.script })) };

const manifest = {
  description: 'Start here. The Cornerstone proposal elements: what the user chooses, what opens what, and every element with how to load it. Paths are relative to this folder.',
  steps: [
    'Ask the user every question in user_choices, every time you build, even for the same customer. Never reuse an earlier answer, and never pick, suggest a default for, or change one.',
    'Apply opening_rules. A locked rule always opens its element, and a navigation rule applies only when the user chose that option.',
    'Put everything in navigation.always_include in every proposal: the Cornerstone logo pill and the Roadmap button. This is fixed, so do not ask.',
    'Give each chapter its own page, as set out in pages. Never build the proposal as one long scroll.',
    'For the rest of the content, choose from cards and interactive_elements by comparing the customer\'s brief with use_when and avoid_when.',
    'Open the schema of each chosen element. Meet its data_constraints and fill its fields from the brief. For a card, run check(name, data) and fix whatever it returns.',
    'Load the files in load_order, then the files of each chosen element, once each.'
  ],
  content: 'Every example and default is sample content for a fictional customer. An interactive element shows its sample for any field left out, so fill them all. Do not invent a customer figure, name or date: ask for it, or mark it as an assumption only when the user agrees.',
  approved_wording: 'Labels built into an approved element are locked. Change one only when the user asks for that exact change.',
  conflicts: 'When two rules, or a rule and the brief, disagree, stop and ask the user. Never pick a side.',
  user_choices,
  opening_rules: { target: inter.target, rules: inter.rules },
  load_order: {
    css: ['branded-assets/design/brand-tokens.css', LIB + 'liquid-controls.css', LIB + 'container-library.css', UI + 'csod-liquid-glass-ui/csod-liquid-glass.css', NAV + 'navigation-bar-ui.css'],
    js: [LIB + 'liquid-controls.js', LIB + 'container-library.js', LIB + 'stat-container-cards/stat-container-cards.js', UI + 'csod-liquid-glass-ui/csod-liquid-glass.js', NAV + 'navigation-bar-ui.js'],
    then: 'A card set\'s js, then the card\'s js. interactive_elements css and js, then the element\'s own. The chosen logo and background.'
  },
  navigation: {
    mount: 'csod.mountNavBar(el, { layout, items })', layout: 'the format the user chose',
    items: 'csod.mountNavBar.items, without the options the user did not choose', selected: 'csod:navselect, with e.detail.id', position: 'Top right, unless the user says otherwise.',
    always_include: [
      { name: 'csod-roadmap-ui', required: true, what: 'The Roadmap button, top left. It opens mutual-success-plan, so every proposal needs that element too.', css: NAV + 'csod-roadmap-ui/csod-roadmap.css', js: NAV + 'csod-roadmap-ui/csod-roadmap.js', mount: "csod.mountRoadmap(el, { layout: 'pill' })", layouts: ['pill', 'rounded-rectangle'] },
      { name: 'csod-product-ui', required: true, what: 'The Cornerstone logo pill, top centre. It opens Learn+, Elevate+ and Intelligence+.', locked_labels: ['Learn+', 'Elevate+', 'Intelligence+'], locked: 'These are the only labels, in this order, in every proposal. Never pass items or label, and never reword them, even when the brief says to leave product names out of the copy.', css: NAV + 'csod-product-ui/csod-product-ui.css', js: NAV + 'csod-product-ui/csod-product-ui.js', mount: 'csod.mountProductPill(el)', position: 'position:fixed; top:20px; left:50%; transform:translateX(-50%)', narrow: 'A top-right bar with all six options meets the pill on windows narrower than 1400px. Never leave the pill out: set the bar to top:84px at those widths, so it sits below the pill.' }
    ]
  },
  pages: {
    rule: 'Each chapter is its own page and only one page shows at a time. The navigation bar switches between them. This is fixed, so do not ask.',
    chapters: 'One page for each option in the navigation bar, in the bar\'s order: Current State, Problem and Future State, then the options the user chose. mutual-success-plan is one more page, opened by the Roadmap button.',
    start: 'Open on Current State once the opening logo has finished.',
    switching: [
      'On csod:navselect, show the page for e.detail.id, hide the others with the hidden attribute, and go to the top of the page.',
      'On csod:roadmapselect, show the mutual-success-plan page.',
      'When a link such as #roi-calculator is clicked, show the page that holds that element, and call select(id) on the navigation bar so it matches.',
      'Mount an element the first time its page is shown, because the glass cannot measure a hidden page. Then keep it, so the customer\'s changes are still there when they come back.'
    ],
    length: 'A page may scroll when its content is taller than the window, but it never runs on into the next chapter.'
  },
  look: { options: ['light', 'dark', 'clean'], use: 'Use light on the dynamic backgrounds, because dark turns grey on them. Use clean on a plain page.' },
  cards, interactive_elements: interactive
};
/* the pill's own labels must match the locked ones */
for (const a of manifest.navigation.always_include) if (a.locked_labels) {
  const found = [...readFileSync(join(here, a.js), 'utf8').matchAll(/\{ id: '[^']+', label: '([^']+)' \}/g)].map(x => x[1]);
  if (found.join() !== a.locked_labels.join()) throw new Error(`${a.name} labels are locked to ${a.locked_labels.join(', ')}, found ${found.join(', ')}`);
}
/* every path named above must exist */
const walk = v => typeof v === 'string' ? (/^[\w-]+\/\S*\.(css|js|json|html)$/.test(v) && !existsSync(join(here, v)) && (() => { throw new Error('missing file: ' + v); })()) : v && typeof v === 'object' && Object.values(v).forEach(walk);
walk(manifest);
const names = [...cards.flatMap(s => s.cards), ...interactive.elements].map(e => e.name), twice = names.find((n, i) => names.indexOf(n) !== i);
if (twice) throw new Error('two elements are called ' + twice);
for (const r of inter.rules) if (!names.includes(r.element)) throw new Error('a rule opens an unknown element: ' + r.element);

const text = JSON.stringify(manifest, null, 2) + '\n', file = join(here, 'manifest.json'), stale = !existsSync(file) || readFileSync(file, 'utf8') !== text, count = `${names.length} elements, ${user_choices.length} user choices, ${inter.rules.length} rules`;
if (process.argv.includes('--check')) { if (stale) { console.error('stale: manifest.json. Run node build.mjs'); process.exit(1); } console.log(count + ', up to date'); }
else { if (stale) writeFileSync(file, text); console.log(`${count}, wrote ${stale ? 'manifest.json' : 'nothing'}`); }
