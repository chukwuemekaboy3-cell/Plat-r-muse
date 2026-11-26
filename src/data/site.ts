// Site-wide constants. Source: legacy/platr-muse.html

/** Set to false once the client confirms final prices. Hides the preview banner. */
export const SAMPLE_PRICES = true;

export const SAMPLE_BANNER =
  "Preview: station, small-bite and surprise-package prices are still samples.";

export const WHATSAPP_NUMBER = "2348146037632";
export const PHONE_DISPLAY = "0814 603 7632";
export const BOOKING_FORM_URL = "https://tally.so/r/VLgLrg";
export const INSTAGRAM_URL = "https://www.instagram.com/platrmuse/";
export const INSTAGRAM_HANDLE = "@platrmuse";

export const SITE_TITLE =
  "Plat’r Muse Gourmet Hub | Gourmet Trays, Lunch Boxes & Dessert Stations in Lagos";
export const SITE_DESCRIPTION =
  "Gourmet food trays, small chops, surprise packages, corporate lunch boxes and live dessert stations for events in Lagos.";

/** Builds a wa.me link with a prefilled message. */
export function waLink(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

/** Prefilled WhatsApp messages, word for word from the legacy page. */
export const WA_MESSAGES = {
  general: "Hello Plat’r Muse!",
  customFood: "Hello Plat’r Muse, I’d like to ask about a custom food order.",
  customBowl: "Hello Plat’r Muse, I’d like to customise my bowl order.",
  customBites: "Hello Plat’r Muse, I’d like a customised small bites (canapés) menu.",
  corporate: "Hello Plat’r Muse, I’d like a quote for corporate lunch boxes.",
  customPackage: (name: string) =>
    `Hello Plat’r Muse, I’d like to customise the ${name} surprise package.`,
} as const;
