# dynamic-background

Full-screen, slow-moving backgrounds for proposal pages, all built from the exact logo paths in [`../branded-assets/logo/`](../branded-assets/logo/).

**Switcher:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-background/. All three backgrounds run full-screen here, behind a glass header, an info card and a glass segmented slider. Switching cross-fades them (900 ms). Arrow keys move between them, and each one has its own link (`#logo-ninja`, `#step-and-repeat`, `#galaxy`).

| Folder | Preview | What it does |
|---|---|---|
| `csod-logo-ninja/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-background/csod-logo-ninja/ | The logomark field, rebuilt. Warm peach, blush, lilac and orange **metaballs** drift across the whole page (50–95 s paths) and merge with a gooey neck, at soft, transparent opacity. The logomarks are **3D liquid glass**, with no bubble around them: front face, thin glass edge and back face, clear with a light orange tint, refracting what is behind them, with a bevelled rim, a highlight and a soft shadow. At rest each one is face-on and upright, drawn from the exact SVG path at its own proportions, so its symmetry matches `branded-assets/logo/cornerstone-logomark.svg`. Every 7–15 s a logo makes one full 3D turn (1.8 s) on a vertical axis and lands exactly face-on again. There is no tilt, the perspective is long, and the edge only shows mid-turn. There are 10–22 of them, by screen area. They rise slowly, sway, never overlap and **bounce off each other** on contact. **Hover** a logo and it swells slightly while a band of white **shine** sweeps across it, repeating while you stay on it. A band of light crosses the page every 24 s. |
| `csod-step-&-repeat/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-background/csod-step-&-repeat/ | A press wall: the full logo and the logomark alternate in a brick pattern that pans on a diagonal (one tile every 80 s, seamless). Warm light drifts across it, a glass gloss sweeps over it, and a vignette keeps the centre calm for content. |
| `csod-galaxy/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-background/csod-galaxy/ | A dark sky with a two-arm spiral galaxy of about 1,600 stars, from warm white through peach to Cornerstone orange. It turns slowly, inner stars faster than outer ones. The logomark glows at the core, nebula clouds drift behind, and the pointer adds a few pixels of parallax. Put light glass or white text over it. |

## Using one

Each background mounts into any positioned box and returns `{ destroy }`:

```html
<link rel="stylesheet" href="design/brand-tokens.css">
<link rel="stylesheet" href="dynamic-background/csod-galaxy/csod-galaxy.css">
<div id="bg" style="position:fixed;inset:0;z-index:0" aria-hidden="true"></div>
<script src="dynamic-background/csod-galaxy/csod-galaxy.js"></script>
<script>const bg = csod.mountGalaxy(document.getElementById('bg'));</script>
```

| Background | CSS / JS | Call | Options |
|---|---|---|---|
| csod-logo-ninja | `csod-logo-ninja.css` / `.js` | `csod.mountLogoNinja(el, opts)` | `count` (logos, default by screen area, 10–22), `seed` (default 11), `turn` (set `false` to stop the occasional 3D turn) |
| csod-step-&-repeat | `csod-step-and-repeat.css` / `.js` | `csod.mountStepRepeat(el, opts)` | `ink` (wordmark opacity, .065), `mark` (logomark opacity, .13) |
| csod-galaxy | `csod-galaxy.css` / `.js` | `csod.mountGalaxy(el, opts)` | `stars` (1600), `seed` (11) |

The file names in `csod-step-&-repeat/` spell out `and`, so you never have to quote an `&` in a path. In HTML links, write the folder as `csod-step-&amp;-repeat/`.

All three respect `prefers-reduced-motion`: they draw one still frame and nothing moves. The canvas backgrounds pause in hidden tabs (the browser stops animation frames there) and pick up again without jumping.

## The v8 logomark field

`csod-logo-ninja/logomark-field.css` and `logomark-field.js` are the original v8 background, unchanged: three drifting blobs and 24 rising logomarks (`csod.mountLogomarkField(el, { seed, count, cool })`). They stay because every other element demo uses them as its backdrop, and because `tools/extract_elements.py` regenerates `logomark-field.css` from the panel document. csod-logo-ninja's own files are separate, so regenerating doesn't overwrite them.
