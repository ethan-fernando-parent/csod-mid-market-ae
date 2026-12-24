# container-library

The engine behind [`../stat-container-cards/`](../stat-container-cards/): 49 proposal containers in liquid glass, grouped into Text, Charts, Numbers and Diagrams. Only the ten in `stat-container-cards` are approved for proposals. The rest are here to browse and tune.

**Preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/ (catalog, sliders for every design value, and a Copy code button)

- `container-library.js`, `container-library.css`: the containers. `csod.mountContainer(el, { type, data, design })`
- `liquid-controls.js`, `liquid-controls.css`: the glass surface and controls, built from `src/` and `vendor/liquid-glass/` with `node build.mjs`
- `vendor/liquid-glass/`: Liquid Glass for the Web 4.0.3 by Zaki Sheriff (MIT)
- `vendor/inter/`: the Inter typeface (SIL Open Font License 1.1)
