/* text-container-card: 10 written cards, each with a schema that tells an agent when to pick it and what data it needs.
   Load container-library, then schemas.js, ../stat-container-cards/stat-container-cards.js (the shared card code), this file,
   and the <card>/<card>.js files you use.

     csod.textCards.mount(el, 'callout-card', data, { look: 'light' });   // or 'dark', 'clean'. It throws if the data breaks the card's schema
     csod.textCards.check('callout-card', data);        // [] when valid, otherwise a list of plain-English problems
     csod.textCards.schemas                             // name -> schema, including use_when and avoid_when

   All ten share one layout (.cl-tx in container-library.css): type at 40/48, 24/32, 16/24 and 14/24, gaps of 8, 16 and 32,
   and text that starts at the left edge of its column. The card padding is 40 in every glass.
   The engine locks the capitals: every word of the small label, and the sub-headers listed in SUBHEADS. */
(function () {
'use strict';
var C = window.csod || {};
if (!C.cardSet) throw new Error('text-container-card.js needs ../stat-container-cards/stat-container-cards.js first');
C.cardSet('textCards', { dark: { shellPadding: 40 } });
})();
