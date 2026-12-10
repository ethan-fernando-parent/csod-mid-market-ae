# liquid_glass

| Folder | What it is |
|---|---|
| [`reference/`](reference/) | **v8 baseline.** The Liquid Glass material exactly as the panel document ships it: frosted `.glass` fill, pointer-following radial highlight (`::before`), masked rim gradient (`::after`), the per-chapter variants, and the `#lgr` noise-refraction filter on the nav pill. Preview: https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/liquid-glass/reference/ |
| [`liquid-glass-ui/`](liquid-glass-ui/) | **v2 upgrade.** A React and TypeScript library: SDF bevel engine (refraction parallel to the true perimeter of any shape), squircle, superellipse, pill, circle, rect and custom SVG path shapes, concentric radii, spring physics, and the `LiquidBlock`, `LiquidFrame`, `LiquidDirectory`, `LiquidToggle` and `LiquidShape` archetypes, with every material value customisable. Playground: https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/liquid-glass/liquid-glass-ui/demo/ |

Use `reference/` for plain HTML/CSS pages that should match the v8 document exactly. Use `liquid-glass-ui` for new React work.
