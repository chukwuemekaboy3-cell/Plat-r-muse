# Design

The visual and interaction system of the Plat’r Muse site, and the rules every change must keep.
Read with `PRODUCT.md`. Where these files conflict with a skill, **these files win**.

## Feel (the project’s “dials”)

| Dial | Setting | In practice |
|---|---|---|
| Character | **Premium and calm** | High-end editorial food magazine. Big, confident serif type, lots of space, one idea per screen, nothing cluttered. Playful through motion, never loud colour. |
| Motion | **Rich, but light on phones** | Physical, purposeful motion (things drop, pile up, roll, get packed). Every effect must stay smooth on a mid-range Android; phones get the lighter variant of any effect. |
| Density | **Medium** | Generous section spacing (`--space-section`), readable line lengths (~30–36em), menus and builders dense enough to scan without boxing everything in. |

## Tokens (`src/app/globals.css`)

- **Colour: Alabaster Cream, Deep Olive, Burnt Terracotta** (light scheme, `color-scheme: light`).
  Contrast ratios are measured (WCAG AA needs 4.5 for body text).

  | Token | Value | Where it's used | Contrast |
  |---|---|---|---|
  | `--bg` | `#f4efe6` alabaster cream | page background | n/a |
  | `--bg-2` | `#ebe4d6` | alternate sections | n/a |
  | `--field` | `#fbf8f2` | form fields, raised cards | n/a |
  | `--banner` | `#e4dcca` | sample-price banner | n/a |
  | `--ink` | `#262e1c` deep olive | headings and body text | 12.3 on `--bg`, 11.1 on `--bg-2` |
  | `--muted` | `#5a614c` | secondary text, captions | 5.6 on `--bg`, 5.1 on `--bg-2` |
  | `--muted-on-tint` | `#4a5140` | secondary text on the bar washes | 5.8 on the darkest wash |
  | `--line` | `rgba(38,46,28,.14)` | hairlines, card and field borders | n/a |
  | `--olive` | `#33402a` | header, footer, stations teaser, final CTA (the `.on-olive` scope) | n/a |
  | `--on-olive` / `--on-olive-muted` | `#f4efe6` / `#c8c6b4` | text inside `.on-olive` | 9.6 / 6.4 on olive |
  | `--accent` | `#a94b2a` burnt terracotta | pill buttons (`.btn`), kickers, focus ring, selection, cursor ring | 4.9 on `--bg` |
  | `--accent-hover` | `#8f3d21` | button hover | n/a |
  | `--accent-ink` | `#fbf7f0` | text on terracotta buttons | 5.3 on accent, 6.9 on hover |
  | `--accent-soft` | `#e3926c` | the accent inside `.on-olive` (buttons, kickers) | 4.5 on olive; olive text on it 5.8 |
  | `--shadow` | `38, 46, 28` | olive-tinted shadows, as `rgba(var(--shadow), a)` | n/a |

  Rules: terracotta is for buttons, kickers, short labels and focus, **never small body text on
  cream**. One accent; no pure black and no pure white. Olive sections use the `.on-olive` class,
  which remaps the tokens (bg, ink, muted, line, accent) so components work unchanged inside it.
  Bars carry their own light two-tone wash (`colors` in `src/data/stations.ts`); course plates
  use light tints (`TONES` in `Courses.tsx`).
- **Type:** Cormorant Garamond 500/600 (+500 italic for emphasis) for headings; Jost for body
  (300 body, 400–500 UI). Fluid scale: `--fs-h1 clamp(56px,13vw,168px)`, `--fs-h2
  clamp(40px,7vw,88px)`, `--fs-h3 clamp(24px,3vw,32px)`, `--fs-lead`, body 17px. Kickers: 11–12px,
  0.32em tracking, uppercase, `--acc`.
- **Spacing scale:** `--s-1`…`--s-8` = 4, 8, 12, 16, 24, 32, 48, 64px. New layout work uses these steps.
- **Space & layout:** `.wrap` = `min(1240px, 100% - 2 × gutter)`; gutter 16px (phone) / 32px
  (≥768px); `--space-section clamp(88px,14vw,180px)`; header 56px (phones) / 72px (≥768px); radius 18px (cards),
  999px (pills).
- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` for arrivals; elastic/back only for physical
  settles (jars, tray, buttons).
- **Grain:** one inlined noise tile (`--grain`) on the hero and photo placeholders.

## Components and motion that exist (keep their behaviour)

- **Cloche intro** (first visit only, ~1.4s, CSS keyframes; skipped on repeat and reduced motion).
- **Hero:** headline split on the server, CSS rise-in at first paint; “remembered.” leans away from
  the mouse, follows tilt on phones, or runs a CSS wave.
- **Page transitions:** React `<ViewTransition>` + `<Link transitionTypes>` (`PageShell`,
  `TransitionLink`), 580ms, header anchored.
- **Home:** “Five ways to feast” carousel (each course on its own plate), stations list, occasions
  marquee, “How it works” line, FAQ.
- **Stations:** station bars carousel (each bar in its own wash; photo | text on ≥768px); Flip bar
  sheet; dessert cart builder with exact guest count. `/stations#bar` centres that bar.
- **Carousels** (`src/components/Carousel.tsx`, CSS in `globals.css`): **no pinning and no scroll
  trapping, on any screen.** Phone swipe is native scrolling with `scroll-snap` (one item per
  stop); mouse drag has a momentum throw; trackpad sideways scrolling follows the gesture. All
  settle on an item, and a deliberate move always goes at least one item. Vertical scrolling over
  a carousel always moves the page, never the carousel. Keyboard: focus the track and use ←/→
  (Home/End), or the previous/next buttons. Items scale and fade toward the centre with a CSS
  scroll-driven animation (off with reduced motion).
- **Shared:** cart tray in the header (items arc in and stack), magnetic buttons (press-spring on
  touch), CSS scroll reveals (`data-reveal`, `data-reveal-roll`) on every device.
- **Cursor** (desktop with a fine pointer only): a small dot and a terracotta ring. **It never
  shows words** (no “View”, “Drag”, “Add” and so on) and has only one state: over links, buttons,
  cards and fields the ring grows to 1.3×. Nothing may rely on the cursor to explain what
  something does; every control says so itself.
- **Order (food line):** `/order` is an editorial list of the four sections (plates roll in,
  server-rendered). `/order/trays`: categories (one scrolling line on phones), the bowl drawn to
  scale by volume (cube root: 3.5L ≈ 89%, 2.4L ≈ 78% as wide) over dashed guides, its heap
  dropping in fresh, prices ticking like an odometer (`Ticker`). Phones: the big bowl scrolls
  away and only a **slim 52px size bar** sticks under the header; once stuck, "Bowl size" fades
  and a mini bowl fades in (IntersectionObserver, transform/opacity, nothing in the bar moves).
  ≥960px: bowl and sizes in a sticky column.
- **Menu rows** (`MenuRow`, trays and small bites): name, one short line with the price in
  body type (15px, tabular), and **one quiet "+"** (hairline circle, terracotta only on hover).
  Once in the cart, the "+" becomes a − n + stepper that edits the cart line directly ("−" at
  the minimum removes it); focus moves to it. No stepper before adding; no terracotta buttons
  in lists. Small bites rows add a 56px plate thumbnail (her photos later), packs of 20.
- **Small bites** (`/order/small-bites`): "Perfect for" chips, then menu rows (one column, two
  from 900px) in **packs of 20** (minimum 1; the price is per pack). Legacy keys (`b` + index).
- **Corporate** (`/order/corporate`): headcount (−/+ and a row of lunch boxes), budget per
  person, dietary needs, name, company; the button is a live WhatsApp link (legacy greeting +
  one line per answer). Phones: the form sits on the page; a card from 640px.
- **Brand lines** (the client may split food and sweet treats): lines are listed in
  `src/data/lines.ts`; a route folder's layout wraps its pages in `<LineScope line="…">`
  (`src/app/order/layout.tsx` = food), and `[data-line="…"]` in `globals.css` is where a line
  remaps the tokens for its own look, as `.on-olive` does. `OrderIntro`, `SectionList` and
  `CustomCta` (`src/components/order/`) serve any line; the cart and checkout are shared.
- **Cart & checkout** (`/cart`, shared by every brand line): lines with quantity (minimums
  kept: "−" stops at the minimum), remove and a ticking naira total; then 3 steps, no account:
  delivery or pickup + when, contact and address (address only for delivery), review with Edit
  links. "When" follows the choice ("When should we deliver?" / "When will you pick up?", "Day"
  + "Arrival time" / "Pickup time"). **Day** is a field-styled button ("Choose a day", then
  "Thu 3 Dec") that opens our own calendar (`Calendar.tsx`, no library), downloaded by a plain
  `import()` on first open (`next/dynamic` put its chunk on the page load). Greyed-out,
  unpickable days: inside the notice period, past the booking window, non-working days.
  Keyboard per the WAI-ARIA date-picker dialog: arrows, Home/End, Page Up/Down, Enter/Space,
  Escape, Tab kept inside, focus back to the field. Desktop: a popover fixed to the viewport,
  below the field or above it, never under the header, re-placed on scroll; the page still
  scrolls. Phones: a bottom sheet with Close, page frozen behind it. **Time** is a native
  `<select>` of the slots (the phone's own picker). Nothing pre-chosen. Notice, working days and slots are placeholders in `src/data/schedule.ts`;
  the review and the WhatsApp message use the same "Day" / "… time" lines (`whenLines`). Fields 48px, labels above, errors under each field on Continue, focus to the
  first error, then to each new step's heading. A draft is kept in `sessionStorage`.
  **Packing (idea 8):** "Place order" covers the screen for about a second: the lines drop into
  a box, the flaps fold, the total stamps on (`Packing.tsx`, CSS keyframes), and WhatsApp opens
  at 950ms, still inside the tap. The cart is cleared only once WhatsApp has opened; if the
  browser blocks the tab, the cart stays and an "Open WhatsApp" button clears it when tapped.
  Reduced motion: no packing, WhatsApp opens at once.
- **Error pages:** `not-found`, `error` (retry) and `global-error` (reload; renders its own
  document with no header or providers) share `ErrorScreen`: an empty plate, a big serif line,
  two actions.
- **Still to build** (chosen ideas): surprise-package gift box.

## Performance rules (phones first)

Measured baseline and fixes: commit `4d19f1c` (tags `perf-before` → `perf-after`).

- Animate **only `transform` and `opacity`**. No permanent `will-change`; GSAP promotes layers
  while animating.
- **No per-frame JavaScript on touch** at idle. Prefer CSS animations (compositor) for idle loops;
  pause anything off screen.
- The **first screen must not depend on JavaScript**: entrances that affect the LCP element are
  CSS that start at first paint; never hide the headline until hydration.
- Set up **below-the-fold animation lazily** (`useNearViewport`), and never pin a section (pins trap
  the scroll; see Carousels).
- Below-the-fold sections use `content-visibility: auto` + `contain-intrinsic-size`;
  `SmoothScroll` refreshes ScrollTrigger when one is first drawn.
- **Scroll reveals are CSS** (scroll-driven `animation-timeline: view()`, in `globals.css`), never
  JavaScript: nothing is hidden while the page loads. Browsers without support show everything.
- **Start-up waits for the page:** magnetic buttons, the cursor, Lenis and the hero letter nudge
  start after load + idle (`afterLoad` / `useAfterLoad` in `src/lib/afterLoad.ts`). Code that is
  only needed later loads later: the station builder mounts near the viewport
  (`LazyQuoteBuilder`), and Flip loads for the bar sheet in the background.
- **Links prefetch on intent, not on sight:** `TransitionLink` uses `prefetch={false}` and calls
  `router.prefetch()` on hover, touch or focus. Nothing is downloaded in the background for pages
  the visitor hasn't reached for. Use `TransitionLink` for every internal link.
- **The ₦ sign uses the device's own font** (`PM Naira Serif` / `PM Naira Sans` in
  `globals.css`, `unicode-range: U+20A6`, `local()` sources). Without it, one character pulled in
  Cormorant's and Jost's extended-Latin files (~51KB). It looks slightly different from the text
  around it; that was accepted.
- The header is solid Deep Olive on every device (nothing shows through it, no backdrop blur).
- No backdrop blur on touch screens; no large blurred shadows on big shapes; no always-on
  animated layers behind content on phones (they force huge overlap layers).
- Lenis smooth scroll on fine-pointer desktops only; phones use native scroll.
- Register heavy GSAP plugins in the component that uses them; keep fonts to the weights used.
- Large background images count for LCP: inline small ones, keep big ones off the first screen.
- Check changes on a 4× CPU slowdown with touch emulation before calling them done.

### Measuring, and the open options

The target is a mobile Lighthouse score of 85. **Measure it with PageSpeed Insights once the site
is online**, not with Lighthouse on the development laptop: there (Edge on Windows, devtools
throttling) the same build varies by ~20 points, and a copy of /stations with no JavaScript at all
scored only 54–90.

Lab history (laptop, mobile, five runs, medians): home 46 → 61, /stations 36 → 49 after the CSS
reveals and after-load start-up (`perf2-before` → `perf2-after`); prefetch-on-intent and the ₦ font
change are `perf3-before` → `perf3-after`.

Not done yet, to revisit if PageSpeed Insights is still below 85:

- **A. Preload fewer fonts.** Three font files (~105KB: Cormorant 500 normal and italic, Jost) are
  preloaded and compete with the stylesheet on a slow connection, which delays the first paint.
  Preloading only the headline font (or none) speeds that up. *Cost:* on a slow first visit, text
  may appear in a system font for a moment and then switch.
- **D. CSS-only motion on phones** (GSAP and Lenis load on desktop only). *Cost on phones:* no
  press-spring on buttons, the "How it works" line draws in once instead of following the scroll,
  jars in the builder slide in rather than roll and bounce, and the bar photo no longer grows into
  its sheet (fade and rise instead). Desktop unchanged. The gain is uncertain: React start-up
  (hydration), not GSAP, is the largest script cost on /stations.

## Taste Skill (`.claude/skills/design-taste-frontend`, guidance only)

Installed stripped: no hook, no scripts, no kit assets. Never run its scripts or “gate”.

**Use it for:** layout, typography, spacing and polish: equal left/right content edges, one
system (one button pair, one card style, one radius scale, one link look), clear heading
hierarchy, section rhythm, 44px tap targets, focus states, hover/press micro-interactions,
mobile collapse, copy hygiene for **new** wording (no filler words, buttons as verb + object).

**Our brief overrides it where they conflict:**

1. **Scroll animations and fade-ins are wanted:** scroll reveals, the carousels’ centre
   focus, the marquee, the drawing line. Taste Skill’s bans on scroll-linked motion and fade-ins
   don’t apply.
2. **The real WhatsApp number stays** (`0814 603 7632` / `+234 814 603 7632`), and Instagram
   `@platrmuse`. Its rules on phone formats and `.example` contacts don’t apply.
3. **Her real photographs, not stock.** Placeholders until her photos arrive; never its stock
   library, live photo search or “stand-in” photos.
4. **Light on phones** beats any effect it suggests (see Performance rules).
5. Also ours, not its: the fixed brand palette and fonts (no dealt palettes or pairings), the grain
   texture, the custom desktop cursor, big confident headlines, the existing Next.js components
   and CSS Modules (no starter kit, no Tailwind), and the legacy copy as the source of truth (it
   may polish only new wording, with client approval).
