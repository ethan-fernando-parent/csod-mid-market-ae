# liquid-glass-ui v2

Liquid Glass for React with refraction that follows the **true outline of any shape**: continuous-corner squircles, Lamé superellipses, pills, circles, rectangles and custom SVG paths. It also includes concentric radii, spring physics and five semantic UI archetypes. Every material value stays customisable: `tintColor`, `opacity`, `refraction`, `blur`, `reflection`, `glowIntensity`, `stiffness`, `damping` and `elasticity`.

**Live playground (Shape Matrix Studio):** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/liquid-glass/liquid-glass-ui/demo/

The v1 baseline is the glass in the v8 panel document. It is extracted unchanged in [`../reference`](../reference). v1 drew highlights with static radial gradients and refracted with fractal noise (`feTurbulence`), so its distortion had no relation to the element's edge. v2 replaces both with a signed-distance-field bevel engine.

## What's new in v2

| Area | v1 (v8 document) | v2 |
|---|---|---|
| Refraction | `feTurbulence` noise through `feDisplacementMap` | A displacement map computed from the shape's **signed distance field**, drawn on an offscreen canvas and fed to `feImage`; light bends perpendicular to the perimeter |
| Shapes | `border-radius` boxes | `squircle`, `superellipse`, `pill`, `circle`, `rect`, `custom` SVG path, each with a matching clip path, shadow and rim |
| Bevel and shadow | Fixed | Scale with element area: thick glass on big blocks, droplet-like curvature on small controls |
| Nesting | Manual radii | `ConcentricProvider`: `innerRadius = Math.max(0, outerRadius - padding)` |
| Highlights | Radial gradient | A specular rim in the map's blue channel, lit from `lightAngle`, plus a pointer-following sheen clipped to the shape |
| Motion | CSS transitions | Frame-rate-independent springs (`stiffness`, `damping`) with area-preserving squash and stretch (`elasticity`) |
| Archetypes | None | `LiquidShape`, `LiquidBlock`, `LiquidFrame`, `LiquidDirectory`, `LiquidToggle` |

## Use it

The package isn't on npm. Use it straight from this repository:

```bash
git pull                                    # in your clone of csod-mid-market-ae
cd csod-design-elements/dynamic-ui-displays/liquid-glass/liquid-glass-ui
npm install
npm run build:lib                           # dist/liquid-glass-ui.js + dist/types
```

Then, in another project, either add it as a local dependency (`npm i ../path/to/liquid-glass-ui`) or import the TypeScript source directly (`liquid-glass-ui/source`) from a Vite or Next.js app. React 18 or 19 is a peer dependency. Styles inject themselves; to use a stylesheet instead, import `liquid-glass-ui/styles.css` and call `setAutoInjectStyles(false)`.

```tsx
import { LiquidBlock, LiquidFrame, LiquidDirectory, LiquidToggle, LiquidShape, LiquidGlassProvider } from 'liquid-glass-ui';

<LiquidGlassProvider material={MY_BRAND_GLASS}>
  <LiquidBlock shape="squircle" radius={32} exponent={5} padding={24} contrast="auto">
    <h2>Quarterly review</h2>
    <p>Readable over photos, video and scrolling text.</p>
  </LiquidBlock>

  <LiquidFrame src="/team.jpg" alt="The team" width={480} dispersion={0.35} />

  <LiquidDirectory tree={files} defaultExpanded={['src']} width={300} onSelect={open} />

  <LiquidToggle checked={on} onCheckedChange={setOn} aria-label="Notifications" />

  <LiquidShape shape="custom" path={LOGO_PATH} viewBox={[0, 0, 145.6, 146.4]} width={240} height={240} refraction={1.1} />
</LiquidGlassProvider>
```

`MY_BRAND_GLASS` is any partial material, for example `const MY_BRAND_GLASS = { tintColor: '#ffffff', opacity: 0.4, refraction: 0.8 }`.

## Material (every component)

| Prop | Range | Default | Effect |
|---|---|---|---|
| `tintColor` | any CSS colour | `#ffffff` | Glass tint; also the default glow colour |
| `opacity` | 0–1 | 0.42 | Tint fill opacity |
| `refraction` | −1 to 2 | 0.6 | Index of refraction `n = 1 + 0.5·abs(refraction)`; positive is convex (magnifying), negative concave |
| `blur` | px | 4 | Backdrop blur before refraction |
| `reflection` | 0–1 | 0.65 | Specular rim, rim stroke and sheen |
| `glowIntensity` | 0–1 | 0.2 | Inner rim glow and outer bloom |
| `stiffness` | ~40–1000 | 320 | Spring stiffness for morphs, drags and presses |
| `damping` | ~2–80 | 26 | Spring damping (ζ = damping / (2·√stiffness)) |
| `elasticity` | 0–1 | 0.35 | Velocity squash and stretch, press lift, overshoot |

Props win over the nearest `LiquidGlassProvider`, which wins over the defaults.

## Shapes (`LiquidShape` and everything built on it)

| `shape` | Geometry | Distance field |
|---|---|---|
| `squircle` | Rectangle whose corners are quarter superellipses of radius `radius`, exponent `exponent` (default 5, close to iOS continuous corners) | Exact distance to a dense polygon whose vertices lie exactly on the curve |
| `superellipse` | Full Lamé curve `abs(x/a)^n + abs(y/b)^n = 1` across the box | Exact distance to the polygon |
| `pill`, `rect`, `circle` | Circular arcs | Closed-form SDF |
| `custom` | Any SVG `path` in `viewBox` space, fitted to the box (keeps its aspect ratio unless `preserveAspectRatio={false}`) | Path2D rasterised at ×3, then an exact Euclidean distance transform |

Other props: `radius`, `exponent`, `padding`, `bevelWidth` (overrides the automatic width), `lightAngle` (0 = top, −45 = top-left), `refract` (`'backdrop'` or `'content'`), `dispersion` (prismatic split, 0–1), `shadow` (`true`, `false` or a partial `{ blur, y, opacity }`), `shadowColor`, `glowColor`, `pressable`, `sheen`, `renderMode`, `width`, `height`, `as`, `veil`.

## The SDF bevel engine (`src/core/sdf-bevel-generator.ts`)

For each map cell, with signed distance `d` (negative inside):

1. **Depth** `t = −d`. The bevel occupies `0 < t < bevel`, and `u = 1 − t / bevel` runs from 0 at the inner edge of the bevel to 1 at the perimeter.
2. **Surface**: a convex squircle cross-section, `h(u) = (1 − u⁴)^¼`, so the surface normal tilts by `θ = atan(abs(h′(u)))`.
3. **Snell's law**: `θt = asin(sin θ / n)`, and the lateral shift of the refracted ray is `bevel · h(u) · tan(θ − θt)`.
4. **Direction**: along the outward normal ∇d (for polygons, taken from the exact closest point on the outline). Convex glass samples inward, so the rim magnifies.
5. **Channels**: R and G hold the x/y shift (0.5 = none, normalised to `feDisplacementMap scale = 2 × max shift`); B holds specular, `reflection · rim(u) · (max(0, n·L)² + 0.35·max(0, −n·L)²)`.

Cells deeper than the bevel get exactly zero displacement, so the optical centre is perfectly clear. The bevel and shadow grow with area:

```
bevel  = min(min(w, h) / 2, 1.6 · sqrt(w·h)^0.55)      24×24 thumb → 9.2 px (77% of half-height)
shadow = blur 2 + 0.9·s^0.62, y 1 + 0.32·s^0.62          600×400 block → 48 px (thick glass)
```

Maps are drawn at full resolution once an element's size settles, at 96 cells on the long side while it morphs, and kept in an LRU cache (48 entries).

**Verified accuracy** (`npm test`, 27 tests):
- The distance transform matches the exact circle SDF to within 0.5 / scale px, and the rounded-rect SDF to within 0.33 px at ×2.
- Superellipse refraction directions are within **2°** of the analytic normal of the Lamé curve (n = 3, 4, 6). The custom-path engine is within 3°.
- The flat interior is exactly neutral (R = G = 128, B = 0).
- Springs give the same result at 60 Hz and 144 Hz, critical damping doesn't overshoot, and squash and stretch preserve area.

## Concentric radii (`src/core/concentric-context.tsx`)

Every glass surface publishes `{ radius, padding }`. A nested surface without an explicit `radius` uses `Math.max(0, outerRadius − padding)`, so the gap stays even all the way around at any depth. Example: a 72 px-tall pill dock with `padding={10}` gives its 52 px buttons a radius of 26, which makes them circles.

## Archetypes

- **`LiquidBlock`**: content container with `contrast="auto"`. It samples the backdrop on a 3×3 grid (`elementsFromPoint`; media are read per pixel when same-origin) on scroll, on resize and every 800 ms. It switches between dark ink on a white veil and white ink on a smoky veil, with hysteresis, and thickens the veil over busy backdrops (`legibility`, 0–1). The ink colour is exposed as `--lg-fg`.
- **`LiquidFrame`**: image or video (`src`, or your own `children`). It refracts its own content (`refract="content"`): the centre has zero distortion, while the rim magnifies with prismatic RGB separation (`dispersion`). The dominant colour of the outer 12% of pixels tints the rim glow, the bloom and the drop shadow. It is re-sampled while a video plays; cross-origin media need `crossOrigin` plus CORS headers.
- **`LiquidDirectory`**: a tree (`tree: DirNode[]`), controlled or uncontrolled. The glass height springs to the content as folders open and close, and rows materialise in (blur and scale to sharp, staggered). Keyboard: arrows, Home/End, Enter/Space. Uses `role="tree"` with a roving tabindex.
- **`LiquidToggle`**: `role="switch"`. Grab the thumb and it lifts into a clear magnifying lens; it stretches along the drag in proportion to velocity and springs home. The track lights from within in `accentColor`, with bloom set by `glowIntensity`. A tap toggles; a fling or drag past halfway sets it. Space, Enter and the arrow keys also work. Sizes are `sm`, `md` and `lg`.
- **`LiquidShape`**: the polymorphic base (`as="nav"`, `as="button"`, …). The playground's dock pill is built from it.

## Browser support

True refraction needs `backdrop-filter: url(#svg-filter)`, which renders in **Chromium** (Chrome, Edge, Arc, Opera, Brave). Safari and Firefox get an automatic fallback with the same shapes, clipping, shadow, rim, sheen, glow, springs and concentric radii, and `blur() saturate()` in place of refraction. `LiquidFrame` refracts its own content with a regular `filter`, which works in all three engines. To preview the fallback in Chrome, open the playground with `?render=css`; in code, use `setRenderModeOverride('css')` or the `renderMode` prop.

Glass picks up the page behind it only if no ancestor creates a backdrop root (`filter`, `opacity < 1`, `mask`, `clip-path`, `backdrop-filter`, `mix-blend-mode`), so keep those off the glass's ancestors. `prefers-reduced-motion` turns off springs, materialisation and stretch.

## Shape Matrix Studio (`src/playground/ShapeMatrixStudio.tsx`)

Tabs for **Content Block**, **Image Frame**, **Directory Tree**, **Toggle** and **Dock Pill** (deep-linkable: `#block`, `#frame`, `#directory`, `#toggle`, `#dock`). They sit over a live background of drifting brand blobs plus an auto-scrolling column of light, dark, orange and photo bands. The panel controls the shape (kind, radius, exponent, custom path presets including the Cornerstone mark), the light angle, the bevel override, all nine material values, and motion. **Export** copies JSX (non-default values only) and a CSS token block (`--lg-tint`, `--lg-refraction`, … `--lg-backdrop-fallback`) in one click; `toJSX` and `toCSSTokens` are also exported from the package.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Playground with hot reload |
| `npm test` | 27 Node tests (geometry, EDT accuracy, optics, springs, colour, export) |
| `npm run typecheck` | `tsc --noEmit`, strict |
| `npm run build:lib` | `dist/liquid-glass-ui.js` (ES module, about 16 kB gzipped) plus `.d.ts` files |
| `npm run build:demo` | Rebuilds `demo/`, the static playground that GitHub Pages serves |

## Layout

```
src/
  core/
    sdf-bevel-generator.ts   SDF bevel engine (offscreen canvas -> feImage)
    geometry.ts              squircle / superellipse / pill / circle / custom outlines, exact SDFs, rasteriser
    edt.ts                   exact Euclidean distance transform (Felzenszwalb-Huttenlocher)
    concentric-context.tsx   concentric radius context
    material.ts, material-context.tsx
    spring.ts, hooks.ts      springs, size observer, draft/full map quality
    color.ts                 edge-colour extraction, luminance
    export.ts                JSX + CSS token export
    support.ts, styles.ts
  shapes/                    LiquidShape, LiquidBlock, LiquidFrame, LiquidDirectory, LiquidToggle
  playground/                ShapeMatrixStudio, demo assets, studio.css, index.html
  styles/liquid-glass.css    the injected CSS as a stylesheet
test/                        node --test suites
demo/                        built playground (committed for GitHub Pages)
```
