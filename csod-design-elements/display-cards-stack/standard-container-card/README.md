# standard-container-card

The proposal's standard container: a clean liquid-glass shell built on [`liquid-glass-ui`](../../dynamic-ui-displays/liquid-glass-ui/) v2. It draws nothing inside. Content you put in it sits on the glass, and the shell grows to fit.

**Preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/standard-container-card/

Dropdowns along the top of the preview switch:
- the background: `dynamic-background`'s logo-ninja, step-&-repeat, galaxy, the v8 logomark field, the liquid-glass-ui Studio stage, or plain paper
- the overlays from `dynamic-ui-displays`: navigation bar, product pill and roadmap
- which containers show

## What it does

- **Liquid glass (liquid-glass-ui `LiquidShape`):**
  - refraction through a displacement map built from the shell's exact outline, so light bends along the edge and the centre stays clear
  - a bevel and shadow that scale with the shell's area
  - a specular rim lit from the light angle, and a pointer-following sheen
  - glow and spring motion
- **Shine:** on hover, a soft band of light sweeps across the whole shape, clipped to its corners.
- **Hover:** the glow springs from white to `hoverGlowColor`.
- **Entrance:** the shell rises into place. Only a transform moves, so the glass keeps refracting while it moves.
- **Adapts to content:** HTML placed in the element, or passed to `setContent()`, sits on the glass. The shell grows past `minHeight` to fit, and the refraction map is rebuilt once the size settles.
- Full refraction runs in Chrome, Edge and Arc. Safari and Firefox get the library's frosted-blur fallback. `prefers-reduced-motion` turns off the shine and the entrance.

## Using it

```html
<link rel="stylesheet" href="display-cards-stack/standard-container-card/standard-container-card.css">
<section id="hero"><!-- optional content --></section>
<script src="display-cards-stack/standard-container-card/standard-container-card.js"></script>
<script>
  const hero = csod.mountDyCard(document.getElementById('hero'), { kind: 'hero' });
  // later: hero.setContent('<h1>…</h1>');
</script>
```

`csod.mountDyCard(el, opts)` returns `{ el, set(opts), setContent(html | node | null), replay(), shine(), options(), destroy() }`. `kind` is `'hero'`, `'body'` or `'footer'`. All three use the approved spec today; the `kind` lets each one be tuned separately later. `csod.mountDyCard.defaults(kind)` returns the defaults.

## Approved spec (22 Dec 2026), now the defaults

| Group | Values |
|---|---|
| Size | `minHeight` 450, `maxWidth` 1260 (centred), `padding` 30 |
| Shape | `container` 'shape', `shape` 'rect', `radius` 45, `exponent` 7.5 |
| Material | `tintColor` '#ffffff', `opacity` 0, `refraction` 0.5, `blur` 5, `reflection` 0.65, `glowIntensity` 0.5 |
| Shadow | automatic size, `shadowColor` '#1f2123' |
| Motion | `stiffness` 330, `damping` 26, `elasticity` 0.5 |
| Shine | on hover, `shine` 0.7, `shineWidth` 0.18, `shineAngle` 20°, `shineDuration` 1.4 s |
| Hover | `hoverGlow` 0.45, `hoverGlowColor` '#fffbfa' |
| Entrance | `rise` 18 px over 0.6 s |

Approved page setup: `csod.mountLogoNinja(bg)`, `csod.mountNavBar(nav, { layout: 'pill' })`, `csod.mountProductPill(product)` and `csod.mountRoadmap(roadmap, { layout: 'pill' })`.

## Files

| File | What it is |
|---|---|
| `standard-container-card.js` | The built bundle: this component, liquid-glass-ui and React in one classic script |
| `standard-container-card.css` | Shell, shine, hover and entrance styles; liquid-glass-ui injects its own |
| `src/standard-container-card.tsx` | Source |
| `build.mjs` | Rebuilds the bundle from the source and from liquid-glass-ui's source. Run `npm install` in `dynamic-ui-displays/liquid-glass-ui` first, then `node build.mjs` |
| `index.html` | The preview |
