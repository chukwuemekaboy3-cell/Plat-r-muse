// Surprise packages. Prices in naira. Source: legacy/platr-muse.html

export type SurprisePackage = {
  id: string;
  name: string;
  price: number;
  items: string[];
  image?: string;
};

export const PACKAGES: SurprisePackage[] = [
  { id: "classic", name: "Classic", price: 65000, items: ["A small food tray", "Two drinks", "A handwritten card"] },
  {
    id: "deluxe",
    name: "Deluxe",
    price: 120000,
    items: ["A medium food tray", "A small bites box", "Drinks", "A dessert box", "Balloon and card"],
  },
  {
    id: "vip",
    name: "VIP",
    price: 220000,
    items: [
      "A large food tray",
      "A small bites platter",
      "A dessert box",
      "Drinks",
      "Balloons and styling",
      "A personalised message",
      "Surprise-reveal delivery",
    ],
  },
];
