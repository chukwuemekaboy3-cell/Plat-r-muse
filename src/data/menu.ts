// Trays & Bowls menu. Edit prices here (full naira). Source: legacy/platr-muse.html

export const BOWL_SIZES = ["5L", "3.5L", "2.4L"] as const;
export type BowlSize = (typeof BOWL_SIZES)[number];

/** How big a bowl is drawn next to the largest: by volume, so 3.5L looks ~89% and 2.4L ~78% as wide. */
export function bowlScale(size: BowlSize): number {
  return Math.cbrt(parseFloat(size) / parseFloat(BOWL_SIZES[0]));
}

export type BowlItem = { name: string; /** [5L, 3.5L, 2.4L] */ prices: [number, number, number]; image?: string };
export type PieceItem = { name: string; price: number; image?: string };

export type MenuCategory =
  | { slug: string; name: string; unit: "bowl"; min: number; note: string; items: BowlItem[] }
  | { slug: string; name: string; unit: "piece"; min: number; note: string; items: PieceItem[] };

const k = (a: number, b: number, c: number): [number, number, number] => [a * 1000, b * 1000, c * 1000];

export const MENU: MenuCategory[] = [
  {
    slug: "rice-pasta-porridge",
    name: "Rice, Pasta & Porridge",
    unit: "bowl",
    min: 1,
    note: "",
    items: [
      { name: "Smoky Jollof Rice", prices: k(85, 75, 60) },
      { name: "Nigerian Fried Rice", prices: k(95, 80, 65) },
      { name: "Basmati Special Fried Rice", prices: k(100, 90, 75) },
      { name: "Coconut Rice Deluxe", prices: k(95, 80, 65) },
      { name: "Chicken Stir Fried Pasta", prices: k(90, 80, 70) },
      { name: "Meaty Jollof Pasta", prices: k(85, 75, 60) },
      { name: "Coconut Cream Chicken Pasta", prices: k(75, 65, 55) },
      { name: "Dirty Rice Preloaded", prices: k(95, 80, 65) },
      { name: "Butter-Herb Steamed Basmati Rice", prices: k(85, 75, 60) },
      { name: "Chicken Cheesy Alfredo Pasta", prices: k(115, 95, 80) },
      { name: "Suya Rice Pro", prices: k(85, 75, 60) },
      { name: "Native Rice", prices: k(90, 80, 70) },
      { name: "Asun Rice Pro", prices: k(100, 85, 70) },
      { name: "Vermicelli Noodles Deluxe", prices: k(100, 85, 70) },
      { name: "Yam Porridge Deluxe", prices: k(85, 70, 60) },
      { name: "Beans Porridge", prices: k(85, 70, 60) },
      { name: "Sweet Potato Porridge", prices: k(85, 70, 60) },
      { name: "Plantain Porridge", prices: k(85, 70, 60) },
    ],
  },
  {
    slug: "stews-sauces",
    name: "Stews & Sauces",
    unit: "bowl",
    min: 1,
    note: "",
    items: [
      { name: "Fried Chicken Stew", prices: k(85, 75, 60) },
      { name: "Fried Beef Stew", prices: k(95, 80, 65) },
      { name: "Fried Turkey Stew", prices: k(100, 90, 75) },
      { name: "Fried Goat-meat Stew", prices: k(95, 80, 65) },
      // NOTE: legacy lists both spellings at different prices — confirm with client.
      { name: "Ata Dindin Stew", prices: k(95, 85, 70) },
      { name: "Ata Din-Din Stew", prices: k(85, 75, 60) },
      { name: "Ayamase Sauce Loaded", prices: k(95, 80, 65) },
      { name: "Chicken in Sweet Chilli Sauce", prices: k(95, 80, 65) },
      { name: "Chicken Curry", prices: k(100, 85, 70) },
      { name: "Minced Meat Sauce", prices: k(90, 80, 70) },
      { name: "Shredded Beef Sauce", prices: k(95, 80, 65) },
      { name: "Ofe Akwu (Banga)", prices: k(95, 80, 70) },
      { name: "Local Man Sauce", prices: k(90, 75, 60) },
      { name: "Seafood Medley Sauce", prices: k(120, 100, 80) },
    ],
  },
  {
    slug: "soups",
    name: "Soups",
    unit: "bowl",
    min: 1,
    note: "Soups are inclusive of protein.",
    items: [
      { name: "Egusi Soup", prices: k(90, 75, 60) },
      { name: "Afang Soup", prices: k(90, 75, 60) },
      { name: "Edikangikong Soup", prices: k(90, 75, 60) },
      { name: "Oha Soup", prices: k(90, 75, 60) },
      { name: "Ofe Nsala (White Soup)", prices: k(100, 85, 70) },
      { name: "Ofe Onugbu (Bitterleaf Soup)", prices: k(90, 75, 60) },
      { name: "Okro Soup", prices: k(90, 75, 60) },
      { name: "Ogbono Soup", prices: k(90, 75, 60) },
      { name: "Chicken Pepper Soup", prices: k(90, 75, 60) },
      { name: "Goat Meat Pepper Soup", prices: k(90, 75, 60) },
      { name: "Catfish Pepper Soup", prices: k(90, 75, 60) },
      { name: "Efo Riro", prices: k(75, 65, 55) },
    ],
  },
  {
    slug: "wraps",
    name: "Wraps",
    unit: "piece",
    min: 5,
    note: "Minimum order of 5 wraps.",
    items: [
      { name: "Creamy Chicken Wrap", price: 9000 },
      { name: "Minced Meat Wrap", price: 10000 },
      { name: "Breakfast Wrap", price: 8000 },
      { name: "Spicy Asun Wrap", price: 10000 },
      { name: "Vegetarian Wrap", price: 8000 },
      { name: "Egg & Bacon Wrap", price: 11000 },
    ],
  },
  {
    slug: "proteins-sides",
    name: "Proteins & Sides",
    unit: "piece",
    min: 10,
    note: "Per piece. Minimum of 10 pieces.",
    items: [
      { name: "Stewed Chicken Cuts", price: 4000 },
      { name: "Peppered Turkey", price: 6000 },
      { name: "Stewed Beef Cuts", price: 2000 },
      { name: "Fried Hake Fish", price: 4000 },
      { name: "Peppered Croaker", price: 5000 },
      { name: "Molimo", price: 2500 },
      { name: "Peppered Mackerel Fish", price: 4000 },
      { name: "Peppered Goat Meat", price: 4000 },
    ],
  },
];
