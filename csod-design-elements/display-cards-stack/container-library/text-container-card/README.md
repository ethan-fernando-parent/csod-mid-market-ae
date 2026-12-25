# text-container-card

10 written cards for customer proposals. Each card has a schema that says when to use it, when to avoid it, and what data it needs.

**Preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/text-container-card/

| Card | Use when | Avoid when |
|---|---|---|
| `hero-statement-card/` | Opening a document or section with one subject, a short description and 2-4 figures that size it. | The section needs an argument or comparison, or no sizing figures exist. |
| `split-thesis-card/` | Setting one question beside the short paragraph that answers it, under a section title. | The argument needs more than one paragraph, or no question frames it. |
| `text-columns-card/` | Presenting 2-4 parallel points of similar length and equal weight, each with a short heading. | Points happen in order, differ widely in length, or number more than 4. |
| `callout-card/` | Giving one conclusion of 1-2 sentences the whole container, with at most one or two phrases emphasised. | More than one message competes for attention, or the statement needs a visual to be believed. |
| `question-prompt-card/` | Closing a section with one open question and a single link to the next action. | The answer should be captured or answered in place (use decision-prompt-card instead). |
| `accordion-card/` | Holding 3-8 headed passages where readers need only some of the detail at a time. | Everything must be visible at once, printed, or compared across items. |
| `tabs-card/` | Showing 2-5 alternate versions of the same message, one per audience or perspective. | Readers need to compare the versions side by side. |
| `tab-bar-card/` | Moving through 3-5 short chapters inside one container with a persistent bar along the bottom. | Chapters are long, or readers need to see them side by side. |
| `decision-prompt-card/` | Asking one closed question with 2-3 possible answers, each with its own response. | The question is open-ended, or the response does not depend on the answer. |
| `answer-finder-card/` | Letting readers search a list of 5 or more question-and-answer or requirement-and-response pairs. | The list is short enough to read in full. |

## Choosing a card (for agents)

1. Read `manifest.json`. It lists every card with `description`, `use_when`, `avoid_when`, `data_constraints` and `required_fields`.
2. Rule out any card whose `avoid_when` matches, or whose `data_constraints` the content cannot meet.
3. Open the chosen card's `schema.json` and fill in its fields. `examples` holds a complete one.
4. Run `csod.textCards.check(name, data)`. It returns an empty list when the data fits, otherwise the problems in plain English.

Some choices sit close together:

- A statement: `callout-card`. A question: `question-prompt-card` or `decision-prompt-card`.
- An open question that leads somewhere else: `question-prompt-card`. A closed one answered inside the card: `decision-prompt-card`.
- Opening a section: `hero-statement-card` with figures that size the subject, `split-thesis-card` with a question and its answer.
- Several points: `text-columns-card` when all should be visible, `accordion-card` when readers open only what they need.
- Several views in one card: `tabs-card` for the same message to different readers, `tab-bar-card` for different chapters.
- If a chart would prove the point better than a sentence, choose from `../stat-container-cards/` instead.

## Layout

Every card uses the same type sizes, spacing and alignment, so they sit together evenly:

- Type (size/line height): large 40/48, title 24/32, text 16/24, label 14/24
- Gaps: 8 inside a group, 16 around a divider, 32 between blocks, 40 of padding on every side
- Text starts at the left edge of its column, and two-column rows split the card in half
- One straight line divides text that sits side by side. On a narrow card it turns horizontal

## Capitals

The engine applies these, however the text is typed:

- The small label (`kicker`) starts every word with a capital: Key Figures, What Changes, Next Steps.
- Four sub-headers (`title`) do the same: Problem Identification, Operational Reality, Execution Steps, Four Operational Breakdowns.
- Every other title stays as typed. Write it in sentence case.

## Glass and background

`csod.textCards.mount(el, name, data, { look })` takes `light` (the default), `dark` or `clean`. Light and dark are see-through, so give them a photo or gradient to sit on; use `clean` on a plain page. `../stat-container-cards/card-background.js` puts a dynamic background behind the cards; its names and rules are in [that folder's README](../stat-container-cards/README.md#background).

## Files

- `<card>/schema.json`: the metadata and the data contract (JSON Schema 2020-12). Edit this one.
- `<card>/<card>.js`: passes the schema's fields to the container, and checks rules a schema cannot state.
- `<card>/index.html`: the card on its own, with its example data.
- `manifest.json`, `schemas.js`: generated from the schemas. Run `node build.mjs` after editing one.
- `index.html`: all 10 cards on one page, each with its use case, and menus for the glass, background, navigation bar, product and roadmap.

```html
<link rel="stylesheet" href="container-library/liquid-controls.css">
<link rel="stylesheet" href="container-library/container-library.css">
<script src="container-library/liquid-controls.js"></script>
<script src="container-library/container-library.js"></script>
<script src="container-library/text-container-card/schemas.js"></script>
<script src="container-library/stat-container-cards/stat-container-cards.js"></script>
<script src="container-library/text-container-card/text-container-card.js"></script>
<script src="container-library/text-container-card/callout-card/callout-card.js"></script>
<script>csod.textCards.mount(el, 'callout-card', { kicker: 'Break-even', body: 'One conclusion, with **the key phrase** marked.' });</script>
```
