import type { Product, SubcategorySlug } from "../types/catalog";

type Guide = { title: string; intro: string; question: string; answer: string };
export const guides: Partial<Record<SubcategorySlug, Guide>> = {
  "acne-patches": {
    title: "Acne Patches & Pimple Patch Designs",
    intro: "Compare LovyBee pimple patches by design. Look closely at the sheet as well as the front of the pack when choosing a shape.",
    question: "Does a heart on the pack mean the patches are heart-shaped?",
    answer: "A heart can be a window in the packaging. Check the sheet photo and the design listed for each pack. Follow the label for ingredients, application, wear time and storage.",
  },
  "korean-nails": {
    title: "Korean Nails by Colour & Design",
    intro: "Choose decorative Korean-style nails by the colours you wear most, then compare the artwork across the full set.",
    question: "How can I check the fit before choosing a set?",
    answer: "Compare the width of each natural nail at its widest point with the seller’s size chart. Ask for individual widths, the piece count and the type of adhesive included. Pack dimensions alone cannot tell you the fit.",
  },
  "lamps-lighting": {
    title: "3D-Printed Table Lamps",
    intro: "Compare sculptural lamps for a bedside table, reading corner or desk. Look at the shade finish in daylight as well as the illuminated design.",
    question: "What should I measure for a bedside lamp?",
    answer: "Measure the clear surface beside your bed and the height to any shelf above. Leave room to reach the switch. Check the base size, power connection and included light source before choosing a finish.",
  },
  "gaming-accessories": {
    title: "PlayStation Controller Stands",
    intro: "Compare controller stands by console, desk space and the number of controllers you want to keep within reach.",
    question: "Will a stand fit beneath my monitor?",
    answer: "Measure from the desktop to the lower edge of the screen. Allow for the controller above the stand and enough space to lift it out. Confirm the exact controller model, especially if you use a grip or case.",
  },
  idols: {
    title: "Dashboard Idols & Figurines",
    intro: "Compare dashboard idols by subject and listed weight. Check the base and overall height against the space you have in mind.",
    question: "Can I tell the size of an idol from its weight?",
    answer: "Weight alone cannot tell you the width of the base or the height. Ask for both measurements and a side view to judge how far the figure extends beyond its base.",
  },
  "home-decor": {
    title: "Motorsport Desk & Wall Décor",
    intro: "Choose a motorsport accent for a desk, shelf or wall. Compare how the outline and colours will look against your space.",
    question: "Should I choose a wall piece or a desk display?",
    answer: "A wall piece leaves your desk free. Check the outline against your wall colour from across the room. For a desk display, measure the clear depth between your monitor and keyboard, including room for the base.",
  },
};

// Apply editorial comparisons only to their original reviewed records.
const notes: Record<string, string> = {
  "acne-patches-heart-star": "Choose this pack for pink hearts and stars on the patches themselves. Check the sheet photo for the two outlines.",
  "acne-patches-heart-design": "The heart describes the window on this pink pack. If patch shape matters, ask for a close-up of the sheet before choosing.",
  "korean-nails-abstract-pastel-lbkn03": "Choose the mixed pastels for a softer abstract palette. Compare the blue set if you prefer a stronger colour accent.",
  "korean-nails-abstract-blue-lbkn06": "Blue is the starting point for this multicoloured abstract set. Check the different patterns across the nails in the set photo.",
  "korean-nails-butterfly": "The butterfly artwork gives the pastel colours a focal point. Compare the abstract pastel set if you prefer a pattern without a motif.",
  "korean-nails-chocolate": "Choose the chocolate tones to pair with warm neutrals. Compare the set photo with the cooler blues in the abstract range.",
  "korean-nails-kitty": "This is the pink set with kitty artwork. For another illustrated design in softer mixed colours, compare Butterfly.",
  "ps5-dual-controller-stand": "The two tiers hold two PS5 controllers vertically. Start with the 200 mm stand height and allow extra clearance to remove the upper controller.",
  "playstation-controller-holder-stand": "At 60 mm high, this geometric design sits lower than the 80 mm skull stand. Check clearance with your controller in place.",
  "skull-playstation-controller-stand": "The skull sits in front of the controller in the product photo. Allow for the controller behind the 80 mm deep stand when measuring your desk.",
  "f1-logo-desk-stand": "The black base sits on a flat surface. A pale shelf gives the base contrast, while a darker shelf draws attention to the red outline.",
  "m3-motorsport-wall-clock": "The wall shows through the cutouts. A light background makes the black car silhouette easier to see. Check the mounting method and power requirements before choosing a spot.",
  "hanuman-ji-3d-idol-25-g": "This is the lighter of the two seated Hanuman Ji designs. Compare the side views and ask for the base dimensions if space is limited.",
  "hanuman-ji-3d-idol-50-g": "This seated Hanuman Ji weighs twice as much as the 25 g design. Compare the actual height and base width before choosing between them.",
  "neem-karori-baba-idol": "Look for the seated figure in the gold-coloured finish. Check the side profile as well as the front view when planning the display.",
  "khatu-shyam-ji-idol": "Use the front view to compare the gold-coloured detailing. Ask for the widest measurement as well as the width of the base.",
  "spiral-vase-3d-lamp-blue": "Choose the blue shade for a colour accent even when the lamp is off. Check the light source separately if you want a particular light colour.",
  "spiral-vase-3d-lamp-white": "The white finish keeps the spiral texture in focus against a coloured wall. Compare the transparent finish if you prefer to see through the shade.",
  "spiral-vase-3d-lamp-transparent": "Choose this shade for the see-through finish. Ask for a lit photo with the intended light source to judge how visible it will be through the ribs.",
};
export function buyingNote(product: Product) {
  return product.wooId ? undefined : notes[product.slug];
}
