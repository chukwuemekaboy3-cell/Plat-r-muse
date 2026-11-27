# Product

The durable facts about Plat’r Muse and this website. Every design or build session reads this
first. Where this file or `DESIGN.md` conflicts with any skill (including Taste Skill), these files
win.

## Platform

web (Next.js App Router, TypeScript, `src/`). Mobile web first: most visitors arrive from Instagram
on a phone.

## Business

**Plat’r Muse Gourmet Hub**, a catering business in **Lagos, Nigeria**.

- **Stations:** live, styled dessert and snack bars served at the client’s event (the cart, the
  team and the theme). Seven bars: Brain Freeze Bar, Scoop Troop, Tiny Stacks, Waffle
  Wonderland, Pop and Fluff, Little Bites Grill, Wellness Bar. A charcuterie cart is “coming soon”.
  Priced by guest tier (1–50, 51–75, 76–100); larger events get a custom quote.
- **Food ordered online:** Trays & Bowls (5L, 3.5L, 2.4L bowls; wraps and proteins per piece, with
  minimums), Small Bites (canapés, per 20 pieces), Surprise Packages (Classic, Deluxe, VIP) and
  Corporate Lunch Boxes (quote on WhatsApp).

## Users

- **Primary:** people in Lagos planning a celebration (birthdays, weddings and adult events,
  kids’ parties, fitness/wellness events, corporate events) or ordering food for one. Mostly on a
  phone, often arriving from Instagram.
- **Secondary:** office managers ordering corporate lunch boxes; people sending a surprise package
  to someone else.

## Purpose and success

Make the food and stations feel desirable and easy to order. Success is a sent order or enquiry:

- **Food orders** end in a prefilled **WhatsApp** message (items, quantities, naira total, name,
  phone, address, date, notes). There is no online payment.
- **Station bookings** go to the **Tally form** (`https://tally.so/r/VLgLrg`), or a prefilled
  WhatsApp quote request from the station builder.

## Positioning

A premium, calm, editorial food brand that feels physical and generous: food that “drops, piles
up and gets packed” on screen, built around her own world (platters, trays, cloches, gift boxes,
dessert carts, small chops, cups and toppings). Playful, never childish.

## Brand commitments (binding)

- **Name:** Plat’r Muse Gourmet Hub (curly apostrophe in “Plat’r”). Monogram: PM.
- **Contacts:** WhatsApp **+234 814 603 7632** (display `0814 603 7632`), Instagram
  **@platrmuse**. These are real and must stay real (never replaced with stand-ins).
- **Colours:** Alabaster Cream background `#f4efe6`, Deep Olive text and sections `#262e1c` /
  `#33402a`, Burnt Terracotta accent and buttons `#a94b2a` (full token set and contrast ratios in
  `DESIGN.md`). All text meets WCAG AA.
- **Fonts:** Cormorant Garamond (headings), Jost (body), via `next/font`.
- **Photos:** her own real photographs only. Until they arrive, styled placeholder blocks
  (`Placeholder`, swap in via `src`). Never stock photos presented as hers.

## Content rules

- `legacy/platr-muse.html` is the source of truth for copy, menus, prices, contacts, the booking
  link and cart logic. Don’t invent content: no testimonials, reviews, customers, figures or claims.
- Prices, menus, bars, packages and guest limits live in typed data files under `src/data/`
  (`stations.ts` incl. `GUEST_LIMITS`, `menu.ts`, `bites.ts`, `packages.ts`, `site.ts`, copy in
  `content.ts`), so the client edits them without touching components.
- Station, small-bite and surprise-package prices are **samples** until confirmed:
  `SAMPLE_PRICES` in `src/data/site.ts` shows the preview banner.
- New wording that the legacy site didn’t have is isolated (e.g. `STATION_BUILDER` in
  `content.ts`) and listed for the client to approve.

## Open decisions (don’t fill in without the client)

- Final prices (stations, small bites, packages).
- Her photographs (`public/images/`).
- “Ata Dindin Stew” and “Ata Din-Din Stew” are both listed at different prices.
- Tally field IDs (to prefill the booking form from the builder).
- Approval of the new builder wording in `STATION_BUILDER`, the trays labels in `TRAYS_BUILDER`,
  the checkout in `CHECKOUT` and the error pages in `ERROR_PAGES`.
- Pickup: where and when customers collect (the checkout says it's confirmed on WhatsApp).
- Ordering schedule, all placeholders in `src/data/schedule.ts`: 2 days' notice, every day of the
  week, 4 weeks ahead, slots 10am–12pm, 12–2pm, 2–4pm, 4–6pm.

## Accessibility & inclusion

Respect `prefers-reduced-motion` (everything shown at once, no loader, cursor, marquee or
parallax). Everything works with keyboard and touch, not only a mouse: visible focus, real
buttons and links, focus moved into and back out of overlays, 44px tap targets.
