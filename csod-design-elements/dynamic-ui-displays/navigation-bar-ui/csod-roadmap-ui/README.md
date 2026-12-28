# csod-roadmap-ui

The Roadmap button for proposal pages, in liquid glass and always oriented top left. It comes in two formats, a **pill** and a **rounded rectangle**, with an outline calendar beside the label.

**Preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/navigation-bar-ui/csod-roadmap-ui/ (add `?layout=rounded-rectangle` for the other format)

## What it does

- **Liquid glass:** the standard glass from [`csod-liquid-glass-ui`](../../csod-liquid-glass-ui/), with a pointer-following sheen. It is fitted once at its final size and never resizes, so it never flickers. Full refraction runs in Chrome, Edge and Arc; Safari and Firefox show a frosted blur.
- **Orientation:** fixed to the top left of the page (`top`, `left`).
- **Calendar:** an outline-only line graphic on a 24 px grid. Eight are included: `outline` (default), `grid`, `week`, `timeline`, `check`, `event`, `clock` and `spark` (the Cornerstone four-point spark). It does not animate.
- **Hover:** a light sweep (shine), a brighter glass sheen under the pointer, a soft glow and a slight swell.
- **Loading on click:** the calendar fades away and the letters of the label travel together, shrink and blur into three points, where three small Cornerstone logomarks (the exact path from [`branded-assets/logo/`](../../../branded-assets/logo/)) pop in and bounce in turn at the centre of the container. A shimmer runs through the glass behind them. When loading is done the logomarks dissolve, the label and calendar return and `csod:roadmapselect` fires.
- **Timed or manual:** `loadMode: 'timed'` runs for `loadTime`; `'manual'` keeps the logomarks bouncing until you call `done()`, for example once the roadmap content has loaded.
- **Accessibility:** a real button with a focus ring and `aria-busy` while loading; loading and loaded are announced to screen readers. Under `prefers-reduced-motion` the transitions are instant and nothing bounces.

## Using it

```html
<link rel="stylesheet" href="branded-assets/design/brand-tokens.css">
<link rel="stylesheet" href="display-cards-stack/container-library/liquid-controls.css">
<link rel="stylesheet" href="dynamic-ui-displays/csod-liquid-glass-ui/csod-liquid-glass.css">
<link rel="stylesheet" href="dynamic-ui-displays/navigation-bar-ui/csod-roadmap-ui/csod-roadmap.css">
<div id="roadmap"></div>
<script src="display-cards-stack/container-library/liquid-controls.js"></script>
<script src="dynamic-ui-displays/csod-liquid-glass-ui/csod-liquid-glass.js"></script>
<script src="dynamic-ui-displays/navigation-bar-ui/csod-roadmap-ui/csod-roadmap.js"></script>
<script>
  const rm = csod.mountRoadmap(document.getElementById('roadmap'), { layout: 'pill' });   // or 'rounded-rectangle'
  rm.el.addEventListener('csod:roadmapselect', () =>
    document.getElementById('roadmap-section').scrollIntoView({ behavior: 'smooth' }));
</script>
```

`csod.mountRoadmap(el, opts)` returns `{ el, load(), done(), reset(), isLoading(), set(opts), destroy() }`. It fires `csod:roadmaploading` when loading starts and `csod:roadmapselect` when it is done, and calls `opts.onLoading()` and `opts.onSelect()`. `csod.mountRoadmap.calendars` lists the calendar graphics and `csod.mountRoadmap.bgModes` the loading backgrounds.

## Options and approved defaults

| Group | Options (defaults) |
|---|---|
| Content | `layout` ('pill' or 'rounded-rectangle'), `label` ('Roadmap'), `ariaLabel` ('Open the roadmap') |
| Orientation | `position` ('fixed'), `top` (22), `left` (22), `zIndex` (60) |
| Liquid glass | `look` ('light', 'dark' or 'clean'). Every other glass value is set once, in [`csod-liquid-glass-ui`](../../csod-liquid-glass-ui/) |
| Shape and calendar | `height` (44), `padX` (16), `radius` (14, rounded rectangle only), `gap` (8), `iconSize` (20), `fontSize` and `fontWeight` (0: the standard 14 px, 500), `ink` ('': the look's own), `accent` ('#FA4616', focus ring), `calendar` ('outline'), `iconStroke` (1.6), `iconColor` ('': follows `ink`) |
| Hover | `hoverScale` (1.04), `hoverGlow` (.19), `glowColor` ('#fff7f5'), `glowSize` (20), `hoverSheen` (.8), `shine` (.9), `shineWidth` (.4), `shineAngle` (18), `shineDuration` (1 s) |
| Loading | `loadMode` ('timed' or 'manual'), `loadTime` (3 s) |
| Text to logomarks | `calHide` (true), `calHideTime` (.2 s), `calHideScale` (.15), `markPlace` ('centre' or 'label'), `conTime` (.45 s), `conStagger` (.03 s), `conScale` (.2), `conBlur` (1.5 px), `markPop` (.35 s) |
| Logomarks | `markSize` (8.25 px), `markColor` ('#ffe7e0'), `markGap` (4 px), `markShadow` (.25), `bounce` (7.5 px), `bounceSpeed` (1.5 s), `markStagger` (.16), `squash` (0), `markSpin` (0°) |
| Loading background | `bgMode` ('shimmer'; also 'aurora', 'gradient', 'pulse', 'color', 'none'), `bgColor` ('#ff4d00'), `bgColor2` ('#fff5f0'), `bgColor3` ('#ff0000'), `bgOpacity` (.8), `bgSpeed` (1), `bgBlur` (24 px), `bgScale` (1), `bgFade` (.45 s) |

The defaults also live on `csod.mountRoadmap.defaults`. These values were tuned in a slider preview and approved on 22 December 2026. The glass and type were standardised on 28 December 2026.
