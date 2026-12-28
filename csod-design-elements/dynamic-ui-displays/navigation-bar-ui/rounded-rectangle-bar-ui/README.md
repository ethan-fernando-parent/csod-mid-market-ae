# rounded-rectangle-bar-ui

The pill's compact twin: the same glass, dividers, lens, shine and intelligence hover, with squared-off 16 px corners. Add a `title` to show it on the left, or `fullWidth: true` for a full-width header bar.

**Preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/navigation-bar-ui/rounded-rectangle-bar-ui/

Hover **ROI**, **Value** or **Solution** for the intelligence hover: an orange-amber glow with sparkles and an outline that circles and twinkles.

```html
<link rel="stylesheet" href="branded-assets/design/brand-tokens.css">
<link rel="stylesheet" href="dynamic-ui-displays/navigation-bar-ui/navigation-bar-ui.css">
<nav id="nav"></nav>
<script src="dynamic-ui-displays/navigation-bar-ui/navigation-bar-ui.js"></script>
<script>csod.mountNavBar(document.getElementById('nav'), { layout: 'rounded-rectangle' });</script>
```

The component and every option are documented in [`../README.md`](../README.md).
