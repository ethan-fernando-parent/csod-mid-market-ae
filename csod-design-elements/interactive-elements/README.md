# interactive-elements

Elements a customer can operate inside a proposal, in the same liquid glass as [`display-cards-stack`](../display-cards-stack/): same container, looks (`light`, `dark`, `clean`), type grid and controls.

| Element | The customer controls | It answers |
|---|---|---|
| [`roi-calculator/`](roi-calculator/) | Eight assumptions, three presets, a 1 to 3 year horizon, and whether admin time counts | Return on Investment, Net Return and Paid Back, with a graph and the working in a table |
| [`cost-of-inaction/`](cost-of-inaction/) | The months without a decision, which savings count, and five graphs | Savings given up by deciding later, and what is missed by then |
| [`mutual-success-plan/`](mutual-success-plan/) | Four phases, from a navigation bar or the calendar itself | What each phase delivers, when it ends, and who does what on both sides |
| [`scope-builder/`](scope-builder/) | Three stages (Protect, Stabilise, Transform) and the execution steps in each | What is in scope, and which challenges it solves |

**Previews** (add `?full` to hide the design panel):
- https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/roi-calculator/
- https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/cost-of-inaction/
- https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/mutual-success-plan/
- https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/scope-builder/

## roi-calculator

- **Navigation bars:** both use [`navigation-bar-ui`](../dynamic-ui-displays/navigation-bar-ui/). The lens follows the pointer with no dragging, and Stretch, Custom and 3 Years show the csod intelligence background. `data.hidden` leaves options out, `data.intelligence` lists the ones with the effect, and `data.selectOn: 'hover'` selects without a click.
- **Graph:** `data.chart` is `area` (the default), `waterfall` or `flow`.
- **Capitals:** headers and labels are set in title case ("Return on Investment") whatever is passed in.

## cost-of-inaction

- **Graphs:** `data.views` lists the ones in the navigation bar: `area`, `bullet` (Against Cost), `columns`, `waterfall` and `flow`. `donut`, `waffle`, `butterfly`, `dumbbell` and `bar` are also built in. `data.view` opens first.
- **Month bar:** `data.months` sets its length (12) and `data.value` the starting month. Hovering leaves a light tint that builds with each pass and fades: `pipeHover`, `pipeBuild`, `pipeFade` and `pipeHoverColor`.
- **Size:** `design.display: 'full'` fills the window and scales the whole design in proportion. The default, `'card'`, takes the width of its container.
- **Events:** items in `data.events` later than the last month are left out.

## mutual-success-plan

- **Dates:** worked back from a compelling event. `data.event` less `data.lead` weeks is the signature date, and the phases fill the weeks before it. A date on a weekend or in `data.holidays` moves to the working day before.
- **Phases:** each item in `data.phases` has its weeks (`from`, `to`), `name`, `stage`, `deliverable`, and `customer` and `supplier` lists of `[role, expectation]`. An optional `color` replaces the default accent.
- **Calendar:** one square for each working day, coloured by phase. The close date is the solid square, labelled by `data.signDay`.
- **Selecting:** `data.selectOn` is `'hover'` (the default, and a click works too) or `'click'`. `data.selected` opens first.
- **Sample content:** the audit date, the 14 weeks to go live, the stage names and the expectations are assumptions to confirm with the customer.

## scope-builder

- **Stages:** each item in `data.stages` has a `name`, `headline`, `overview`, a figure (`value`, `valueLabel`), its `steps` as `[name, summary]`, and `solves`, a list of `{ today, after, steps }`. An optional `color` replaces the default accent.
- **Challenges:** one is crossed out once every step in its `steps` list (counted from 1) is in scope. Until then it shows how many are missing.
- **Opening state:** nothing is selected. `data.selected` opens a stage first (from 1), `data.scope` starts with steps in scope (one list for each stage), and `data.intro` is the callout shown until a stage is chosen.
- **Soft blur:** the stages away from the pointer blur. `focusBlur`, `focusFade` and `focusTime` set how much and how fast; `focusBlur: 0` with `focusFade: 0` turns it off.
- **Selecting:** `data.selectOn` is `'hover'` (the default, and a click works too) or `'click'`.
- **Sample content:** the step summaries, and which steps solve which challenge, are assumptions to confirm with the customer.

## Use one

Copy the tags from the element's `index.html`, then:

```js
const e = csod.interactive.mount(el, 'roi-calculator', { look: 'light', data: { title: '...' }, design: { heroSize: 80 } });
e.state();                                                     // the customer's choices as JSON
el.addEventListener('csod:interactive', ev => ev.detail);      // { name, state } after every change
```

`data` is merged over the sample at the top level, so an object such as `constants` must be passed whole. The full sample is in `<element>.js`. Keep the `constants` of `cost-of-inaction` in step with the ROI assumptions. Savings are formulas in `data.drivers`, for example `staff*rate/100*cut/100*cost/12`, so a new customer needs new data, not new code.

## How the figures work

ROI is (savings − investment) ÷ investment over the horizon. Setup is paid once and the subscription at the start of each year. The payback month is when savings pass the cost and stay past it. Robotics savings stop after the 18-month program.

Cost of inaction counts only the savings a decision would have brought, not the whole cost of turnover.

`backend-infa-code/` holds the shared code. It registers these elements with `container-library`, which must ship beside this folder.
