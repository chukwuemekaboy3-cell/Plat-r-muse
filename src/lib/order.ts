import { money } from "./money";
import { waLink } from "@/data/site";
import { CHECKOUT } from "@/data/content";
import { dayLabel, slotLabel } from "@/data/schedule";
import type { CartLine } from "@/context/cartStore";

export type Method = "delivery" | "pickup";

export type Customer = {
  method: Method;
  /** Day, yyyy-mm-dd (one of availableDays() in src/data/schedule.ts) */
  date: string;
  /** Time slot id (TIME_SLOTS in src/data/schedule.ts) */
  time: string;
  name: string;
  phone: string;
  address: string;
  notes: string;
};

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.price * l.qty, 0);
}

/** [label, value] pairs for when: "Day: Thu 3 Dec", "Arrival time: 10am–12pm" (or "Pickup time").
 *  Shared by the review step and the WhatsApp message, so both say the same thing. */
export function whenLines(c: Pick<Customer, "method" | "date" | "time">): [string, string][] {
  return [
    [CHECKOUT.dayLabel, dayLabel(c.date)],
    [CHECKOUT.timeLabel[c.method], slotLabel(c.time)],
  ];
}

/**
 * The legacy checkout message (#place), plus one line for delivery or pickup. The address line
 * appears for delivery only; "Date & time" became the Day and Arrival/Pickup time lines.
 */
export function buildOrderMessage(lines: CartLine[], c: Customer): string {
  const method = c.method === "pickup" ? CHECKOUT.pickup : CHECKOUT.delivery;
  return (
    "Hello Plat’r Muse, I’d like to place an order:\n\n" +
    lines.map((l) => `${l.qty} × ${l.name} (${l.detail}) = ${money(l.price * l.qty)}`).join("\n") +
    `\n\nTotal: ${money(cartTotal(lines))}` +
    `\n\nName: ${c.name}\nPhone: ${c.phone}` +
    `\n${CHECKOUT.msgMethod}: ${method}` +
    (c.method === "delivery" ? `\nDelivery address: ${c.address}` : "") +
    whenLines(c).map(([k, v]) => `\n${k}: ${v}`).join("") +
    `\nNotes: ${c.notes}`
  );
}

export function orderLink(lines: CartLine[], c: Customer): string {
  return waLink(buildOrderMessage(lines, c));
}
