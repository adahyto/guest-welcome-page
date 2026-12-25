# guest-welcome-page

This repository is public: no server addresses, client data, Wi-Fi passwords or people's names, also in examples.

- Places: `properties/<slug>/` (the demo only), real ones in `PLACES_DIR`. The check is in `src/lib/place.ts`.
- The Wi-Fi password stays on the card (`src/routes/[slug]/karta`): never in a place's file, a request or the address.
- Texts in `src/lib/i18n/*.json`, the same keys in all three; non-breaking spaces after single letters in Polish.
- Before a commit: `npm run lint && npm run check && npm test`, then `npm run test:e2e`.
- The addresses `/<slug>` are printed on cards: never rename them.
