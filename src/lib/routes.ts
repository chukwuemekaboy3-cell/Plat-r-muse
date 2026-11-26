// Page titles shown in the transition curtain. Labels come from the legacy nav and cards.
export const ROUTE_TITLES: Record<string, string> = {
  "/": "Plat’r Muse",
  "/stations": "Stations",
  "/order": "Order food",
  "/order/trays": "Trays & Bowls",
  "/order/small-bites": "Small Bites",
  "/order/surprise-packages": "Surprise Packages",
  "/order/corporate": "Corporate Lunch Boxes",
  "/cart": "Cart & checkout",
};

export function titleFor(pathname: string): string {
  return ROUTE_TITLES[pathname.replace(/\/$/, "") || "/"] ?? "Plat’r Muse";
}
