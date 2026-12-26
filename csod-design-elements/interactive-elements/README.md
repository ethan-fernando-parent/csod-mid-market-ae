# interactive-elements

Elements a customer can operate inside a proposal, in the same liquid glass as [`display-cards-stack`](../display-cards-stack/): same container, looks (`light`, `dark`, `clean`), type grid and controls.

| Element | The customer controls | It answers |
|---|---|---|
| [`roi-calculator/`](roi-calculator/) | Eight assumptions, three presets, a 1 to 3 year horizon, and whether admin time counts | Return on Investment, Net Return and Paid Back, with a graph and the working in a table |

**Preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/interactive-elements/roi-calculator/ (add `?full` to hide the design panel)

## roi-calculator

- **Navigation bars:** both use [`navigation-bar-ui`](../dynamic-ui-displays/navigation-bar-ui/). The lens follows the pointer with no dragging, and Stretch, Custom and 3 Years show the csod intelligence background. `data.hidden` leaves options out, `data.intelligence` lists the ones with the effect, and `data.selectOn: 'hover'` selects without a click.
- **Graph:** `data.chart` is `area` (the default), `waterfall` or `flow`.
- **Capitals:** headers and labels are set in title case ("Return on Investment") whatever is passed in.

Copy the tags from [`roi-calculator/index.html`](roi-calculator/index.html), then:

```js
const e = csod.interactive.mount(el, 'roi-calculator', { look: 'light', data: { title: '...' }, design: { heroSize: 80 } });
e.state();                                                     // the customer's choices as JSON
el.addEventListener('csod:interactive', ev => ev.detail);      // { name, state } after every change
```

`data` is merged over the sample at the top level, so an object such as `constants` must be passed whole. The full sample is in `roi-calculator.js`. Savings are formulas in `data.drivers`, for example `staff*rate/100*cut/100*cost/12`, so a new customer needs new data, not new code.

## How the figures work

ROI is (savings − investment) ÷ investment over the horizon. Setup is paid once and the subscription at the start of each year. The payback month is when savings pass the cost and stay past it. Robotics savings stop after the 18-month program.

`backend-infa-code/` holds the shared code. It registers these elements with `container-library`, which must ship beside this folder.
