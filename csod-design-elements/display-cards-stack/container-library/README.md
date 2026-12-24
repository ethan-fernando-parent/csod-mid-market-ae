# container-library

The approved liquid-glass containers for proposals. A container is added here only once it has been approved.

| Folder | Preview | Contents |
|---|---|---|
| [`stat-container-cards/`](stat-container-cards/) | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/ | Ten chart cards, each with a schema that says when to use it and what data it needs. `manifest.json` lists them all for agents |

**Slider preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/ (the same ten cards, with every design value on a slider and a Copy code button)

Shared by every card:

- `container-library.js`, `container-library.css`: draws the ten charts
- `liquid-controls.js`, `liquid-controls.css`: the glass surface and controls, built from `src/` and `vendor/liquid-glass/` with `node build.mjs`
- `vendor/liquid-glass/`: Liquid Glass for the Web 4.0.3 by Zaki Sheriff (MIT)
- `vendor/inter/`: the Inter typeface (SIL Open Font License 1.1)
