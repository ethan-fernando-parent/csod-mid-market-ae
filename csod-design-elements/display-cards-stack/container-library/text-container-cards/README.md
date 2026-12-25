# text-container-cards

4 written cards for customer proposals. Each card has a schema that says when to use it, when to avoid it, and what data it needs.

**Preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/text-container-cards/

| Card | Use when | Avoid when |
|---|---|---|
| `callout-card/` | Giving one conclusion of 1-2 sentences the whole container, with at most one or two phrases emphasised. | More than one message competes for attention, or the statement needs a visual to be believed. |
| `question-prompt-card/` | Closing a section with one open question and a single link to the next action. | The answer should be captured or answered in place (use decision-prompt-card instead). |
| `answer-finder-card/` | Letting readers search a list of 5 or more question-and-answer or requirement-and-response pairs. | The list is short enough to read in full. |
| `decision-prompt-card/` | Asking one closed question with 2-3 possible answers, each with its own response. | The question is open-ended, or the response does not depend on the answer. |

## Choosing a card (for agents)

1. Read `manifest.json`. It lists every card with `description`, `use_when`, `avoid_when`, `data_constraints` and `required_fields`.
2. Rule out any card whose `avoid_when` matches, or whose `data_constraints` the content cannot meet.
3. Open the chosen card's `schema.json` and fill in its fields. `examples` holds a complete one.
4. Run `csod.textCards.check(name, data)`. It returns an empty list when the data fits, otherwise the problems in plain English.

Some choices sit close together:

- A statement: `callout-card`. A question: `question-prompt-card` or `decision-prompt-card`.
- An open question that leads somewhere else: `question-prompt-card`. A closed one answered inside the card: `decision-prompt-card`.
- If a chart would prove the point better than a sentence, choose from `../stat-container-cards/` instead.

## Layout

Every card uses the same type sizes, spacing and alignment, so they sit together evenly:

- Type (size/line height): large 40/48, title 24/32, text 16/24, label 14/24
- Gaps: 8 inside a group, 16 around a divider, 32 between blocks, 40 of padding on every side
- Text starts at the left edge of its column, and two-column rows split the card in half

## Glass and background

`csod.textCards.mount(el, name, data, { look })` takes `light` (the default), `dark` or `clean`. Light and dark are see-through, so give them a photo or gradient to sit on; use `clean` on a plain page. `../stat-container-cards/card-background.js` puts a dynamic background behind the cards; its names and rules are in [that folder's README](../stat-container-cards/README.md#background).

## Files

- `<card>/schema.json`: the metadata and the data contract (JSON Schema 2020-12). Edit this one.
- `<card>/<card>.js`: passes the schema's fields to the container, and checks rules a schema cannot state.
- `<card>/index.html`: the card on its own, with its example data.
- `manifest.json`, `schemas.js`: generated from the schemas. Run `node build.mjs` after editing one.
- `index.html`: all 4 cards on one page, each with its use case, and menus for the glass, background, navigation bar, product and roadmap.

```html
<link rel="stylesheet" href="container-library/liquid-controls.css">
<link rel="stylesheet" href="container-library/container-library.css">
<script src="container-library/liquid-controls.js"></script>
<script src="container-library/container-library.js"></script>
<script src="container-library/text-container-cards/schemas.js"></script>
<script src="container-library/stat-container-cards/stat-container-cards.js"></script>
<script src="container-library/text-container-cards/text-container-cards.js"></script>
<script src="container-library/text-container-cards/callout-card/callout-card.js"></script>
<script>csod.textCards.mount(el, 'callout-card', { kicker: 'Break-even', body: 'One conclusion, with **the key phrase** marked.' });</script>
```
