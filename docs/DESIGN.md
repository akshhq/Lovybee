# Lovy Bee design system — "Layers"

The range has two halves: 3D-printed objects and beauty things you carry. The UI
borrows from how printed objects look and keeps the two halves visibly separate.

## Ideas
- **Layer lines.** Faint horizontal lines run through the page background. Key
  words (`.layered`) are filled with printed-looking stripes. Images "print in"
  bottom-to-top in hard steps (`.print-on-load`, `.print-on-scroll`).
- **Chamfered corners** (`.chamfer`) on photos, like a cut printed part. No rounded cards, no pills.
- **Two inks.** `glow` (lamp amber on near-black, `.lamp-room`) for 3D Creations;
  `blush` (logo pink, `.blush-room`) for Beauty & Lifestyle. Paper + ink everywhere else.
- **Type.** Young Serif for display (the hand-made side), DM Mono for labels, numbers and
  specs (the machine side), Hanken Grotesk for reading text. All self-hosted via `@fontsource`.
- **Catalogue numbers.** Every piece has a number (`getProductNumber`) used on plates, the
  home index and the spec sheet.

## Rules for new content
- No invented claims. Badges are facts ("3 Colours", "36 Patches", "New"), never "Bestseller".
- Copy says what the thing is and what it is made of, in plain words.
- Marketplace links stay empty in `data/products.ts` until the listing is live; the UI says so.
- Motion respects `prefers-reduced-motion`; scroll reveals are CSS-only and fall back to visible.

## Where things live
- Tokens and helpers: `src/app/globals.css` (`@theme`, then `base` and `components` layers)
- Shelves, subcategories and their copy: `src/config/categories.ts`
- Products: `src/data/products.ts`
