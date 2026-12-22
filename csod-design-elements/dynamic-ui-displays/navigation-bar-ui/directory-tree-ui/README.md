# directory-tree-ui

A vertical liquid-glass panel: a "Proposal" root with each chapter as a folder that opens and closes smoothly. Arrows sit left of the labels, there are no tree lines, the type is 12.5 px, labels don't drift, the lens keeps to the rows and the shine sweeps once on entry. Pass `children` on items for sub-sections; they inherit the intelligence hover from their chapter. The demo's sub-sections are sample content.

**Preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/navigation-bar-ui/directory-tree-ui/

Hover **ROI**, **Value** or **Solution** for the intelligence hover: an orange-amber glow with sparkles and an outline that circles and twinkles.

```html
<link rel="stylesheet" href="design/brand-tokens.css">
<link rel="stylesheet" href="dynamic-ui-displays/navigation-bar-ui/navigation-bar-ui.css">
<nav id="nav"></nav>
<script src="dynamic-ui-displays/navigation-bar-ui/navigation-bar-ui.js"></script>
<script>csod.mountNavBar(document.getElementById('nav'), { layout: 'directory-tree' });</script>
```

The component and every option are documented in [`../README.md`](../README.md).
