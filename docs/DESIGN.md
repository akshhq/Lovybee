# Lovy Bee storefront design

Keep the Lovy Bee wordmark, fine contour texture, paper background and two collection palettes. Lifestyle uses warm amber and bronze. Skin care & Beauty pairs blush and lilac with dark berry text. Young Serif supplies display type, Hanken Grotesk supplies reading text and DM Mono labels specifications. All three are self-hosted.

## Shopping experience

- Use the original full-width Bloom, Motorsport and Peaks scenes. Display one of two source sizes per slide at 3:1 on desktop or square through 700 px without cropping the products. Center the real wordmark independently in the open space. Only slide one has high priority. Swipe, arrows, dots, Home and End work without autoplay.
- Campaign art is editorial and can depict older products. It links to All Pieces. Require client confirmation before publication. Never infer active listings or pricing from a scene.
- Order the homepage as campaign, two collections, Fresh Arrivals, Best Sellers, product types, approved reviews, custom enquiry, footer. Omit unavailable sections. Featured Products can replace the ranking. Keep the four editorial picks separate from sales and publication dates.
- Keep populated types only. Idols links to the matching subset of Home Décor. Filters share URL state across All Pieces and both full collections. Preserve vertical touch scrolling.
- Reviews need permission, redaction and readable transcripts. The review viewer supports enlargement. The custom form prepares a local message until a validated endpoint is approved.
- Use the shared collection gallery with a flat reduced-motion view. Full listings keep filters in view and wrap controls on small screens. Use rounded photo cards, a consistent square image area and a separate keyboard-accessible wishlist button.
- Lead with an original product photo. Information artwork belongs after the photos. Use full-size images for details and optimized thumbnails for cards. Keep titles and options reachable on phones.
- The gallery leads on mobile and stays on the left on desktop. Start with photographs, allow swipe, thumbnails and full-screen viewing. An exact approved mapping in `src/lib/turntable.ts` may enable 24–36 rendered WebPs per option. Load the current angle and nearby frames on demand. Preserve the photo selection on exit and fall back on failure. Never deliver source geometry.
- Use supplied SKU values only. Keep related records distinct pending approval. A related finish links to a different product page. A confirmed WooCommerce option changes the selected variation and verified offer.
- Use plain descriptions and confirmed claims only. Leave unknown specifications out. Use the listed price or an enquiry link when disconnected. Ordering requires verified commerce data. Keep real customer information out of design fixtures.

The collection links retain the bronze Lifestyle scene and Invisible Circle pack. Cards use square photos, a two-line name, INR pricing and a full-width action. Show ratings and sale terms only from verified WooCommerce fields. Link to product options or details while buying is disabled.

## Source

- Global tokens, fonts and motion rules live in `src/app/globals.css` and the layout.
- `src/config/categories.ts` defines category names, routes and themes.
- `src/data/products.ts` is generated offline. Runtime WooCommerce data uses `src/lib/live-catalog.ts`.
- Homepage, collection, card, gallery and shopping styles live alongside their components. Check keyboard use, contrast, motion preferences and overflow after styling changes.
