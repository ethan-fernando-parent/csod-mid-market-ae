# interactive

Each folder has `index.html` (a live demo), `<name>.css` (extracted unchanged, in source order, from the v8 document) and, where needed, `<name>.js` (the document's logic, wrapped as a `csod.*` function).

| Element | Preview | Notes |
|---|---|---|
| `segmented-control/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/interactive/segmented-control/ | Glass pill tabs. The white thumb slides on `cubic-bezier(.3,1.3,.5,1)` and squashes (1.12 × .84) as it lands. Arrow keys work. `csod.mountSegmented(nav, labels, onChange)` |
| `expanding-cards/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/interactive/expanding-cards/ | Hover-to-expand cards that use the View Transitions API, with the document's guard rails (180 ms hover intent, 520 ms lock, a check that the pointer is really still inside). `csod.mountExpandingCards(el, cards)` |
| `value-pipeline/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/interactive/value-pipeline/ | Three phases. The open stage grows to flex 2.6, its neighbours tilt toward it in 3D, and glowing SVG flow links light up to it. `csod.mountValuePipeline(el, stages)`; wrap it in `id="s2"`. |
| `glass-toggle/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/interactive/glass-toggle/ | Native checkbox with `role="switch"` in a glass pill; the track lights orange when on. Compact size via `.rz-tg`. CSS only, plus an optional knob squash. |
| `glass-range-slider/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/interactive/glass-range-slider/ | Native range input with a gradient fill set from `--fill` and a thumb that squashes while dragged. The demo shows the one-line JS that sets `--fill`. |

All of them expect `design/brand-tokens.css` and look their best with `dynamic-ui-displays/liquid-glass-ui/reference/liquid-glass.css` and the logomark field behind them.

Some `.css` files contain id-scoped rules (`#s2 .stg`, `#rzSl`), because the document styled these elements per chapter. The demos reproduce those ids, so the cascade matches the document exactly.
