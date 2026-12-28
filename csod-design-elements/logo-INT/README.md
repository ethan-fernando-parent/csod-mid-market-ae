# logo-INT

Branded logo preloaders that play before a page appears. Each one draws the logo from the exact paths in [`../branded-assets/logo/`](../branded-assets/logo/), in Cornerstone orange `#FA4616` and ink `#141414`.

| Element | Preview | What it does |
|---|---|---|
| `csod-parent-home/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/logo-INT/csod-parent-home/ | The v8 panel document's intro, unchanged. The mark pops in at centre, the wordmark slides out from behind it and back, the mark pulses, then an orange circle wipes the screen and fades to reveal the page (about 4.8 s). Click, Escape, Enter or Space skips it; it is skipped entirely under `prefers-reduced-motion`. |
| `csod-click-to-expand/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/logo-INT/csod-click-to-expand/ | The logomark sits in a liquid-glass orb that tilts with the pointer, with a heartbeat ring on its edge and orange hues orbiting around it (never through it). Clicking it starts one full 3D rotation (2.2 s): the orb lifts, a light band sweeps the glass, it stretches into a capsule and the wordmark slides out from behind the mark. After the turn, an orange wipe from the mark reveals the page. The Skip button or Escape jumps straight to the page; under `prefers-reduced-motion` the click reveals it at once. |

## Using them

```html
<link rel="stylesheet" href="branded-assets/design/brand-tokens.css">

<!-- csod-parent-home: copy the #intro / #wipe / #skip markup from csod-parent-home/index.html -->
<link rel="stylesheet" href="logo-INT/csod-parent-home/logo-preloader.css">
<script src="logo-INT/csod-parent-home/logo-preloader.js"></script>
<script>csod.playLogoPreloader({ onReveal: () => startPage(), onDone: () => {} });</script>

<!-- csod-click-to-expand: needs no markup, the script builds its own overlay -->
<link rel="stylesheet" href="logo-INT/csod-click-to-expand/csod-click-to-expand.css">
<script src="logo-INT/csod-click-to-expand/csod-click-to-expand.js"></script>
<script>csod.playClickToExpand({ onReveal: () => startPage(), onDone: () => {} });</script>
```

The `csod-parent-home` CSS is extracted unchanged by `tools/extract_elements.py`; its JS keeps the document's timings, easings and the −865 px wordmark offset. `csod-click-to-expand` is written by hand (the extractor doesn't touch it). It reuses that clip edge and offset, the standard glass from `dynamic-ui-displays/csod-liquid-glass-ui`, and the same orange wipe.

The 3D turn and glass blur look best in Chrome, Edge and Safari; Firefox shows the same motion with lighter glass.
