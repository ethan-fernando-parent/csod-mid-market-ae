# home-screen-animations

| Element | Preview | What it does |
|---|---|---|
| `hero-reveal/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/home-screen-animations/hero-reveal/ | Glass blocks rise in 80 ms apart (`[data-a]`), and `[data-count]` figures count up with an ease-out cubic (1.2 s, en-AU grouping). Includes the hero card and stat tiles. |

```html
<script src="home-screen-animations/hero-reveal/hero-reveal.js"></script>
<script>csod.revealScene(sceneEl); csod.countUp(sceneEl);</script>
```

The CSS is extracted unchanged. The logo preloader that used to live here is now [`../logo-INT/csod-parent-home/`](../logo-INT/csod-parent-home/).
