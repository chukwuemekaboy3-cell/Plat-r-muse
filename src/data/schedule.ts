// When food orders can be delivered or picked up (checkout step 1, /cart).
//
// PLACEHOLDERS: none of these values come from the legacy site. They need the client's approval
// before launch (listed under "Open decisions" in PRODUCT.md).

/** PLACEHOLDER: the earliest day is today + this many days. */
export const NOTICE_DAYS = 2;

/**
 * PLACEHOLDER: days of the week she delivers or opens for pickup (0 = Sunday … 6 = Saturday).
 * Every day for now, so no day she works is hidden; remove the days she doesn't.
 */
export const WORKING_DAYS: number[] = [0, 1, 2, 3, 4, 5, 6];

/** PLACEHOLDER: how many days ahead can be chosen (counting from today). */
export const BOOKING_WINDOW_DAYS = 28;

/** How many day chips show before "More days". */
export const DAYS_SHOWN_FIRST = 9;

/** PLACEHOLDER: time slots, used for both delivery (arrival) and pickup. `id` is stored. */
export const TIME_SLOTS = [
  { id: "10-12", label: "10am–12pm" },
  { id: "12-14", label: "12–2pm" },
  { id: "14-16", label: "2–4pm" },
  { id: "16-18", label: "4–6pm" },
] as const;

export type SlotId = (typeof TIME_SLOTS)[number]["id"];

export function slotLabel(id: string): string {
  return TIME_SLOTS.find((s) => s.id === id)?.label ?? "";
}

/** A day as stored: yyyy-mm-dd in the visitor's local time. */
export function dayKey(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** The days that can be chosen, from today + NOTICE_DAYS, working days only. */
export function availableDays(from: Date = new Date()): string[] {
  const days: string[] = [];
  for (let i = NOTICE_DAYS; i <= BOOKING_WINDOW_DAYS; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    if (WORKING_DAYS.includes(d.getDay())) days.push(dayKey(d));
  }
  return days;
}

/** "Thu 3 Dec" (no commas, no year), from a yyyy-mm-dd key. */
export function dayLabel(key: string): string {
  const [y, m, d] = key.split("-").map(Number);
  if (!y || !m || !d) return key;
  const date = new Date(y, m - 1, d);
  const parts = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return `${get("weekday")} ${get("day")} ${get("month")}`;
}
