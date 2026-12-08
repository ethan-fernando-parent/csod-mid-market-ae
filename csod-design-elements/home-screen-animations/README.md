# home-screen-animations

| Element | Preview | What it does |
|---|---|---|
| `logo-preloader/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/home-screen-animations/logo-preloader/ | The mark pops in at centre, the wordmark slides out from behind it and back, the mark pulses, then an orange circle wipes the screen and fades to reveal the page (about 4.8 s). Click, Escape, Enter or Space skips it; it is skipped entirely under `prefers-reduced-motion`. |
| `hero-reveal/` | https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/home-screen-animations/hero-reveal/ | Glass blocks rise in 80 ms apart (`[data-a]`), and `[data-count]` figures count up with an ease-out cubic (1.2 s, en-AU grouping). Includes the hero card and stat tiles. |

```html
<!-- preloader: copy the #intro / #wipe / #skip markup from logo-preloader/index.html -->
<script src="home-screen-animations/logo-preloader/logo-preloader.js"></script>
<script>csod.playLogoPreloader({ onReveal: () => startPage(), onDone: () => {} });</script>

<script src="home-screen-animations/hero-reveal/hero-reveal.js"></script>
<script>csod.revealScene(sceneEl); csod.countUp(sceneEl);</script>
```

The CSS is extracted unchanged. The JS keeps the document's timings, easings and the −865 px wordmark offset, wrapped so it no longer calls the document's chapter player.
