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

## Previews

**Showing: Stat cards** &nbsp;|&nbsp; [Switch to text cards](../text-container-card/README.md#previews) &nbsp;|&nbsp; [Switch to number cards](../number-container-card/README.md#previews)

Open a card to see it with its example data, or [view all 22 live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/).

<details open>
<summary><b>Clustered column chart card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=clustered-column-chart-card&look=light&bg=approved-light"><img src="clustered-column-chart-card/preview.webp" alt="Clustered column chart card with example data"></a>

Puts two or three related measures side by side in every category, so the gap between them is the message. In a proposal it suits current state against future state, one business against another, or this year against last year, for up to six short categories such as licences, renewals, induction and leaders.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=clustered-column-chart-card&look=light&bg=approved-light) &middot; [Files](clustered-column-chart-card/)

</details>

<details>
<summary><b>Horizontal bar chart card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=horizontal-bar-chart-card&look=light&bg=approved-light"><img src="horizontal-bar-chart-card/preview.webp" alt="Horizontal bar chart card with example data"></a>

Ranks one measure from largest to smallest, with room for a full sentence as the label and the figure in a pill on the right. In a proposal it suits where administration hours go, the biggest sources of risk or cost, or reasons people leave. The card sorts the items itself.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=horizontal-bar-chart-card&look=light&bg=approved-light) &middot; [Files](horizontal-bar-chart-card/)

</details>

<details>
<summary><b>Funnel card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=funnel-card&look=light&bg=approved-light"><img src="funnel-card/preview.webp" alt="Funnel card with example data"></a>

Follows one group through ordered stages and shows the percentage lost between each. In a proposal it suits new starters from onboarding to their first anniversary, enrolment through to certification, or applicants through to hires, where the drop-off is the problem being solved.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=funnel-card&look=light&bg=approved-light) &middot; [Files](funnel-card/)

</details>

<details>
<summary><b>Lollipop card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=lollipop-card&look=light&bg=approved-light"><img src="lollipop-card/preview.webp" alt="Lollipop card with example data"></a>

Compares many items with fine stems and small markers, so a crowded comparison stays readable. An optional benchmark line shows which items sit above or below a target. In a proposal it suits open licence gaps by site, completion by depot, or scores across a long list of teams.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=lollipop-card&look=light&bg=approved-light) &middot; [Files](lollipop-card/)

</details>

<details>
<summary><b>Small multiples card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=small-multiples-card&look=light&bg=approved-light"><img src="small-multiples-card/preview.webp" alt="Small multiples card with example data"></a>

Repeats one small trend chart per site, region or team on the same scale, so differences are real and not an effect of the axis. Hovering one panel reads every panel at that point. In a proposal it suits compliance by site, adoption by business unit, or progress across acquisitions.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=small-multiples-card&look=light&bg=approved-light) &middot; [Files](small-multiples-card/)

</details>

<details>
<summary><b>Waterfall chart card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=waterfall-chart-card&look=light&bg=approved-light"><img src="waterfall-chart-card/preview.webp" alt="Waterfall chart card with example data"></a>

Bridges a starting figure to an end figure one step at a time, colouring each step as a gain or a cost. In a proposal it suits administration hours today against hours on the platform, a business case built from its parts, or a budget moving to its new total. The steps must add up, so the reader can check the case.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=waterfall-chart-card&look=light&bg=approved-light) &middot; [Files](waterfall-chart-card/)

</details>

<details>
<summary><b>Column chart card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=column-chart-card&look=light&bg=approved-light"><img src="column-chart-card/preview.webp" alt="Column chart card with example data"></a>

Shows one measure across a few periods or short categories, with the figure on top of every column. In a proposal it suits new hires to onboard by quarter, people trained by month, or spend by year. It is the plainest card in the set and the right default for one short series.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=column-chart-card&look=light&bg=approved-light) &middot; [Files](column-chart-card/)

</details>

<details>
<summary><b>Line chart card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=line-chart-card&look=light&bg=approved-light"><img src="line-chart-card/preview.webp" alt="Line chart card with example data"></a>

Follows one to four measures over time, with an optional reference line to show the moment a target or cost is passed. In a proposal it suits cumulative savings crossing the year-one cost, completion rising after launch, or several businesses converging on one standard.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=line-chart-card&look=light&bg=approved-light) &middot; [Files](line-chart-card/)

</details>

<details>
<summary><b>Funding bar card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=funding-bar-card&look=light&bg=approved-light"><img src="funding-bar-card/preview.webp" alt="Funding bar card with example data"></a>

Splits one fixed total into named parts on a single bar, with an optional marker for a cost or threshold inside it. In a proposal it suits how savings fund the investment, how a budget is divided by phase, or how hours are shared between teams.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=funding-bar-card&look=light&bg=approved-light) &middot; [Files](funding-bar-card/)

</details>

<details>
<summary><b>Switchable chart card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=switchable-chart-card&look=light&bg=approved-light"><img src="switchable-chart-card/preview.webp" alt="Switchable chart card with example data"></a>

Holds two or three views of the same data in one card, with a glass control to move between them. Each tab can be a column, bar or line chart. In a proposal it suits showing savings by quarter, by source and as a build-up, without spending three cards on one story.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=switchable-chart-card&look=light&bg=approved-light) &middot; [Files](switchable-chart-card/)

</details>

<details>
<summary><b>Pie chart card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=pie-chart-card&look=light&bg=approved-light"><img src="pie-chart-card/preview.webp" alt="Pie chart card with example data"></a>

Divides one total into two to five slices, each labelled with its share. It suits any single whole whose parts differ clearly in size, when the proportions matter more than the exact values.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=pie-chart-card&look=light&bg=approved-light) &middot; [Files](pie-chart-card/)

</details>

<details>
<summary><b>Donut chart card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=donut-chart-card&look=light&bg=approved-light"><img src="donut-chart-card/preview.webp" alt="Donut chart card with example data"></a>

Divides one total into two to five parts around an open centre that carries the single figure to remember. It suits a breakdown with one headline, such as the share that has reached a state.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=donut-chart-card&look=light&bg=approved-light) &middot; [Files](donut-chart-card/)

</details>

<details>
<summary><b>Multi-line chart card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=multi-line-chart-card&look=light&bg=approved-light"><img src="multi-line-chart-card/preview.webp" alt="Multi-line chart card with example data"></a>

Follows two to four related series over the same periods, each line named at its end. It suits comparing pace and direction: which series leads, which is catching up and where they cross.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=multi-line-chart-card&look=light&bg=approved-light) &middot; [Files](multi-line-chart-card/)

</details>

<details>
<summary><b>Stacked column card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=stacked-column-card&look=light&bg=approved-light"><img src="stacked-column-card/preview.webp" alt="Stacked column card with example data"></a>

Stacks two to four parts into one column per category, with the total on top. It suits showing how a total moves and what it is made of at the same time.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=stacked-column-card&look=light&bg=approved-light) &middot; [Files](stacked-column-card/)

</details>

<details>
<summary><b>Waffle chart card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=waffle-chart-card&look=light&bg=approved-light"><img src="waffle-chart-card/preview.webp" alt="Waffle chart card with example data"></a>

Turns a percentage into a hundred tiles that can be counted, coloured by group. It suits one ratio or a split into two or three parts that should feel concrete.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=waffle-chart-card&look=light&bg=approved-light) &middot; [Files](waffle-chart-card/)

</details>

<details>
<summary><b>Slope and dumbbell card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=slope-and-dumbbell-card&look=light&bg=approved-light"><img src="slope-and-dumbbell-card/preview.webp" alt="Slope and dumbbell card with example data"></a>

Shows each item at two states and joins them, with a switch between a slope view and a dumbbell view. It suits showing which items moved most, and in which direction.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=slope-and-dumbbell-card&look=light&bg=approved-light) &middot; [Files](slope-and-dumbbell-card/)

</details>

<details>
<summary><b>Bullet graph card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=bullet-graph-card&look=light&bg=approved-light"><img src="bullet-graph-card/preview.webp" alt="Bullet graph card with example data"></a>

Puts one actual figure on a banded track with a marker at its target. It suits a scorecard: more_measures adds further lines below the first, each read the same way.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=bullet-graph-card&look=light&bg=approved-light) &middot; [Files](bullet-graph-card/)

</details>

<details>
<summary><b>Inline sparklines card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=inline-sparklines-card&look=light&bg=approved-light"><img src="inline-sparklines-card/preview.webp" alt="Inline sparklines card with example data"></a>

Sets a small axis-free curve beside its latest figure, as a metric pill or a table row. It suits a quick read of momentum across several measures without asking anyone to read a chart.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=inline-sparklines-card&look=light&bg=approved-light) &middot; [Files](inline-sparklines-card/)

</details>

<details>
<summary><b>Butterfly bar card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=butterfly-bar-card&look=light&bg=approved-light"><img src="butterfly-bar-card/preview.webp" alt="Butterfly bar card with example data"></a>

Mirrors two cohorts left and right of one axis, category by category. It suits seeing where two groups differ. target_view adds a second tab that shows how far each result sits from its target.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=butterfly-bar-card&look=light&bg=approved-light) &middot; [Files](butterfly-bar-card/)

</details>

<details>
<summary><b>Sankey card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=sankey-card&look=light&bg=approved-light"><img src="sankey-card/preview.webp" alt="Sankey card with example data"></a>

Draws quantities as ribbons from sources, through any middle stages, to destinations. It suits showing where a total ends up. Pointing at a ribbon or a block follows its path.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=sankey-card&look=light&bg=approved-light) &middot; [Files](sankey-card/)

</details>

<details>
<summary><b>Text and chart card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=text-and-chart-card&look=light&bg=approved-light"><img src="text-and-chart-card/preview.webp" alt="Text and chart card with example data"></a>

Sets a short argument beside the chart that proves it, in one container. It suits a claim that needs both: the reasoning on the left and any approved chart on the right.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=text-and-chart-card&look=light&bg=approved-light) &middot; [Files](text-and-chart-card/)

</details>

<details>
<summary><b>Split card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=split-card&look=light&bg=approved-light"><img src="split-card/preview.webp" alt="Split card with example data"></a>

Divides one container into two equal panels, each holding text or any approved chart. It suits two views that are only complete together, such as a result beside its cause or one state beside another.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/stat-container-cards/?card=split-card&look=light&bg=approved-light) &middot; [Files](split-card/)

</details>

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
- `<card>/preview.webp`: the picture in this README, light glass on the approved pastel background.
- `manifest.json`, `schemas.js`: generated from the schemas. Run `node build.mjs` after editing one.
- `card-background.js`: the optional dynamic backgrounds.
- `index.html`: all 22 cards on one page, each with its use case, a switch to the other sets, and menus for the glass, background, navigation bar, product and roadmap.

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
