# display-cards-stack

Proposal display cards. Formerly `home-screen-animations/`.

| Element | Preview | What it does |
|---|---|---|
| `standard-container-card/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/standard-container-card/ | The standard liquid-glass container, built on liquid-glass-ui v2. It is a clean shell that grows with its content, with a full-shape shine on hover. One approved spec covers hero, body and footer. |
| `container-library/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/ | The approved proposal containers. Holds `stat-container-cards/`: ten chart cards in liquid glass, each with a schema (`use_when`, `avoid_when`, `data_constraints`, `required_fields`), plus a `manifest.json` an agent can choose from. Slider preview: https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/ |
| `hero-reveal/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/hero-reveal/ | Glass blocks rise in 80 ms apart (`[data-a]`), and `[data-count]` figures count up with an ease-out cubic (1.2 s, en-AU grouping). Includes the hero card and stat tiles. |

```html
<script src="display-cards-stack/hero-reveal/hero-reveal.js"></script>
<script>csod.revealScene(sceneEl); csod.countUp(sceneEl);</script>
```

The CSS is extracted unchanged. The logo preloader that used to live here is now [`../logo-INT/csod-parent-home/`](../logo-INT/csod-parent-home/).
