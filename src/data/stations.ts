// Station bars and guest tiers. Edit prices here. Source: legacy/platr-muse.html

export type Tier = {
  id: string;
  label: string;
  /** Highest guest count priced at this tier (inclusive). */
  upTo: number;
};

export const TIERS: Tier[] = [
  { id: "t50", label: "1–50 guests", upTo: 50 },
  { id: "t75", label: "51–75 guests", upTo: 75 },
  { id: "t100", label: "76–100 guests", upTo: 100 },
];

/**
 * Guest numbers for the station builder. The client can change these.
 * - min: the lowest number a visitor can enter (smaller entries are raised to this).
 * - max: the largest event priced online. Above it, no price is shown and the visitor is
 *   asked to request a custom quote. Keep it at or below the last tier's `upTo`.
 * - start: the number the builder opens with.
 */
export const GUEST_LIMITS = { min: 1, max: 100, start: 50 };

/** Price tier for an exact guest count, or null when it's above GUEST_LIMITS.max (custom quote). */
export function tierForGuests(guests: number): number | null {
  if (guests > GUEST_LIMITS.max) return null;
  const i = TIERS.findIndex((t) => guests <= t.upTo);
  return i < 0 ? null : i;
}

export type StationBar = {
  slug: string;
  name: string;
  description: string;
  /** Colour wash for the panel: [light, dark]. */
  colors: [string, string];
  menu: string[];
  /** One price per tier, in naira, same order as TIERS. */
  prices: [number, number, number];
  /** Optional photo in /public/images, e.g. "/images/scoop-troop.jpg". */
  image?: string;
};

export const BARS: StationBar[] = [
  {
    slug: "brain-freeze-bar",
    name: "Brain Freeze Bar",
    description:
      "Slush in bold colours. Alcohol-free for kids, with adult versions for grown-up events.",
    colors: ["#e3ecee", "#cfdee2"],
    menu: ["Blue Lagoon", "Strawberry Kiss", "Pineapple Punch", "Adult versions on request"],
    prices: [160000, 210000, 270000],
  },
  {
    slug: "scoop-troop",
    name: "Scoop Troop",
    description: "Ice cream with house flavours like zobo sorbet and chin chin crunch.",
    colors: ["#f3e2e0", "#e8cecb"],
    menu: [
      "Classics: Vanilla Bean, Double Chocolate",
      "House flavours: Zobo Sorbet, Chin Chin Crunch, Coconut & Pineapple",
      "Toppings: sprinkles, chocolate chips, crushed Oreo, Biscoff crumbs, marshmallows, fresh fruit",
      "Drizzles: chocolate fudge, salted caramel, strawberry, Biscoff sauce",
      "Served in a cup or cone",
    ],
    prices: [200000, 260000, 330000],
  },
  {
    slug: "tiny-stacks",
    name: "Tiny Stacks",
    description: "Mini pancakes made fresh and piled high with your favourite toppings.",
    colors: ["#f4e6cb", "#ead6b1"],
    menu: [
      "Fluffy mini pancakes, made fresh",
      "Toppings: strawberries, banana, chocolate chips, sprinkles, Biscoff crumbs",
      "Drizzles: chocolate, caramel, strawberry, maple",
      "Whipped cream and powdered sugar",
    ],
    prices: [180000, 230000, 290000],
  },
  {
    slug: "waffle-wonderland",
    name: "Waffle Wonderland",
    description: "Waffle sticks, crisp and loaded, made for walking around with.",
    colors: ["#f2e8c9", "#e6d8ae"],
    menu: [
      "Waffle sticks, made fresh",
      "Toppings: Oreo, berries, Biscoff, marshmallows, sprinkles",
      "Drizzles: chocolate, caramel, white chocolate",
      "Whipped cream",
    ],
    prices: [190000, 240000, 300000],
  },
  {
    slug: "pop-and-fluff",
    name: "Pop and Fluff",
    description: "Popcorn and candy floss, popped and spun to order.",
    colors: ["#f5e3e6", "#ebcfd6"],
    menu: [
      "Popcorn: caramel, butter, chocolate drizzle, rainbow candy",
      "Candy floss in your event colours",
      "Sprinkle and edible glitter add-ons",
    ],
    prices: [120000, 160000, 210000],
  },
  {
    slug: "little-bites-grill",
    name: "Little Bites Grill",
    description: "Sliders, hot dogs and loaded fries, hot off the grill.",
    colors: ["#ede3d2", "#dfd0b6"],
    menu: ["Beef and chicken sliders", "Hot dogs with classic sauces", "Loaded fries in cones"],
    prices: [220000, 290000, 370000],
  },
  {
    slug: "wellness-bar",
    name: "Wellness Bar",
    description: "Fresh, light and made for fitness and wellness events.",
    colors: ["#e4ebdb", "#d2dec6"],
    menu: [
      "Greek yogurt cups with fresh fruit",
      "Overnight oats",
      "Chia pudding",
      "Parfait cups",
      "Fruit and granola toppings",
    ],
    prices: [200000, 260000, 330000],
  },
];

export const COMING_SOON = "Charcuterie cart for wine nights and grazing events";
