// Brand lines under Plat’r Muse.
//
// The client may split the brand into lines, each with its own look: today "food" (trays, small
// bites, lunch boxes, surprise packages). A "sweet treats" line (dessert stations, maybe the
// surprise packages) is undecided. To add one later:
//   1. add its id + entry here,
//   2. give its route folder a layout that wraps pages in <LineScope line="…"> (see src/app/order/layout.tsx),
//   3. remap the tokens for [data-line="…"] in globals.css (as .on-olive does),
//   4. move a section by moving its entry in the hub copy (ORDER_HUB.items in content.ts).
// The cart and the WhatsApp checkout (/cart) are shared by every line.

export type LineId = "food";

export type BrandLine = {
  id: LineId;
  /** The line's landing page. */
  home: string;
  /** Placeholder washes for this line's plates and bowls, by section href (until her photos arrive). */
  tones: Record<string, [string, string]>;
};

export const LINES: Record<LineId, BrandLine> = {
  food: {
    id: "food",
    home: "/order",
    // Same washes as the home carousel's courses, so a section keeps its colour across pages.
    tones: {
      "/order/trays": ["#f2e6cf", "#e6d5b7"],
      "/order/small-bites": ["#e6eadb", "#d4dcc4"],
      "/order/surprise-packages": ["#f3e3e2", "#e7cfcd"],
      "/order/corporate": ["#e3ebe5", "#cfddd3"],
    },
  },
};

const FALLBACK_TONE: [string, string] = ["#efe6d8", "#e0d3be"];

export function toneFor(line: LineId, href: string): [string, string] {
  return LINES[line].tones[href] ?? FALLBACK_TONE;
}
