# csod-product-ui

The Cornerstone logo pill from the v8 panel document's header (middle top), rebuilt in liquid glass. Clicking it opens a menu of Cornerstone products: **Learn+, Elevate+, Intelligence+**.

**Preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/navigation-bar-ui/csod-product-ui/

## What it does

- **Logo orientation:** the full Cornerstone logo (exact paths from [`branded-assets/logo/`](../../../branded-assets/logo/)) sits middle top in a liquid-glass pill. On hover a shine sweeps across, a soft glow blooms, the glass sheen brightens and the pill swells slightly. The logo keeps its own colours; the panel document's orange inversion is deliberately not copied.
- **Logo physics:** clicking the logo opens the panel out of the pill's outline. The logo stays exactly where it was, the three options fade in with their labels rising, and the page behind blurs and dims so only the logo and options stand out. Click the logo again, press Escape or click outside to close.
- **Hover physics (overlay lag):** hovering an option shows the csod intelligence background, an orange-amber gradient with magenta and amber streaks, twinkling sparkles and a pulsing glow, plus a bright amber outline that circles the option and twinkles. The overlay trails the pointer between options on a spring and stretches slightly as it travels, with a clear glass lens and an amber shine on top. The label turns white.
- **Dynamic background:** inside the open panel, `aurora` (warm orange, amber, blush and lilac light drifting) by default. It can also be `intelligence`, `none`, or a csod [dynamic-background](../../../dynamic-background/) (`galaxy`, `step-repeat`, `logo-ninja`) when its script is on the page.
- **Seamless motion:** the pill and the panel each have their own glass, built once at their final size. Opening animates only a clip-path and the panel's shadow, and the hover overlay only moves, so the refraction never flickers.
- **Keyboard:** Enter or Space on the logo opens the menu and focuses the first option, the arrow keys and Home/End move between options, and Escape closes it and returns focus to the logo. Under `prefers-reduced-motion` the menu appears without animation.

The glass is the standard one from [`csod-liquid-glass-ui`](../../csod-liquid-glass-ui/). Refraction is full in Chrome, Edge and Arc; Safari and Firefox show a frosted blur.

## Using it

```html
<link rel="stylesheet" href="branded-assets/design/brand-tokens.css">
<link rel="stylesheet" href="display-cards-stack/container-library/liquid-controls.css">
<link rel="stylesheet" href="dynamic-ui-displays/csod-liquid-glass-ui/csod-liquid-glass.css">
<link rel="stylesheet" href="dynamic-ui-displays/navigation-bar-ui/csod-product-ui/csod-product-ui.css">
<div id="product" style="position:fixed;top:20px;left:50%;transform:translateX(-50%)"></div>
<script src="display-cards-stack/container-library/liquid-controls.js"></script>
<script src="dynamic-ui-displays/csod-liquid-glass-ui/csod-liquid-glass.js"></script>
<script src="dynamic-ui-displays/navigation-bar-ui/csod-product-ui/csod-product-ui.js"></script>
<script>
  const pill = csod.mountProductPill(document.getElementById('product'));
  pill.el.addEventListener('csod:productselect', e => console.log(e.detail.id));   // 'learn', 'elevate' or 'intelligence'
</script>
```

`csod.mountProductPill(el, opts)` returns `{ el, open(), close(), toggle(), isOpen(), set(opts), destroy() }`. It fires `csod:producttoggle` (`e.detail.open`) and `csod:productselect` (`e.detail.id`), and calls `opts.onToggle(open)` and `opts.onSelect(id)`. The page-blur veil is added to `document.body` one layer below the pill (`zIndex`, default 60).

## Options and approved defaults

| Group | Options (defaults) |
|---|---|
| Content | `items` ([Learn+, Elevate+, Intelligence+] with ids learn, elevate, intelligence; a trailing "+" is drawn in the accent), `label` (aria, 'Cornerstone products'), `wordmark` (true; false shows the logomark only) |
| Liquid glass | `look` ('light', 'dark' or 'clean'). Every other glass value is set once, in [`csod-liquid-glass-ui`](../../csod-liquid-glass-ui/) |
| Logo orientation | `logoHeight` (26), `padX` (22), `padY` (12), `hoverScale` (1.05), `hoverGlow` (.19), `glowColor` ('#fff7f5'), `glowSize` (20), `hoverSheen` (.8), `shine` (.9), `shineWidth` (.4), `shineAngle` (18), `shineDuration` (1 s) |
| Logo physics | `openTime` (.55 s), `openGlow` (.35), `rise` (.5), `tileWidth` (175), `tileHeight` (47), `tileGap` (15), `panelPad` (21), `menuGap` (1), `panelRadius` (30), `tileRadius` (20), `tileOpacity` (.15), `fontSize` and `fontWeight` (0: the standard 14 px, 500), `ink` ('': the look's own), `accent` ('': #FA4616, softer on dark), `veilBlur` (14 px), `veilDim` (.28), `veilColor` ('#141414'), `closeOnSelect` (true) |
| Hover physics: overlay lag | `lensStiffness` (75), `lensDamping` (15), `magnet` (.25), `elasticity` (.35), `labelLag` (0 px), `labelLagTime` (.5 s), `lensShine` (.85) |
| Hover physics: intelligence | `intelFill` (.92), `intelGlow` (.75), `intelGlowSize` (20), `intelSpeed` (6 s), `intelRing` (1), `intelRingSpeed` (2.4 s a lap), `intelRingWidth` (1.6), `intelTwinkle` (.9), `intelText` ('#ffffff') |
| Dynamic background | `background` ('aurora'), `bgOpacity` (.3), `bgSpeed` (2), `bgBlur` (15) |

The defaults also live on `csod.mountProductPill.defaults`. These values were tuned in a slider preview and approved on 22 December 2026. The glass and type were standardised on 28 December 2026.
