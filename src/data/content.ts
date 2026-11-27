// Page copy, word for word from legacy/platr-muse.html

export const HERO = {
  kicker: "Plat’r Muse Gourmet Hub · Lagos",
  headlineLead: "Food made to be",
  headlineEm: "remembered.",
  sub: "Gourmet trays, lunch boxes and live dessert stations, styled for every celebration.",
  ctaPrimary: "Book a station",
  ctaSecondary: "Order food",
};

export const SERVICES = {
  kicker: "What we do",
  title: "Five ways to feast.",
  items: [
    { title: "Stations", text: "Live dessert and snack bars, styled for your event.", href: "/stations" },
    { title: "Trays & Bowls", text: "Generous, beautifully arranged trays for sharing.", href: "/order/trays" },
    { title: "Small Bites", text: "Canapés and bite-sized favourites for parties and receptions.", href: "/order/small-bites" },
    { title: "Surprise Packages", text: "Birthday surprises, food trays and platter boxes.", href: "/order/surprise-packages" },
    { title: "Corporate Lunch Boxes", text: "Fresh, well-presented lunches for your team.", href: "/order/corporate" },
  ],
};

export const STATIONS_INTRO = {
  kicker: "Stations by Plat’r Muse",
  title: "An experience, served at your venue.",
  lead: "Live, styled dessert and snack bars for parties, weddings and corporate events. We bring the cart, the team and the theme. Tap a bar to see its menu and prices.",
  comingSoonTag: "Coming soon",
  bookingNote:
    "Prices depend on your guest count. Once you have decided, fill in the booking form to get your final quote and confirm your date.",
  bookCta: "Book your station",
  bookBar: "Book this bar",
  seeMenu: "See menu & prices",
};

// NEW COPY (not in the legacy site) — needed by the station builder. Confirm wording with the client.
export const STATION_BUILDER = {
  kicker: "Build your station",
  title: "Fill your cart.",
  guestsLabel: "Guests",
  barsLabel: "Bars",
  trayLabel: "Your station",
  emptyTray: "Tap a bar to roll it onto your cart.",
  estimateLabel: "Estimated total",
  sendForm: "Send to booking form",
  sendWhatsApp: "Send on WhatsApp",
  copied: "Your selection is copied. Paste it into the booking form.",
  pickFirst: "Choose at least one bar first.",
  addToStation: "Add to my station",
  inStation: "On my station ✓",
  close: "Close",
  menuLabel: "Menu",
  pricesLabel: "Prices",
  // Exact guest count
  guestsInput: "Number of guests",
  fewer: "Fewer guests",
  more: "More guests",
  minHint: (min: number) => `Minimum ${min} ${min === 1 ? "guest" : "guests"}.`,
  pricedAt: (tier: string) => `Priced at ${tier}`,
  overMax: (max: number) => `Over ${max} guests: custom quote`,
  // Above GUEST_LIMITS.max (src/data/stations.ts)
  customQuote: "Larger event? We’ll send a custom quote.",
  message: (guests: number, tier: string, bars: string[], total: string) =>
    `Hello Plat’r Muse, I’d like a quote for a station.\n\nGuests: ${guests} (${tier} price)\nBars: ${bars.join(", ")}\nEstimated total: ${total}`,
  customMessage: (guests: number, bars: string[]) =>
    `Hello Plat’r Muse, I’d like a custom quote for a larger event.\n\nGuests: ${guests}` + (bars.length ? `\nBars: ${bars.join(", ")}` : ""),
};

export const OCCASIONS = {
  title: "Made for every occasion.",
  items: [
    { title: "Kids & Family", text: "Birthdays and celebrations the little ones will talk about for weeks." },
    { title: "Weddings & Adult Events", text: "Elegant after-parties, receptions and milestone birthdays, with adult slush on request." },
    { title: "Fitness & Wellness", text: "Yogurt cups, overnight oats and chia pudding for studios, gym openings and wellness events." },
    { title: "Corporate Events", text: "Brand the cart for launches, activations and staff celebrations." },
  ],
};

export const KITCHEN = {
  kicker: "From our kitchen",
  title: "Order gourmet food online.",
  lead: "Trays and bowls, small bites, surprise packages and corporate lunch boxes, ordered in a few taps.",
  cta: "Order food",
};

export const HOW = {
  kicker: "How it works",
  title: "Simple from the first message.",
  steps: [
    { title: "Tell us about your event", text: "Fill in the booking form with your date, venue, guest count and the bars you love." },
    { title: "Receive your quote", text: "We reply with a tailored quote for exactly what you chose." },
    { title: "Secure your date", text: "A deposit confirms your booking, and we take care of the rest." },
  ],
};

export const FAQ = {
  kicker: "Good to know",
  title: "Questions, answered.",
  items: [
    { q: "How far ahead should I book?", a: "As early as you can, especially for December and weekends. Send the booking form and we will confirm availability." },
    { q: "Do you need power at the venue?", a: "Our machines need electricity. If there is no power at your venue, we can bring a generator for an extra fee." },
    { q: "What about allergies?", a: "Our products may contain or come into contact with milk, nuts, strawberries and other allergens. Please list any allergies on the booking form." },
    { q: "Can you match our theme?", a: "Yes. We style the cart and personalise cups, tags and signs to your colours and theme." },
    { q: "Which areas do you serve?", a: "We serve Lagos. Tell us your venue on the form, and we will confirm any travel fee." },
    { q: "How do payments work?", a: "A deposit secures your date and the balance is due before the event. The full terms are on the booking form." },
  ],
};

export const FINAL_CTA = {
  kicker: "Let’s plan yours",
  title: "Ready to make it unforgettable?",
  primary: "Start your booking",
  secondary: "See us on Instagram",
};

export const ORDER_HUB = {
  kicker: "Order food",
  title: "What are you craving?",
  items: [
    { title: "Trays & Bowls", text: "Rice, pasta, porridge, stews, soups, wraps and proteins, in 5L, 3.5L and 2.4L bowls.", href: "/order/trays" },
    { title: "Small Bites", text: "Canapés for cocktail hours, receptions and parties.", href: "/order/small-bites" },
    { title: "Surprise Packages", text: "Classic, Deluxe and VIP packages, delivered as a surprise.", href: "/order/surprise-packages" },
    { title: "Corporate Lunch Boxes", text: "Fresh lunches for teams and meetings.", href: "/order/corporate" },
  ],
  customLead: "Want something custom? Message us on WhatsApp.",
  customCta: "Chat on WhatsApp",
};

export const TRAYS_PAGE = {
  kicker: "Trays & Bowls",
  title: "Choose your bowl.",
  lead: "Pick a size, set your quantity and add it to your cart. Menu customisation is available.",
  customLead: "Want to change something on the menu? Tell us and we’ll customise it for you.",
  customCta: "Customise on WhatsApp",
};

// Labels on the trays menu. "Add", "Fewer", "More", "each", "… bowl" and "Per piece" are the legacy
// wording; the lines marked NEW are not in the legacy site. Confirm them with the client.
export const TRAYS_BUILDER = {
  menuLabel: "Menu", // NEW (screen readers: the category buttons)
  sizeLabel: "Bowl size", // NEW
  add: "Add",
  fewer: "Fewer",
  more: "More",
  quantityOf: (name: string) => `Quantity of ${name}`, // NEW (screen readers)
  each: (price: string) => `${price} each`,
  bowl: (size: string) => `${size} bowl`,
  perPiece: "Per piece",
  pieceLine: (min: number) => (min > 1 ? `Per piece, minimum ${min}` : "Per piece"), // NEW
  added: (qty: number, name: string, detail: string) => `Added ${qty} × ${name} (${detail}).`, // NEW
  viewCart: "View cart", // NEW
};

// The menu row shared by trays and small bites. "Add", "Fewer", "More", "Remove" are legacy.
export const MENU_ROW = {
  add: TRAYS_BUILDER.add,
  fewer: TRAYS_BUILDER.fewer,
  more: TRAYS_BUILDER.more,
  remove: "Remove",
  inCartOf: (name: string) => `${name} in your cart`, // NEW (screen readers)
  added: TRAYS_BUILDER.added,
};

export const BITES_PAGE = {
  kicker: "Small Bites",
  title: "Canapés.",
  lead: "Canapés are small, elegant, one-bite finger foods, usually served with a drink in hand. They are easy to eat while standing and chatting, so guests can mingle without plates.",
  perfectFor: "Perfect for",
  customLead: "Want your own menu? Tell us what you have in mind and we’ll customise it.",
  customCta: "Customise on WhatsApp",
};

// Small bites menu (the rows use MENU_ROW below). NEW: needs approval.
export const BITES_BUILDER = {
  listLabel: "Canapés", // NEW (screen readers)
};

export const PACKAGES_PAGE = {
  kicker: "Surprise Packages",
  title: "Make someone’s day.",
  lead: "Pick a package to see what’s inside and how to order.",
  seeInside: "See what’s inside",
  dialogNote: "Add it to your cart and check out, or message us to customise.",
  add: "Add to order",
  customise: "Customise on WhatsApp",
};

export const CORPORATE_PAGE = {
  kicker: "Corporate Lunch Boxes",
  title: "Lunch, sorted.",
  lead: "Fresh, well-packed lunch boxes for meetings, trainings and everyday team lunches, delivered to your office. Tell us your headcount, budget and dietary needs, and we’ll send a menu and quote.",
  cta: "Request a quote on WhatsApp",
};

// NEW COPY: the corporate quote form (the legacy page had only the lead and the button).
// The greeting and the button ("Request a quote on WhatsApp") are legacy. Confirm the rest.
export const CORPORATE_FORM = {
  title: "Your request",
  headcount: "Headcount",
  headcountHint: "One lunch box per person.",
  fewer: "Fewer people",
  more: "More people",
  budget: "Budget per person (optional)",
  budgetHint: "Leave it blank and we’ll suggest options.",
  dietary: "Dietary needs (optional)",
  dietaryHint: "For example: 3 vegetarian, 1 no pork, a nut allergy.",
  name: "Your name (optional)",
  company: "Company (optional)",
  errors: {
    headcount: "Add how many people need lunch.",
  },
  note: "WhatsApp opens with your request written out. Press send and we’ll reply with a menu and quote.",
  // Message lines (after the legacy greeting)
  msg: {
    headcount: "Headcount",
    budget: "Budget per person",
    dietary: "Dietary needs",
    name: "Name",
    company: "Company",
  },
};

export const CART_PAGE = {
  back: "← Keep shopping",
  kicker: "Your order",
  title: "Cart & checkout.",
  formTitle: "Delivery details",
  empty: "Your cart is empty.",
  browse: "Browse the menu",
  totalLabel: "Total (before delivery)",
  note: "We’ll confirm your total, delivery fee and payment details on WhatsApp.",
  place: "Place order on WhatsApp",
  missing: "Please add your name, phone number and delivery address.",
  datePlaceholder: "e.g. Saturday 13 Dec, 2pm",
};

// NEW COPY (not in the legacy site): the 3-step checkout, packing and the after-send screen.
// Legacy wording is reused where it exists (CART_PAGE). Confirm these with the client.
export const CHECKOUT = {
  remove: "Remove", // legacy
  fewer: "Fewer",
  more: "More",
  quantityOf: (name: string) => `Quantity of ${name}`,
  minimum: (n: number) => `Minimum ${n}`,
  stepsLabel: "Checkout steps",
  steps: ["Delivery", "Your details", "Review"],
  stepOf: (n: number, of: number) => `Step ${n} of ${of}`,
  // Step 1
  methodLegend: "Delivery or pickup",
  delivery: "Delivery",
  deliveryHint: "We bring it to your address.",
  pickup: "Pickup",
  pickupHint: "We’ll confirm where and when on WhatsApp.",
  // When (headings and labels follow the choice above; the same words go in the review and message)
  whenTitle: { delivery: "When should we deliver?", pickup: "When will you pick up?" },
  whenHint: (days: number) =>
    `We need at least ${days === 1 ? "a day’s" : `${days} days’`} notice. We’ll confirm on WhatsApp.`,
  dayLabel: "Day",
  timeLabel: { delivery: "Arrival time", pickup: "Pickup time" },
  dayPlaceholder: "Choose a day",
  timePlaceholder: "Choose a time",
  // Calendar popup (screen-reader names and the close button)
  calendarLabel: "Choose a day",
  prevMonth: "Previous month",
  nextMonth: "Next month",
  unavailable: "not available",
  close: "Close",
  // Step 2
  nameLabel: "Full name", // legacy
  phoneLabel: "Phone / WhatsApp", // legacy
  addressLabel: "Delivery address", // legacy
  notesLabel: "Notes (optional)", // legacy
  // Errors (shown under each field when you press Continue)
  errors: {
    date: "Choose a day.",
    time: "Choose a time.",
    name: "Add your name.",
    phone: "Add a phone or WhatsApp number we can reach.",
    address: "Add the address we should deliver to.",
  },
  errorCount: (n: number) => (n === 1 ? "One field needs a change." : `${n} fields need a change.`),
  next1: "Continue to your details",
  next2: "Review your order",
  back: "Back",
  edit: "Edit",
  // Step 3
  reviewItems: "Items",
  // Packing + after
  packing: "Packing your order…",
  sentTitle: "Your order is ready in WhatsApp.",
  sentText: "Press send in WhatsApp to place it. We’ll confirm your total, delivery fee and payment details there.",
  openAgain: "Open WhatsApp again",
  blockedTitle: "WhatsApp didn’t open.",
  blockedText: "Your browser stopped the new tab. Tap the button to open your order in WhatsApp.",
  openWhatsApp: "Open WhatsApp",
  // Order message lines (the rest of the message is the legacy format)
  msgMethod: "Delivery or pickup",
};

// NEW COPY: the 404 and error pages.
export const ERROR_PAGES = {
  notFoundKicker: "Page not found",
  notFoundTitle: "This page isn’t on the menu.",
  notFoundLead: "The link may be old or mistyped. Everything we serve is a tap away.",
  home: "Go home",
  order: "Order food",
  errorKicker: "Something went wrong",
  errorTitle: "This page couldn’t load.",
  errorLead: "Try again, or reload the page. Your cart is saved.",
  retry: "Try again",
  reload: "Reload the page",
};

export const FOOTER = {
  copy: "© 2026 Plat’r Muse Gourmet Hub · Lagos, Nigeria",
};
