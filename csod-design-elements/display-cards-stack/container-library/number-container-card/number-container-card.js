/* number-container-card: number cards, each with a schema that tells an agent when to pick it and what data it needs.
   Load container-library, then schemas.js, ../stat-container-cards/stat-container-cards.js, this file, and the <card>/<card>.js files you use.

     csod.numberCards.mount(el, 'detail-sheet-card', data, { look: 'light' });   // or 'dark', 'clean'. It throws if the data breaks the card's schema
     csod.numberCards.check('detail-sheet-card', data);        // [] when valid, otherwise a list of plain-English problems
     csod.numberCards.schemas                                  // name -> schema, including use_when and avoid_when

   Number cards share the text cards' layout (.cl-tx in container-library.css) and locked capitals. Their buttons are clear glass. */
(function () {
'use strict';
var C = window.csod || {};
if (!C.cardSet) throw new Error('number-container-card.js needs ../stat-container-cards/stat-container-cards.js first');
C.cardSet('numberCards', { light: { buttonColor: '#0f7a4f', buttonVariant: 'glass' }, dark: { shellPadding: 40, buttonVariant: 'glass' }, clean: { buttonColor: '#0f7a4f', buttonVariant: 'glass' } });
})();
