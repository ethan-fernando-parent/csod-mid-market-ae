# pill-bar-ui

A floating liquid-glass capsule: the six chapters as text, split by short vertical dividers (20% of an option's height, hidden beside the selected and hovered options). No logomark and no icons.

**Preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/navigation-bar-ui/pill-bar-ui/

Hover **ROI**, **Value** or **Solution** for the intelligence hover: an orange-amber glow with sparkles and an outline that circles and twinkles.

```html
<link rel="stylesheet" href="branded-assets/design/brand-tokens.css">
<link rel="stylesheet" href="dynamic-ui-displays/navigation-bar-ui/navigation-bar-ui.css">
<nav id="nav"></nav>
<script src="dynamic-ui-displays/navigation-bar-ui/navigation-bar-ui.js"></script>
<script>csod.mountNavBar(document.getElementById('nav'), { layout: 'pill' });</script>
```

The component and every option are documented in [`../README.md`](../README.md).
