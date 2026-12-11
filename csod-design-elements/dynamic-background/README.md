# dynamic-background

Full-screen, slow-moving backgrounds for proposal pages, all built from the exact logo paths in [`../branded-assets/logo/`](../branded-assets/logo/).

**Switcher:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-background/. All three backgrounds run full-screen here, behind a glass header, an info card and a glass segmented slider. Switching cross-fades them (900 ms). Arrow keys move between them, and each one has its own link (`#logo-ninja`, `#step-and-repeat`, `#galaxy`).

| Folder | Preview | What it does |
|---|---|---|
| `csod-logo-ninja/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-background/csod-logo-ninja/ | The logomark field, rebuilt. Warm peach, blush, lilac and orange **metaballs** drift across the whole page (50–95 s paths) and merge with a gooey neck, at soft, transparent opacity. **3D logomarks** (front, extruded edge and back, so they never read mirrored) turn inside **liquid-glass bubbles**. The bubbles rise slowly, sway, never overlap and **bounce off each other** on contact. Light comes from a highlight and glint on each bubble, an iridescent rim that refracts and slowly turns, and a band of light that crosses the page every 24 s. |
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
| csod-logo-ninja | `csod-logo-ninja.css` / `.js` | `csod.mountLogoNinja(el, opts)` | `count` (bubbles, default by screen area, 7–16), `seed` (default 11) |
| csod-step-&-repeat | `csod-step-and-repeat.css` / `.js` | `csod.mountStepRepeat(el, opts)` | `ink` (wordmark opacity, .065), `mark` (logomark opacity, .13) |
| csod-galaxy | `csod-galaxy.css` / `.js` | `csod.mountGalaxy(el, opts)` | `stars` (1600), `seed` (11) |

The file names in `csod-step-&-repeat/` spell out `and`, so you never have to quote an `&` in a path. In HTML links, write the folder as `csod-step-&amp;-repeat/`.

All three respect `prefers-reduced-motion`: they draw one still frame and nothing moves. The canvas backgrounds pause in hidden tabs (the browser stops animation frames there) and pick up again without jumping.

## The v8 logomark field

`csod-logo-ninja/logomark-field.css` and `logomark-field.js` are the original v8 background, unchanged: three drifting blobs and 24 rising logomarks (`csod.mountLogomarkField(el, { seed, count, cool })`). They stay because every other element demo uses them as its backdrop, and because `tools/extract_elements.py` regenerates `logomark-field.css` from the panel document. csod-logo-ninja's own files are separate, so regenerating doesn't overwrite them.
