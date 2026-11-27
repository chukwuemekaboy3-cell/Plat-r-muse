// Small Bites (canapés). Price is per 20 pieces, in naira. Source: legacy/platr-muse.html

export type Bite = { slug: string; name: string; price: number; image?: string };

export const BITES_UNIT = "Per 20 pieces";
/** Pieces in one pack (the price is per pack). Ordered in whole packs, at least 1 (legacy). */
export const BITES_PACK = 20;
export const BITES_MIN_PACKS = 1;

export const BITES: Bite[] = [
  { slug: "mini-meat-pies", name: "Mini Meat Pies", price: 12000 },
  { slug: "spring-rolls-samosas", name: "Spring Rolls & Samosas", price: 10000 },
  { slug: "chicken-skewers", name: "Chicken Skewers", price: 15000 },
  { slug: "mini-quiche", name: "Mini Quiche", price: 14000 },
  { slug: "bruschetta", name: "Bruschetta", price: 12000 },
  { slug: "smoked-salmon-blinis", name: "Smoked Salmon Blinis", price: 20000 },
  { slug: "prawn-cocktail-cups", name: "Prawn Cocktail Cups", price: 22000 },
  { slug: "fruit-cheese-skewers", name: "Fruit & Cheese Skewers", price: 13000 },
];

export const BITES_OCCASIONS = [
  "Cocktail hours",
  "Weddings & receptions",
  "Corporate mixers",
  "Product launches",
  "Birthdays",
  "Baby & bridal showers",
];
