# csod-liquid-glass-ui

The one liquid glass for every Cornerstone surface that is not a display card. It uses the display cards' engine (`liquid-controls.js`) and the same values as their looks, so navigation, buttons, panels and cards are the same material.

**Preview, with sliders:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/csod-liquid-glass-ui/

## Load it

These four files come before any element that uses the glass (`navigation-bar-ui`, `csod-product-ui`, `csod-roadmap-ui`, `csod-click-to-expand`):

```html
<link rel="stylesheet" href="display-cards-stack/container-library/liquid-controls.css">
<link rel="stylesheet" href="dynamic-ui-displays/csod-liquid-glass-ui/csod-liquid-glass.css">
<script src="display-cards-stack/container-library/liquid-controls.js"></script>
<script src="dynamic-ui-displays/csod-liquid-glass-ui/csod-liquid-glass.js"></script>
```

## Use it

```html
<div class="cg-panel" style="padding:24px">Any content</div>
<script>csod.glass.panels();</script>
```

| Call | What it does |
|---|---|
| `csod.glass.panels(root)` | Puts the glass behind every `.cg-panel`. `data-look="dark"` picks another look |
| `csod.glass.attach(layer, { look })` | Turns an empty layer that fills its parent into glass. Returns `{ set, destroy }` |
| `csod.glass.attach(layer, { lens: true })` | The clear lens that follows the pointer |
| `csod.glass.tune(surface, lens)` | Changes every surface at once. For previews only |
| `csod.glass.spec`, `.lens`, `.type` | The values below, to read |

## The specification

| Value | Light | Dark | Clean | Hover lens |
|---|---|---|---|---|
| Fill | white .4 | rgb(30 30 33) .42 | white .94 | .14 |
| Blur | 10 px | 12 px | 24 px | .5 px |
| Refraction | 16 | 16 | 3 | 3 |
| Edge thickness | 1.3 | 1.3 | 1 | .5 |
| Saturation | 1.15 | 1.4 | 1.3 | 1.15 |
| Brightness | 1.04 | .82 | 1.02 | 1.04 |
| Shadow | .14 | .05 | .05 | .1 |

The lens takes its fill colour from the look it sits on. Navigation type is Inter, 14 px, weight 500, letter spacing -.1 px: the label size of the display cards.

To change the glass, edit `SPEC` in `csod-liquid-glass.js`, and the same values in the card looks (`S.looks` in `stat-container-cards.js`), so both stay the same.

Refraction is full in Chrome, Edge and Arc. Safari and Firefox show a frosted blur.

Approved on 28 December 2026. It replaces `liquid-glass-ui` (the React library and the v8 reference), which remains in the Git history.
