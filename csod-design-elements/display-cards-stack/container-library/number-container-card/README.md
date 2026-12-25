# number-container-card

Number cards for customer proposals. Each card has a schema that says when to use it, when to avoid it, and what data it needs. A card is added here only once it has been approved.

**Preview:** https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/number-container-card/

| Card | Use when | Avoid when |
|---|---|---|
| `detail-sheet-card/` | Keeping a short summary visible while the full breakdown opens over it on request. | The detail is brief enough to show inline. |

## Previews

**Showing: Number cards** &nbsp;|&nbsp; [Switch to text cards](../text-container-card/README.md#previews) &nbsp;|&nbsp; [Switch to stat cards](../stat-container-cards/README.md#previews)

<details open>
<summary><b>Detail sheet card</b></summary>
<br>

<a href="https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/number-container-card/?card=detail-sheet-card&look=light&bg=approved-light"><img src="detail-sheet-card/preview.webp" alt="Detail sheet card with example data"></a>

Lists two to four figures, each with a short summary and a button. The button raises a sheet over the card with the step-by-step working behind that figure.

[Open live](https://ethan-fernando-parent.github.io/csod-mid-market-ae/csod-design-elements/display-cards-stack/container-library/number-container-card/?card=detail-sheet-card&look=light&bg=approved-light) &middot; [Files](detail-sheet-card/)

</details>

## Layout, capitals and glass

Number cards use the same type sizes, spacing, capitals and glass as the text cards; the rules are in [that folder's README](../text-container-card/README.md#layout). The figure starts at the middle of the card, on the same line as the second column of a text card.

The sheet opens over the card, which keeps its size. The card behind it blurs by 8px to hold the focus on the sheet; change it with `design: { sheetBackdropBlur: 8 }`. Escape or Close puts it away and returns to the button that opened it.

## Files

- `<card>/schema.json`: the metadata and the data contract (JSON Schema 2020-12). Edit this one.
- `<card>/<card>.js`: passes the schema's fields to the container, and checks rules a schema cannot state.
- `<card>/index.html`: the card on its own, with its example data.
- `<card>/preview.webp`: the picture in this README, light glass on the approved pastel background.
- `manifest.json`, `schemas.js`: generated from the schemas. Run `node build.mjs` after editing one.
- `index.html`: the gallery, with the use case, a switch to the other sets, and menus for the glass, background, navigation bar, product and roadmap.

```html
<link rel="stylesheet" href="container-library/liquid-controls.css">
<link rel="stylesheet" href="container-library/container-library.css">
<script src="container-library/liquid-controls.js"></script>
<script src="container-library/container-library.js"></script>
<script src="container-library/number-container-card/schemas.js"></script>
<script src="container-library/stat-container-cards/stat-container-cards.js"></script>
<script src="container-library/number-container-card/number-container-card.js"></script>
<script src="container-library/number-container-card/detail-sheet-card/detail-sheet-card.js"></script>
<script>csod.numberCards.mount(el, 'detail-sheet-card', csod.numberCards.schemas['detail-sheet-card'].examples[0]);</script>
```
