"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { BARS, GUEST_LIMITS, TIERS } from "@/data/stations";
import { STATIONS_INTRO, STATION_BUILDER } from "@/data/content";
import { BOOKING_FORM_URL, waLink } from "@/data/site";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { Flip } from "gsap/Flip";

if (typeof window !== "undefined") gsap.registerPlugin(Flip);
import { money } from "@/lib/money";
import { quoteMessage, quoteStore, quoteTier, quoteTotal, useQuote } from "@/lib/stationQuote";
import styles from "./QuoteBuilder.module.css";

// Guest dots: one dot per 5 guests, up to 20 (a visual, not a count).
const GUESTS_PER_DOT = 5;
const MAX_DOTS = 20;
// Shelf slots in the cart's 320×260 drawing: four on the top shelf, three below.
const SLOTS = [
  { x: 72, y: 128 },
  { x: 128, y: 128 },
  { x: 184, y: 128 },
  { x: 240, y: 128 },
  { x: 100, y: 196 },
  { x: 156, y: 196 },
  { x: 212, y: 196 },
];
// When the cart has rolled off the stage, open the destination (ms after the tap).
const OPEN_AFTER_MS = 600;
const VIEW_W = 320;
const VIEW_H = 260;

/** Cart wobble + wheel turn (dir 1 = something added, -1 = removed). */
function jiggle(root: HTMLElement, dir = 1) {
  const cart = root.querySelector("[data-cart]");
  gsap
    .timeline()
    .to(cart, { rotation: 2.5 * dir, duration: 0.12, ease: "power2.out", overwrite: "auto" })
    .to(cart, { rotation: 0, duration: 0.7, ease: "elastic.out(1.2, 0.3)" });
  gsap.to(root.querySelectorAll("[data-wheel]"), { rotation: `+=${70 * dir}`, transformOrigin: "50% 50%", duration: 0.6, ease: "power2.out" });
}

const initials = (name: string) =>
  name
    .split(" ")
    .filter((w) => /^[A-Z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

/**
 * Build-your-station: enter the exact guest count (or tap a range) and pick the bars you want.
 * Each bar rolls onto the cart's shelves as a little jar in its colours, the cart jiggles, and
 * the estimate counts up/down. Above GUEST_LIMITS.max there's no price: a custom quote instead.
 * Sending rolls the cart off toward the booking form / WhatsApp.
 * Transform + opacity only; reduced motion: everything updates instantly.
 */
export default function QuoteBuilder() {
  const quote = useQuote();
  const tier = quoteTier(quote);
  const custom = tier === null;
  const total = quoteTotal(quote) ?? 0;
  const root = useRef<HTMLElement>(null);
  const totalEl = useRef<HTMLSpanElement>(null);
  const shown = useRef(total);
  const prevBars = useRef<string[]>(quote.bars);
  const flipState = useRef<Flip.FlipState | null>(null);
  const [status, setStatus] = useState("");
  const sending = useRef(false);
  // Text being typed in the guest field (null = not editing: show the stored number).
  const [draft, setDraft] = useState<string | null>(null);
  const [belowMin, setBelowMin] = useState(false);

  // Event handlers below only run on user input (never during render), so they read refs directly.
  const cart = () => root.current!.querySelector<HTMLElement>("[data-cart]")!;
  const wheels = () => root.current!.querySelectorAll<SVGGElement>("[data-wheel]");

  // Count the estimate up/down whenever the total changes.
  useLayoutEffect(() => {
    const el = totalEl.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.textContent = money(total);
      shown.current = total;
      return;
    }
    const o = { v: shown.current };
    const t = gsap.to(o, {
      v: total,
      duration: 0.7,
      ease: "power2.out",
      onUpdate: () => {
        shown.current = Math.round(o.v / 1000) * 1000;
        el.textContent = money(shown.current);
      },
      onComplete: () => {
        shown.current = total;
        el.textContent = money(total);
      },
    });
    return () => {
      t.kill();
    };
  }, [total]);

  // Jars: new ones roll in from the right; remaining ones glide to their new slots (Flip).
  useLayoutEffect(() => {
    const before = prevBars.current;
    prevBars.current = quote.bars;
    const st = flipState.current;
    flipState.current = null;
    const el = root.current;
    if (prefersReducedMotion() || !el) return;
    const added = quote.bars.filter((s) => !before.includes(s));
    // Not killed on re-render: a jar mid-roll must always finish rolling (they're short).
    if (st) Flip.from(st, { duration: 0.5, ease: "power2.inOut" });
    added.forEach((slug, k) => {
      const jar = el.querySelector(`[data-jar="${slug}"]`);
      if (!jar) return;
      gsap
        .timeline({ delay: k * 0.08 })
        .fromTo(jar, { x: 160, rotation: 300, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, duration: 0.65, ease: "power3.out" })
        .fromTo(jar, { y: -10 }, { y: 0, duration: 0.45, ease: "bounce.out" }, "-=0.25");
    });
    if (added.length) jiggle(el, 1);
  }, [quote.bars]);

  function toggle(slug: string) {
    const tokens = root.current!.querySelectorAll("[data-token]");
    const leaving = quote.bars.includes(slug);
    if (prefersReducedMotion()) return quoteStore.toggle(slug);
    if (!leaving) {
      flipState.current = tokens.length ? Flip.getState(tokens) : null;
      return quoteStore.toggle(slug);
    }
    // Roll the jar off the shelf first, then remove it; the rest slide over.
    const jar = root.current!.querySelector(`[data-jar="${slug}"]`);
    jiggle(root.current!, -1);
    gsap.to(jar, {
      x: -140,
      rotation: -280,
      opacity: 0,
      duration: 0.4,
      ease: "power2.in",
      onComplete: () => {
        const rest = [...tokens].filter((t) => t.getAttribute("data-token") !== slug);
        flipState.current = rest.length ? Flip.getState(rest) : null;
        quoteStore.toggle(slug);
      },
    });
  }

  const empty = quote.bars.length === 0;
  // A custom quote can be requested before choosing bars; a priced quote needs at least one.
  const blocked = empty && !custom;
  const message = quoteMessage(quote);

  function onGuestsInput(value: string) {
    const digits = value.replace(/[^0-9]/g, "").slice(0, 5);
    setDraft(digits);
    const n = parseInt(digits, 10);
    setBelowMin(Number.isFinite(n) && n < GUEST_LIMITS.min);
    // Update live while typing, but don't force the minimum until the field is left
    // (so typing "1" on the way to "15" isn't rewritten).
    if (n >= GUEST_LIMITS.min) quoteStore.setGuests(n);
  }

  function commitGuests() {
    const n = parseInt(draft ?? "", 10);
    if (Number.isFinite(n) && n < GUEST_LIMITS.min) quoteStore.setGuests(GUEST_LIMITS.min);
    else setBelowMin(false);
    setDraft(null); // empty or invalid: fall back to the last good number
  }

  function stepGuests(delta: number) {
    setDraft(null);
    setBelowMin(false);
    quoteStore.setGuests(quote.guests + delta);
  }

  function rollOff() {
    if (prefersReducedMotion()) return;
    gsap
      .timeline()
      // Off stage by 0.55s, just before the destination opens (OPEN_AFTER_MS).
      .to(wheels(), { rotation: "+=540", transformOrigin: "50% 50%", duration: 0.6, ease: "power2.in" }, 0)
      .to(cart(), { x: 280, opacity: 0, duration: 0.5, ease: "power2.in" }, 0.05)
      .set(cart(), { x: -260 })
      .to(cart(), { x: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, "+=0.5")
      .to(wheels(), { rotation: "+=300", transformOrigin: "50% 50%", duration: 0.8, ease: "power3.out" }, "<");
  }

  function send(kind: "form" | "wa", e: React.MouseEvent<HTMLAnchorElement>) {
    // Ctrl/Cmd/Shift/middle-click: let the browser do its own thing.
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (blocked) {
      e.preventDefault();
      setStatus(STATION_BUILDER.pickFirst);
      return;
    }
    if (kind === "form") {
      // Started inside the click so the clipboard permission comes from this tap.
      navigator.clipboard?.writeText(message).then(
        () => setStatus(STATION_BUILDER.copied),
        () => setStatus(""),
      );
    } else setStatus("");

    // Reduced motion: plain link behaviour, opens immediately.
    if (prefersReducedMotion()) return;

    // Previously the link opened its new tab on this same click, which hid this page at once:
    // hidden tabs get no animation frames, so the roll-off never showed. Now the cart rolls off
    // first and the destination opens once it has left (still within the click's user activation).
    e.preventDefault();
    if (sending.current) return;
    sending.current = true;
    const url = e.currentTarget.href;
    rollOff();
    window.setTimeout(() => {
      sending.current = false;
      const w = window.open(url, "_blank");
      if (w) w.opener = null;
      else window.location.assign(url); // popup blocked (e.g. strict Safari): same tab instead
    }, OPEN_AFTER_MS);
  }

  const dots = Math.min(MAX_DOTS, Math.ceil(quote.guests / GUESTS_PER_DOT));
  const barNames = quote.bars.map((s) => BARS.find((b) => b.slug === s)!.name).join(" · ");

  return (
    <section ref={root} className={styles.builder} aria-labelledby="builder-title">
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.controls}>
          <div data-reveal>
            <p className="kicker">{STATION_BUILDER.kicker}</p>
            <h2 id="builder-title" className={styles.title}>
              {STATION_BUILDER.title}
            </h2>
          </div>

          <fieldset className={styles.field} data-reveal>
            <legend className={styles.legend}>{STATION_BUILDER.guestsLabel}</legend>

            {/* Exact number, with big −/+ for thumbs. Text input + numeric keypad (no spinner quirks). */}
            <div className={styles.guests}>
              <button
                type="button"
                className={styles.step}
                aria-label={STATION_BUILDER.fewer}
                disabled={quote.guests <= GUEST_LIMITS.min}
                onClick={() => stepGuests(-1)}
              >
                −
              </button>
              <input
                className={styles.guestInput}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                aria-label={STATION_BUILDER.guestsInput}
                aria-describedby="guests-help"
                value={draft ?? String(quote.guests)}
                onChange={(e) => onGuestsInput(e.target.value)}
                onBlur={commitGuests}
                onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              />
              <button type="button" className={styles.step} aria-label={STATION_BUILDER.more} onClick={() => stepGuests(1)}>
                +
              </button>
            </div>
            <p id="guests-help" className={styles.guestHelp} aria-live="polite">
              {belowMin ? STATION_BUILDER.minHint(GUEST_LIMITS.min) : tier === null ? STATION_BUILDER.overMax(GUEST_LIMITS.max) : STATION_BUILDER.pricedAt(TIERS[tier].label)}
            </p>

            {/* Quick picks: set the top of each range. */}
            <div className={styles.tiers}>
              {TIERS.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  className={styles.tier}
                  aria-pressed={tier === i}
                  onClick={() => stepGuests(t.upTo - quote.guests)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className={styles.dots} aria-hidden="true">
              {Array.from({ length: MAX_DOTS }, (_, i) => (
                <i key={i} data-on={i < dots} style={{ "--i": i } as React.CSSProperties} />
              ))}
              <b className={styles.more} data-on={custom}>
                +
              </b>
            </div>
          </fieldset>

          <fieldset className={styles.field} data-reveal>
            <legend className={styles.legend}>{STATION_BUILDER.barsLabel}</legend>
            <div className={styles.chips}>
              {BARS.map((b) => {
                const on = quote.bars.includes(b.slug);
                return (
                  <button
                    key={b.slug}
                    type="button"
                    className={styles.chip}
                    aria-pressed={on}
                    data-cursor-swatch={`linear-gradient(135deg, ${b.colors[0]}, ${b.colors[1]})`}
                    data-cursor-on={on}
                    onClick={() => toggle(b.slug)}
                  >
                    <span className={styles.swatch} style={{ background: `linear-gradient(135deg, ${b.colors[0]}, ${b.colors[1]})` }} />
                    {b.name}
                    {tier !== null && <span className={styles.chipPrice}>{money(b.prices[tier])}</span>}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className={styles.stage} data-reveal>
          <div className={styles.cartBox} aria-hidden="true">
            {/* HTML wrapper so the jiggle / roll-off are plain compositor transforms. */}
            <div className={styles.cart} data-cart>
            <svg className={styles.cartSvg} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}>
              <g>
                {/* Canopy */}
                <path className={styles.canopy} d="M40 58 L160 20 L280 58 Z" />
                <path className={styles.scallop} d="M40 58 q15 18 30 0 q15 18 30 0 q15 18 30 0 q15 18 30 0 q15 18 30 0 q15 18 30 0 q15 18 30 0 q15 18 30 0" />
                <path className={styles.pole} d="M52 66 V214 M268 66 V214" />
                {/* Shelves */}
                <path className={styles.shelf} d="M44 130 H276" />
                <path className={styles.shelf} d="M44 198 H276" />
                <path className={styles.base} d="M36 214 H284" />
                {/* Wheels */}
                <g data-wheel>
                  <circle className={styles.wheel} cx="86" cy="236" r="18" />
                  <path className={styles.spoke} d="M86 218 V254 M68 236 H104" />
                </g>
                <g data-wheel>
                  <circle className={styles.wheel} cx="234" cy="236" r="18" />
                  <path className={styles.spoke} d="M234 218 V254 M216 236 H252" />
                </g>
              </g>
            </svg>
            {/* Jars sit on the shelves, positioned in the drawing's 320×260 space (as %). */}
            <div className={styles.jars}>
              {quote.bars.map((slug, i) => {
                const b = BARS.find((x) => x.slug === slug)!;
                const s = SLOTS[i];
                return (
                  <div
                    key={slug}
                    className={styles.token}
                    data-token={slug}
                    style={{ left: `${(s.x / VIEW_W) * 100}%`, top: `${(s.y / VIEW_H) * 100}%` }}
                  >
                    <div className={styles.jar} data-jar={slug} style={{ background: `linear-gradient(160deg, ${b.colors[0]}, ${b.colors[1]})` }}>
                      <span>{initials(b.name)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            </div>
          </div>

          <p className={styles.trayLabel}>{STATION_BUILDER.trayLabel}</p>
          <p className={styles.trayList} aria-live="polite">
            {empty ? STATION_BUILDER.emptyTray : barNames}
          </p>

          {custom ? (
            <p className={styles.custom} aria-live="polite">
              {STATION_BUILDER.customQuote}
            </p>
          ) : (
            <>
              <p className={styles.estimateLabel}>{STATION_BUILDER.estimateLabel}</p>
              <p className={styles.estimate} aria-live="polite">
                <span ref={totalEl}>{money(total)}</span>
              </p>
            </>
          )}
          <p className={styles.note}>{STATIONS_INTRO.bookingNote}</p>

          <div className={styles.actions}>
            <a
              className="btn"
              href={BOOKING_FORM_URL}
              target="_blank"
              rel="noopener"
              aria-disabled={blocked}
              onClick={(e) => send("form", e)}
            >
              {STATION_BUILDER.sendForm}
            </a>
            <a
              className="btn ghost"
              href={waLink(message)}
              target="_blank"
              rel="noopener"
              aria-disabled={blocked}
              onClick={(e) => send("wa", e)}
            >
              {STATION_BUILDER.sendWhatsApp}
            </a>
          </div>
          <p className={styles.status} role="status">
            {status}
          </p>
        </div>
      </div>
    </section>
  );
}
