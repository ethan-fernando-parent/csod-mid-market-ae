# dynamic-background

Full-screen, slow-moving backgrounds for proposal pages, all built from the exact logo paths in [`../branded-assets/logo/`](../branded-assets/logo/).

**Switcher:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-background/. All three backgrounds run full-screen here, behind a glass header, an info card and a glass segmented slider. Switching cross-fades them (900 ms). Arrow keys move between them, and each one has its own link (`#logo-ninja`, `#step-and-repeat`, `#galaxy`).

| Folder | Preview | What it does |
|---|---|---|
| `csod-logo-ninja/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-background/csod-logo-ninja/ | The logomark field, rebuilt. Warm peach, blush, lilac and orange **metaballs** drift across the whole page (50–95 s paths) and merge with a gooey neck, at soft, transparent opacity. The logomarks are **3D liquid glass**, with no bubble around them: front face, thin glass edge and back face, clear with a light orange tint, refracting what is behind them, with a bevelled rim, a highlight and a soft shadow. Each one turns continuously in 3D on a vertical axis (10–18 s a turn, as in v2). There is no tilt and the perspective is long, so whenever a logo is face-on it matches `branded-assets/logo/cornerstone-logomark.svg` exactly, and the glass edge only shows as it turns side-on. Point at a logo and it eases round to face you. There are 10–22 of them, by screen area. They rise slowly, sway, never overlap and **bounce off each other** on contact. **Hover** a logo and it swells slightly while a band of white **shine** sweeps across it, repeating while you stay on it. A band of light crosses the page every 24 s. |
| `csod-step-&-repeat/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-background/csod-step-&-repeat/ | v3, tuned with the slider preview. The page is filled with the exact logomark in a staggered halftone grid: marks are small or absent at the centre and grow toward the edges (a **radial halftone vignette** blended with a **halftone frame**), each sized to its spacing so none overlap. Each mark uses the **csod-logo-ninja liquid glass** (tinted body, bevel rim, highlights, hairline, warm shadow), shown in **3D format without rotation** (face-on; `depth` adds extruded volume, 0 in the approved spec). `glass: false` shows the plain logomark, an exact copy of `cornerstone-logomark.svg`. **Heartbeat:** a lub-dub every ~3 s sends a ripple outward; marks swell and brighten as it passes, but only in the outer frame: there is no centre glow and nothing moves in the middle. **Background:** the warm paper with an orange hue at the edges, its strength set by `bgIntensity` (1.35 in the spec). |
| `csod-galaxy/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-background/csod-galaxy/ | Rebuilt from the *csod-galaxy-rainbow-bridge* reference. A light lilac sky (`#FFFFFF`, `#F9F2FE`, `#F1E6F7`, `#EED2E2`) is crossed by a **bridge of light**: a fan of curved streaks from beyond the top right to the bottom left, in the reference colours (bridge `#F3B1B6` `#F899AA` `#ED8D9E` `#E4767C` `#EA7973` `#F07452` `#FD9273` `#F86232`; streaks `#D00D7D` `#EC348F` `#D93CA5` `#FF7D31` `#FFAF4C` `#FFBD1F`). It **pulses** (6 s breath and a rolling brightness wave), **flows** (streams of light and dots travel toward you, speeding up as they near) and bends gently. **Shooting stars:** comets race down the streaks and meteors cross the sky; faint stars twinkle above. The top half stays light, so dark text and glass read cleanly over it. |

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
| csod-logo-ninja | `csod-logo-ninja.css` / `.js` | `csod.mountLogoNinja(el, opts)` | `count` (logos, default by screen area, 10–22), `seed` (default 11), `turn` (set `false` to keep logos still and face-on) |
| csod-step-&-repeat | `csod-step-and-repeat.css` / `.js` | `csod.mountStepRepeat(el, opts)` | `opacity` (0.8), `size` (share of spacing, 0.65), `spacing` (px, 43), `colour` ('#FA4616', 'clear' or any hex), `display` ('3d' or '2d'), `glass` (true; false = exact SVG logomark), `depth` (3D volume, 0), `rippleSpeed` (1), `rippleForce` (0.8), `bgIntensity` (1.35). Returns `{ set(opts), destroy() }`. |
| csod-galaxy | `csod-galaxy.css` / `.js` | `csod.mountGalaxy(el, opts)` | `seed` (11) |

The file names in `csod-step-&-repeat/` spell out `and`, so you never have to quote an `&` in a path. In HTML links, write the folder as `csod-step-&amp;-repeat/`.

All three respect `prefers-reduced-motion`: they draw one still frame and nothing moves. The canvas backgrounds pause in hidden tabs (the browser stops animation frames there) and pick up again without jumping.

## The v8 logomark field

`csod-logo-ninja/logomark-field.css` and `logomark-field.js` are the original v8 background, unchanged: three drifting blobs and 24 rising logomarks (`csod.mountLogomarkField(el, { seed, count, cool })`). They stay because every other element demo uses them as its backdrop, and because `tools/extract_elements.py` regenerates `logomark-field.css` from the panel document. csod-logo-ninja's own files are separate, so regenerating doesn't overwrite them.
