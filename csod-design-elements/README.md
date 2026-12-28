# csod-design-elements

The design elements from the **v8 panel document** (`../csod-panel-document/cornerstone-bramble-role-play.html`), separated into reusable pieces, all in one standard liquid glass.

**Gallery:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/

The source document is unchanged. The stylesheets whose header says so were extracted from it rule by rule, in source order, by `tools/extract_elements.py`. The document was built in revision passes where later rules override earlier ones, so nothing was rewritten by hand.

## For agents: start here

Read [`manifest.json`](manifest.json) first. It holds the choices to put to the user (opening logo, background, navigation bar format, and which of ROI, Value and Solution show), the fixed rules (the Cornerstone logo pill and the Roadmap button are in every proposal, each chapter is its own page, and what opens each interactive element), when to use every card, and the files to load, in order.

It is generated from the manifests inside the folders. After changing one of those, run `node build.mjs` here. `node build.mjs --check` says whether anything is out of date.

## Folders

| Folder | Contents |
|---|---|
| [`branded-assets/logo/`](branded-assets/logo/) | Cornerstone logo and logomark (SVG), the exact paths every logo element uses |
| [`branded-assets/design/`](branded-assets/design/) | Brand tokens, type scale, stat icons |
| [`dynamic-background/`](dynamic-background/) | A full-screen switcher plus three backgrounds: `csod-logo-ninja` (metaballs and 3D logomarks in glass bubbles; also holds the v8 `logomark-field` the demos use), `csod-step-&-repeat` (halftone liquid-glass logomarks, a gentle edge ripple, adjustable via options) and `csod-galaxy` (dichroic glass wave with logomark glimmers and a white logomark watermark, adjustable via options) |
| [`logo-INT/`](logo-INT/) | Logo preloaders: `csod-parent-home` (mark, wordmark, orange wipe) and `csod-click-to-expand` (liquid-glass orb that spins open into the full logo) |
| [`display-cards-stack/`](display-cards-stack/) | `container-library`, the approved proposal containers: `stat-container-cards` (22 chart cards; preview: https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/), `text-container-card` (10 written cards; preview: https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/text-container-card/) and `number-container-card` (1 number card; preview: https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/number-container-card/), each with schemas that tell an agent when to use it |
| [`interactive-elements/`](interactive-elements/) | Elements a customer can operate, in the display-cards glass: `roi-calculator` (preview: https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/roi-calculator/), `cost-of-inaction` (preview: https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/cost-of-inaction/), `mutual-success-plan` (preview: https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/mutual-success-plan/) and `scope-builder` (preview: https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/scope-builder/) |
| [`dynamic-ui-displays/csod-liquid-glass-ui/`](dynamic-ui-displays/csod-liquid-glass-ui/) | The one liquid glass specification: the display-cards engine with one set of values (light, dark, clean), the hover lens and the navigation type. Every glass surface outside the cards uses it. Preview: https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/csod-liquid-glass-ui/ |
| [`dynamic-ui-displays/navigation-bar-ui/`](dynamic-ui-displays/navigation-bar-ui/) | Liquid-glass navigation bars for the proposal chapters in three formats: `pill-bar-ui`, `rounded-rectangle-bar-ui` and `directory-tree-ui`, with a motion-lag glass lens, shine and an intelligence hover on ROI, Value and Solution |
| [`dynamic-ui-displays/navigation-bar-ui/csod-product-ui/`](dynamic-ui-displays/navigation-bar-ui/csod-product-ui/) | The Cornerstone logo pill in liquid glass that opens a panel of Learn+, Elevate+ and Intelligence+, with a page blur, an intelligence hover that trails the pointer and a dynamic background |
| [`dynamic-ui-displays/navigation-bar-ui/csod-roadmap-ui/`](dynamic-ui-displays/navigation-bar-ui/csod-roadmap-ui/) | The top-left Roadmap button in liquid glass (pill or rounded rectangle) with an outline calendar; on click the label consolidates into three bouncing Cornerstone logomarks over a shimmer. Preview: https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/dynamic-ui-displays/navigation-bar-ui/csod-roadmap-ui/ |
| [`tools/`](tools/) | `extract_elements.py`, which regenerates every extracted `.css` file, logo and icon from the panel document |

Each element folder has a live `index.html` demo, so every element above has a GitHub Pages link.

## Reusing an element

```bash
git clone https://github.com/ethan-fernando-parent/csod-mid-market-ae.git   # or: git pull
```

Plain HTML pages: link `branded-assets/design/brand-tokens.css`, then the element's `.css` and (if it has one) its `.js`, and copy the markup from its `index.html`. The JS files are classic scripts that add functions to `window.csod`, so they work from `file://` too. Anything in glass also needs the four files listed in [`csod-liquid-glass-ui`](dynamic-ui-displays/csod-liquid-glass-ui/).

## Regenerating after a new document version

```bash
python3 csod-design-elements/tools/extract_elements.py csod-panel-document/<new-version>.html
```

This rewrites only the generated `.css` files, `branded-assets/logo/` and `branded-assets/design/icons/`. Each `.css` header records the source file's SHA-1. The demos, JS adapters and READMEs are maintained by hand. The selector patterns for each element are listed in `SPECS` at the top of the tool.

## Not extracted yet

These are still only inside the panel document: the audit-simulation map and accordion (Problem chapter), and the 12-week roadmap Gantt. Their CSS is heavily tied to the document's chapter ids; they can be added to `SPECS` the same way.

## Notes

- **Font:** Salesforce Sans is embedded in the document but not copied here; see `branded-assets/design/README.md`.
- **Brand:** colours and logos are Cornerstone's, taken from the role-play document. The document's footer says it is a role-play proposal for a fictional company, not an official Cornerstone OnDemand document.
