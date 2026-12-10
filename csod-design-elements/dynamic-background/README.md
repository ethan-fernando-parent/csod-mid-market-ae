# backgrounds

## logomark-field
**Preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-background/logomark-field/

Three warm blurred blobs drift slowly while 24 Cornerstone logomarks rise from the bottom of the screen, sway and rotate (48–88 s per cycle). A seeded Park–Miller PRNG (seed 11) gives the same layout on every load. It is fixed behind the page, so glass picks up its colour.

```html
<link rel="stylesheet" href="design/brand-tokens.css">
<link rel="stylesheet" href="dynamic-background/logomark-field/logomark-field.css">
<div id="bgf" aria-hidden="true"></div>
<script src="dynamic-background/logomark-field/logomark-field.js"></script>
<script>const field = csod.mountLogomarkField(document.getElementById('bgf'), { count: 24, seed: 11 });</script>
```

- `logomark-field.css` is extracted unchanged (15 rules, including the `rise`, `sway` and `drift` keyframes and the reduced-motion fallback).
- `logomark-field.js` is the document's generator wrapped as `csod.mountLogomarkField(el, { seed, count, cool })`.
- **Cool layer:** v8 also contains a cool blue diagnostic layer (`#bgf .cool`) that nothing ever turns on (it stays at opacity 0). It is kept here; `field.setCool(true)` fades it in.
