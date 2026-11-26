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

- **Colour:** `--bg #0b0908`, `--bg-2 #14100e` (alt sections), `--ink #f1e6d6`, `--muted #b9a892`,
  `--acc #c2a48d` (taupe accent, kickers, lines), `--btn #e9d5be` (pill buttons, emphasis),
  `--btn-ink #1a1411`, `--line rgba(233,213,190,.16)`, `--field #0f0c0a`, `--banner #2a1f16`.
  One accent; no violet; no pure black. Bars carry their own two-tone wash (`colors` in
  `src/data/stations.ts`).
- **Type:** Cormorant Garamond 500/600 (+500 italic for emphasis) for headings; Jost for body
  (300 body, 400–500 UI). Fluid scale: `--fs-h1 clamp(56px,13vw,168px)`, `--fs-h2
  clamp(40px,7vw,88px)`, `--fs-h3 clamp(24px,3vw,32px)`, `--fs-lead`, body 17px. Kickers: 11–12px,
  0.32em tracking, uppercase, `--acc`.
- **Space & layout:** `.wrap` = `min(1240px, 100% - 2 × gutter)`; gutter 16px (phone) / 32px
  (≥768px); `--space-section clamp(88px,14vw,180px)`; header 64/72px; radius 18px (cards),
  999px (pills).
- **Easing:** `cubic-bezier(0.22, 1, 0.36, 1)` for arrivals; elastic/back only for physical
  settles (jars, tray, buttons).
- **Grain:** one inlined noise tile (`--grain`) on the hero and photo placeholders.

## Components and motion that exist (keep their behaviour)

- **Cloche intro** (first visit only, ~1.4s, CSS keyframes; skipped on repeat and reduced motion).
- **Hero:** headline split on the server, CSS rise-in at first paint; “remembered.” leans away from
  the mouse, follows tilt on phones, or runs a CSS wave.
- **Page transitions:** React `<ViewTransition>` + `<Link transitionTypes>` (`PageShell`,
  `TransitionLink`), 580ms, header anchored, taupe hairline.
- **Home:** courses served onto a platter (pinned), stations list, occasions marquee, “How it works”
  line, FAQ.
- **Stations:** pinned horizontal rail on desktop / washed stack on phones; Flip bar sheet; dessert
  cart builder with exact guest count.
- **Shared:** cart tray in the header (items arc in and stack), magnetic buttons (press-spring on
  touch), quiet desktop cursor (colour ring + tick in the builder, “View/Serve” labels), scroll
  reveals (`data-reveal`, `data-reveal-roll`) on every device.
- **Still to build** (chosen ideas): bowl sizes you can see (trays), surprise-package gift box,
  packing the order at checkout (opens WhatsApp on the same tap).

## Performance rules (phones first)

Measured baseline and fixes: commit `4d19f1c` (tags `perf-before` → `perf-after`).

- Animate **only `transform` and `opacity`**. No permanent `will-change`; GSAP promotes layers
  while animating.
- **No per-frame JavaScript on touch** at idle. Prefer CSS animations (compositor) for idle loops;
  pause anything off screen.
- The **first screen must not depend on JavaScript**: entrances that affect the LCP element are
  CSS that start at first paint; never hide the headline until hydration.
- Set up **below-the-fold animation lazily** (`useNearViewport`), except pins that change scroll
  length (they set up immediately to avoid jumps).
- Below-the-fold sections use `content-visibility: auto` + `contain-intrinsic-size`;
  `RevealScope` refreshes ScrollTrigger when one is first drawn.
- No backdrop blur on touch screens; no large blurred shadows on big shapes; no always-on
  animated layers behind content on phones (they force huge overlap layers).
- Lenis smooth scroll on fine-pointer desktops only; phones use native scroll.
- Register heavy GSAP plugins in the component that uses them; keep fonts to the weights used.
- Large background images count for LCP: inline small ones, keep big ones off the first screen.
- Check changes on a 4× CPU slowdown with touch emulation before calling them done.

## Taste Skill (`.claude/skills/design-taste-frontend`, guidance only)

Installed stripped: no hook, no scripts, no kit assets. Never run its scripts or “gate”.

**Use it for:** layout, typography, spacing and polish: equal left/right content edges, one
system (one button pair, one card style, one radius scale, one link look), clear heading
hierarchy, section rhythm, 44px tap targets, focus states, hover/press micro-interactions,
mobile collapse, copy hygiene for **new** wording (no filler words, buttons as verb + object).

**Our brief overrides it where they conflict:**

1. **Scroll animations and fade-ins are wanted:** scroll reveals, the pinned courses and station
   rail, the marquee, the drawing line. Taste Skill’s bans on scroll-linked motion and fade-ins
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
