# stat-container-cards

22 chart cards for customer proposals. Each card has a schema that says when to use it, when to avoid it, and what data it needs.

| Card | Use when | Avoid when |
|---|---|---|
| `clustered-column-chart-card/` | Comparing 2-3 related numeric series side-by-side across the same discrete categories. | More than 6 categories or long text labels. |
| `horizontal-bar-chart-card/` | Ranking a single numeric series across categories, especially when labels are long. | Showing continuous change over time. |
| `funnel-card/` | Showing sequential, decreasing progression across ordered stages where each stage is a subset of the previous. | Independent categories that do not flow sequentially. |
| `lollipop-card/` | Comparing many categories (8-15+) or tightly clustered values where thin stems reduce visual clutter. | Only 2-3 summary values where bolder visual weight is preferred. |
| `small-multiples-card/` | Comparing the same metric or trend across multiple parallel segments (4-8+) on a shared, synchronized scale. | Only 1-2 segments exist. |
| `waterfall-chart-card/` | Explaining how a starting value transitions to an ending total through positive and negative additive steps. | Values do not mathematically sum from baseline to target. |
| `column-chart-card/` | Showing a single numeric series across discrete time periods or short categorical labels (3-7 bars). | Long labels or multi-series side-by-side comparisons. |
| `line-chart-card/` | Tracking continuous trends, trajectories, or rates of change across ordered time intervals (1-4 series). | Unordered categories or more than 4-5 overlapping series. |
| `funding-bar-card/` | Displaying proportional allocation of a fixed numeric total across named segments or phases. | Unrelated values that do not share a parent total. |
| `switchable-chart-card/` | Presenting 2-3 alternate views or lenses of the same underlying dataset inside a single toggleable container. | Only one useful representation exists for the data. |
| `pie-chart-card/` | Showing simple part-to-whole proportions of a single total across 2-5 distinct categories. | More than 5 categories, values that are very close in size, or data that does not sum to 100%. |
| `donut-chart-card/` | Showing part-to-whole proportions (2-5 categories) while surfacing a single headline summary metric inside the center cutout. | More than 5 categories, multi-series comparisons, or when no meaningful center KPI exists. |
| `multi-line-chart-card/` | Comparing continuous trends, trajectories, or rates of change across 2-4 related series over the same ordered time intervals. | Unordered categories or more than 4-5 overlapping lines (use small-multiples-card instead). |
| `stacked-column-card/` | Showing how a total changes across discrete categories or time periods while simultaneously breaking each total down into 2-4 constituent parts. | Precise comparison of middle/upper segment heights is required (use clustered-column-chart-card instead). |
| `waffle-chart-card/` | Representing a percentage, completion ratio, or 2-3 part proportion as an intuitive 10x10 discrete grid of units. | Comparing many categories, large exact integers, or time-series trends. |
| `slope-and-dumbbell-card/` | Highlighting the magnitude and direction of change (delta) between exactly two states, points in time, or groups across multiple items. | More than two states/time points exist (use multi-line-chart or small-multiples-card instead). |
| `bullet-graph-card/` | Measuring a single actual value against qualitative performance ranges (e.g. low, mid, high) and a discrete target threshold marker. | Showing multi-period historical trends or categorical breakdowns without a target. |
| `inline-sparklines-card/` | Embedding an ultra-compact, axis-free trend curve directly inside a metric pill, KPI header, or table row to show quick directional momentum. | Exact intermediate values, axis ticks, or multi-series comparisons are needed. |
| `butterfly-bar-card/` | Comparing two opposing cohorts, paired metrics, or actual-vs-variance distributions mirrored left and right around a shared central axis. | More than two cohorts exist or categories do not share a comparable scale. |
| `sankey-card/` | Visualizing volume, flow, or redistribution moving from source nodes through intermediate stages to destination nodes. | No quantitative transfer occurs between nodes or there are too many crossing links to remain readable. |
| `text-and-chart-card/` | Pairing a structured data visualization directly alongside explanatory prose, key takeaways, or bulleted narrative inside a single unified container. | The chart stands alone without supporting commentary or dense full-width visual space is required. |
| `split-card/` | Dividing a single container into two balanced side-by-side panels to juxtapose two complementary views, datasets, or states. | More than two items need equal horizontal space or content requires full-width readability. |

## Choosing a card (for agents)

1. Read `manifest.json`. It lists every card with `description`, `use_when`, `avoid_when`, `data_constraints` and `required_fields`.
2. Rule out any card whose `avoid_when` matches, or whose `data_constraints` the data cannot meet.
3. Open the chosen card's `schema.json` and fill in its fields. `examples` holds a complete one.
4. Run `csod.statCards.check(name, data)`. It returns an empty list when the data fits, otherwise the problems in plain English.

Some choices sit close together:

- One short series: `column-chart-card`. More than 7 items: `lollipop-card`. Long labels: `horizontal-bar-chart-card`.
- Two or three series: `clustered-column-chart-card` for categories, `multi-line-chart-card` for time.
- The same trend for four or more segments: `small-multiples-card`, not a crowded line chart.
- One series over time, or a trend against a reference line: `line-chart-card`.
- Parts of one total: `pie-chart-card` for the split alone, `donut-chart-card` with a headline figure, `waffle-chart-card` for a percentage people can count, `funding-bar-card` for a budget, `stacked-column-card` when the total also changes.
- Exactly two states: `slope-and-dumbbell-card`. Two groups: `butterfly-bar-card`. A result against a target: `bullet-graph-card`.
- A chart with words beside it: `text-and-chart-card`. Two charts, or a chart and one statement: `split-card`.
- Steps that raise and lower a total: `waterfall-chart-card`.

`text-and-chart-card` and `split-card` draw other cards inside them. Load the script of each card they use as well.

## Glass

`csod.statCards.mount(el, name, data, { look })` takes `light` (the default), `dark` or `clean`. Light and dark are see-through, so give them a photo or gradient to sit on: on a flat page there is nothing for the glass to bend, and it reads as a plain card. Use `clean` there.

## Background

The previews open on the approved background. `card-background.js` can put any element from `../../../dynamic-background/` behind the cards instead, without changing the cards:

```html
<div id="bg" style="position:fixed;inset:0;z-index:-1" aria-hidden="true"></div>
<script src="container-library/stat-container-cards/card-background.js"></script>
<script>const bg = csod.cardBackground(document.getElementById('bg'), 'csod-galaxy');</script>
```

- Names: `csod-logo-ninja`, `csod-step-&-repeat`, `csod-galaxy`, or `approved` for the page's own background. `bg.set(name)` switches.
- It loads the background's own files, so an update to a background shows up here too.
- These backgrounds are pale. Mount the cards with `look: 'light'` on them; `dark` turns grey.
- Any preview opens on a chosen pair from its link: `?bg=csod-galaxy&look=light`. Write `csod-step-&-repeat` as `csod-step-%26-repeat`.

## Files

- `<card>/schema.json`: the metadata and the data contract (JSON Schema 2020-12). Edit this one.
- `<card>/<card>.js`: turns the schema's fields into the chart, and checks sums and lengths.
- `<card>/index.html`: the card on its own, with its example data.
- `manifest.json`, `schemas.js`: generated from the schemas. Run `node build.mjs` after editing one.
- `card-background.js`: the optional dynamic backgrounds.
- `index.html`: all 22 cards on one page, each with its use case, and menus for the glass, background, navigation bar, product and roadmap.

The charts are drawn by the `container-library` folder this one sits in.

```html
<link rel="stylesheet" href="container-library/liquid-controls.css">
<link rel="stylesheet" href="container-library/container-library.css">
<script src="container-library/liquid-controls.js"></script>
<script src="container-library/container-library.js"></script>
<script src="container-library/stat-container-cards/schemas.js"></script>
<script src="container-library/stat-container-cards/stat-container-cards.js"></script>
<script src="container-library/stat-container-cards/funnel-card/funnel-card.js"></script>
<script>csod.statCards.mount(el, 'funnel-card', { title: '...', stages: [{ stage_name: 'Onboarding', count: 380 }, ...] });</script>
```
