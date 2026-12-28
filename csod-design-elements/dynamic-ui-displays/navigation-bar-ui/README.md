# navigation-bar-ui

Liquid-glass navigation bars for proposal pages, in three industry-standard formats. Every format shows the six proposal chapters: **Current State, Problem, Future State, ROI, Value, Solution**.

**All three formats:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/navigation-bar-ui/

| Folder | Preview | What it is |
|---|---|---|
| [`pill-bar-ui/`](pill-bar-ui/) | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/navigation-bar-ui/pill-bar-ui/ | A floating capsule. The options are text only (no logomark, no icons), split by short vertical dividers. |
| [`rounded-rectangle-bar-ui/`](rounded-rectangle-bar-ui/) | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/navigation-bar-ui/rounded-rectangle-bar-ui/ | The pill's compact twin with squared-off 16 px corners. |
| [`directory-tree-ui/`](directory-tree-ui/) | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/navigation-bar-ui/directory-tree-ui/ | A vertical panel: a "Proposal" root with each chapter as a folder. The arrows sit left of the labels, there are no tree lines and the motion is calmer. |
| [`csod-product-ui/`](csod-product-ui/) | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/navigation-bar-ui/csod-product-ui/ | The Cornerstone logo pill (middle top) in liquid glass. Click it to open Learn+, Elevate+ and Intelligence+ with the page blurred behind. It has its own component, `csod-product-ui.js` and `.css`, in its folder; see its README. |
| [`csod-roadmap-ui/`](csod-roadmap-ui/) | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/navigation-bar-ui/csod-roadmap-ui/ | The Roadmap button, fixed top left, as a pill or rounded rectangle with an outline calendar. On click the label consolidates into three bouncing Cornerstone logomarks over a shimmer. It has its own component, `csod-roadmap.js` and `.css`, in its folder; see its README. |

The three bar formats run on one shared component, `navigation-bar-ui.js` and `navigation-bar-ui.css`, in this folder. The approved values are its defaults, so each format needs only its `layout`.

## What it does

- **user-display (liquid glass):** the standard glass from [`csod-liquid-glass-ui`](../csod-liquid-glass-ui/), the same material as the display cards, with a pointer-following sheen. Full refraction runs in Chrome, Edge and Arc; Safari and Firefox fall back to a frosted blur.
- **Type:** Inter at the label size of the display cards (14 px, weight 500) in every format.
- **user-interface (motion-lag hover and shine):** a clear glass lens follows the hovered option on a spring, stretches along its motion and leans toward the pointer. Labels drift after the pointer (in the pill and rounded rectangle), and each new hover sends a light sweep across the lens.
- **Intelligence hover:** hovering **ROI, Value or Solution** turns the lens into the csod intelligence background: a drifting orange-amber gradient with magenta and amber light streaks, twinkling four-point sparkles (purple, magenta, pink, amber) and a pulsing glow. A bright amber outline circles the option and twinkles. The label turns white.
- **Selected option:** a glass marker slides to the selected option, whose label shows in the accent.
- **Keyboard:** arrow keys, Home and End, Enter and Space. In the tree, Left and Right close and open folders.
- `prefers-reduced-motion`: no springs, shine, drift or orbit; the intelligence hover shows as a still gradient.

## Using it

```html
<link rel="stylesheet" href="branded-assets/design/brand-tokens.css">
<link rel="stylesheet" href="display-cards-stack/container-library/liquid-controls.css">
<link rel="stylesheet" href="dynamic-ui-displays/csod-liquid-glass-ui/csod-liquid-glass.css">
<link rel="stylesheet" href="dynamic-ui-displays/navigation-bar-ui/navigation-bar-ui.css">
<nav id="nav"></nav>
<script src="display-cards-stack/container-library/liquid-controls.js"></script>
<script src="dynamic-ui-displays/csod-liquid-glass-ui/csod-liquid-glass.js"></script>
<script src="dynamic-ui-displays/navigation-bar-ui/navigation-bar-ui.js"></script>
<script>
  const nav = csod.mountNavBar(document.getElementById('nav'), { layout: 'pill' });   // or 'rounded-rectangle', 'directory-tree'
  nav.el.addEventListener('csod:navselect', e => document.getElementById(e.detail.id)?.scrollIntoView({ behavior: 'smooth' }));
</script>
```

`csod.mountNavBar(el, opts)` returns `{ el, set(opts), select(id), destroy() }`. Selecting an option fires `csod:navselect` (`e.detail.id`) and calls `opts.onSelect(id)`. Items can carry `href` (it renders a link) and, in the tree, `children` (sub-sections):

```js
csod.mountNavBar(el, { layout: 'directory-tree', items: [
  { id: 'roi', label: 'ROI', children: [{ id: 'roi/model', label: 'Model' }, { id: 'roi/payback', label: 'Payback' }] },
  // ...
] });
```

Sub-sections inherit the intelligence hover from their chapter. The sub-sections in the `directory-tree-ui` demo are sample content.

## Options and approved defaults

| Group | Options (defaults) |
|---|---|
| Content | `items` (the six chapters), `active` ('current-state'), `label` (aria, 'Proposal chapters'), `title` ('Proposal'; tree root) |
| Liquid glass | `look` ('light', 'dark' or 'clean'). Every other glass value is set once, in [`csod-liquid-glass-ui`](../csod-liquid-glass-ui/) |
| Motion-lag hover | `stiffness` (75), `damping` (15), `elasticity` (.6), `magnet` (.25), `labelLag` (3 px), `labelLagTime` (.5 s), `hotspot` (.45) |
| Shine | `shine` (.85), `shineWidth` (.45), `shineAngle` (18), `shineDuration` (.9 s), `shineColor` ('#ffffff'), `shineLoop` (false), `shineOn` ('each' or 'enter'), `textShine` (false), `textShineColor` ('#ff3d3d') |
| Intelligence hover | `intelligence` (['roi', 'value', 'solution']), `intelFill` (.92), `intelGlow` (.75), `intelGlowSize` (18 px), `intelSpeed` (6 s drift), `intelRing` (1), `intelRingSpeed` (2.4 s a lap), `intelRingWidth` (1.6 px), `intelTwinkle` (.9), `intelText` ('#ffffff') |
| Design | `activeStyle` ('glass', 'solid', 'tint' or 'underline'), `radius` (20), `padding` (6), `gap` (2), `itemPadX` (16), `itemPadY` (9), `fontSize` and `fontWeight` (0: the standard 14 px, 500), `ink` and `accent` ('': the look's own), `icons` (false), `labels` (true), `logo` (false), `fullWidth` (false) |
| Dividers | `dividers` (true), `dividerHeight` (.2 of an option's height), `dividerWidth` (1 px), `dividerOpacity` (.22), `dividerHide` (true: hidden beside the selected and hovered options) |
| Tree | `treeWidth` (264), `indent` (18), `treeLines` (false), `expandAll` (false) |

Per-format defaults on top of those:

| Format | Overrides |
|---|---|
| `pill` | none. It never shows the logomark or option icons. |
| `rounded-rectangle` | `radius: 16`, `title: ''`. Setting a `title` shows it on the left; `fullWidth: true` makes it a full-width header bar. |
| `directory-tree` | `radius: 22`, `padding: 10`, `itemPadY: 6`, `labelLag: 0`, `shineOn: 'enter'` (one sweep on entry, not one per row), `treeLines: false`. The lens keeps to the rows with no sideways lean. Clicking a chapter opens it; clicking the selected chapter again closes it. |

The defaults also live on `csod.mountNavBar.defaults` and `csod.mountNavBar.layouts`.

These values were tuned in a slider preview and approved on 22 December 2026. The glass and type were standardised on 28 December 2026.
