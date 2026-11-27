"use client";

// Loaded only when the Day field is opened (next/dynamic in Cart.tsx), so it adds nothing to the
// cart page's first load. No library: a dialog with a month grid, following the WAI-ARIA
// date-picker dialog pattern.

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CHECKOUT as C } from "@/data/content";
import { availableDays, dayKey } from "@/data/schedule";
import { getLenis } from "../SmoothScroll";
import styles from "./Calendar.module.css";

const parse = (k: string) => {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (k: string, n: number) => {
  const d = parse(k);
  d.setDate(d.getDate() + n);
  return dayKey(d);
};
/** Same day next/previous month, clamped to that month's length (31 Jan + 1 month = 28/29 Feb). */
const addMonths = (k: string, n: number) => {
  const d = parse(k);
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(d.getDate(), last));
  return dayKey(target);
};
const monthOf = (k: string) => k.slice(0, 7); // "yyyy-mm"
/** Monday = 0 … Sunday = 6 */
const weekdayMon = (k: string) => (parse(k).getDay() + 6) % 7;

/** Must match the phone breakpoint in Calendar.module.css (bottom sheet below it). */
const SHEET_MQ = "(max-width: 639px)";

const fmtMonth = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const fmtLong = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });
// Weekday headings from a known Monday (1 Jan 2024).
const WEEKDAYS = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(2024, 0, 1 + i);
  return {
    short: new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(d).slice(0, 2),
    long: new Intl.DateTimeFormat("en-GB", { weekday: "long" }).format(d),
  };
});

type Props = {
  /** Chosen day (yyyy-mm-dd) or "" */
  value: string;
  onSelect: (day: string) => void;
  onClose: () => void;
};

/**
 * A small month calendar in a dialog. Days inside the notice period, outside the booking window
 * or on non-working days are greyed out and can't be chosen (src/data/schedule.ts).
 * Keyboard: arrows move a day/week, Home/End the start/end of the week, Page Up/Down a month,
 * Enter or Space chooses, Escape closes; Tab stays inside. Phones: a sheet from the bottom.
 */
export default function Calendar({ value, onSelect, onClose }: Props) {
  const days = useMemo(() => availableDays(), []);
  const open = useMemo(() => new Set(days), [days]);
  const first = days[0] ?? dayKey(new Date());
  const last = days[days.length - 1] ?? first;
  const clamp = (k: string) => (k < first ? first : k > last ? last : k);

  const [focus, setFocus] = useState(() => (value && open.has(value) ? value : first));
  const grid = useRef<HTMLTableElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  // Move DOM focus to the day only after keyboard moves (and on open), not after the month buttons.
  const focusDay = useRef(true);
  const titleId = useId();

  const layer = useRef<HTMLDivElement>(null);
  // Desktop popover position (viewport px). null = phone sheet, or not measured yet.
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const [sheet] = useState(() => window.matchMedia(SHEET_MQ).matches);

  useLayoutEffect(() => {
    // Phones (the bottom sheet): freeze the page behind it, native scroll and Lenis.
    if (sheet) {
      const html = document.documentElement;
      html.classList.add("sheet-open");
      getLenis()?.stop();
      return () => {
        html.classList.remove("sheet-open");
        getLenis()?.start();
      };
    }
    // Desktop popover, placed against the viewport (the checkout card is sticky, so scrolling
    // can't bring a popover hanging off it into view): below the Day field if it fits, else above
    // it, always between the header and the bottom of the screen. Re-placed on scroll / resize.
    const GAP = 8;
    const place = () => {
      const field = layer.current?.parentElement?.getBoundingClientRect();
      const box = dialog.current?.getBoundingClientRect();
      if (!field || !box) return;
      const minTop = (document.querySelector("header")?.getBoundingClientRect().bottom ?? 0) + GAP;
      const maxTop = window.innerHeight - box.height - GAP;
      let top = field.bottom + GAP;
      if (top > maxTop) top = field.top - box.height - GAP; // not enough room below: open upward
      top = Math.max(minTop, Math.min(top, maxTop)); // short window: keep it whole, under the header
      const left = Math.max(GAP, Math.min(field.left, window.innerWidth - box.width - GAP));
      setPos((p) => (p && p.top === top && p.left === left ? p : { top, left }));
    };
    place();
    let frame = 0;
    const onMove = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place); // at most once a frame, only while scrolling
    };
    window.addEventListener("scroll", onMove, { passive: true });
    window.addEventListener("resize", onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onMove);
      window.removeEventListener("resize", onMove);
    };
  }, [sheet]);

  // Focus the day once the popover is placed (a hidden element can't take focus).
  const placed = sheet || pos !== null;
  useEffect(() => {
    if (!placed || !focusDay.current) return;
    grid.current?.querySelector<HTMLButtonElement>(`[data-day="${focus}"]`)?.focus();
  }, [focus, placed]);

  const move = (k: string, viaKeyboard = true) => {
    focusDay.current = viaKeyboard;
    setFocus(clamp(k));
  };

  // The month grid around the focused day: leading blanks, then 1…n, Monday first.
  const month = monthOf(focus);
  const start = parse(`${month}-01`);
  const daysInMonth = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate();
  const cells: (string | null)[] = [
    ...Array.from({ length: weekdayMon(`${month}-01`) }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => `${month}-${String(i + 1).padStart(2, "0")}`),
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));

  const canPrev = monthOf(first) < month;
  const canNext = monthOf(last) > month;

  function onDayKey(e: React.KeyboardEvent<HTMLButtonElement>) {
    const steps: Record<string, () => string> = {
      ArrowLeft: () => addDays(focus, -1),
      ArrowRight: () => addDays(focus, 1),
      ArrowUp: () => addDays(focus, -7),
      ArrowDown: () => addDays(focus, 7),
      Home: () => addDays(focus, -weekdayMon(focus)),
      End: () => addDays(focus, 6 - weekdayMon(focus)),
      PageUp: () => addMonths(focus, -1),
      PageDown: () => addMonths(focus, 1),
    };
    const step = steps[e.key];
    if (!step) return;
    e.preventDefault();
    move(step());
  }

  function onDialogKey(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      onClose();
      return;
    }
    if (e.key !== "Tab") return;
    // Keep Tab inside: month buttons, the focused day, Close (phones only; hidden on desktop,
    // and a hidden button can't take focus, so only visible ones count).
    const items = [...dialog.current!.querySelectorAll<HTMLElement>("button:not(:disabled)")].filter(
      (b) => b.tabIndex >= 0 && b.getClientRects().length > 0,
    );
    const i = items.indexOf(document.activeElement as HTMLElement);
    const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : i === items.length - 1 ? 0 : i + 1;
    e.preventDefault();
    items[next]?.focus();
  }

  return (
    <div
      ref={layer}
      className={styles.layer}
      data-placed={sheet || pos ? true : undefined}
      style={sheet || !pos ? undefined : { top: pos.top, left: pos.left }}
    >
      <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />
      <div
        ref={dialog}
        role="dialog"
        aria-modal="true"
        aria-label={C.calendarLabel}
        className={styles.pop}
        onKeyDown={onDialogKey}
      >
        <div className={styles.head}>
          <button
            type="button"
            className={styles.nav}
            aria-label={C.prevMonth}
            disabled={!canPrev}
            onClick={() => move(addMonths(focus, -1), false)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <h3 id={titleId} className={styles.title} aria-live="polite">
            {fmtMonth.format(start)}
          </h3>
          <button
            type="button"
            className={styles.nav}
            aria-label={C.nextMonth}
            disabled={!canNext}
            onClick={() => move(addMonths(focus, 1), false)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>

        <table ref={grid} role="grid" aria-labelledby={titleId} className={styles.grid}>
          <thead>
            <tr>
              {WEEKDAYS.map((w) => (
                <th key={w.long} scope="col" abbr={w.long}>
                  {w.short}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week, wi) => (
              <tr key={wi}>
                {week.map((k, di) =>
                  k ? (
                    <td key={k}>
                      <button
                        type="button"
                        data-day={k}
                        className={styles.day}
                        tabIndex={k === focus ? 0 : -1}
                        aria-disabled={!open.has(k) || undefined}
                        aria-pressed={k === value}
                        aria-label={fmtLong.format(parse(k)) + (open.has(k) ? "" : `, ${C.unavailable}`)}
                        onClick={() => (open.has(k) ? onSelect(k) : move(k))}
                        onKeyDown={onDayKey}
                      >
                        {parse(k).getDate()}
                      </button>
                    </td>
                  ) : (
                    <td key={`b${wi}-${di}`} aria-hidden="true" />
                  ),
                )}
              </tr>
            ))}
          </tbody>
        </table>

        <div className={styles.foot}>
          <button type="button" className={styles.close} onClick={onClose}>
            {C.close}
          </button>
        </div>
      </div>
    </div>
  );
}
