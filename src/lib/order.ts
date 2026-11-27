import { money } from "./money";
import { waLink } from "@/data/site";
import { CHECKOUT } from "@/data/content";
import type { CartLine } from "@/context/cartStore";

export type Method = "delivery" | "pickup";

export type Customer = {
  method: Method;
  /** yyyy-mm-dd (from <input type="date">) */
  date: string;
  /** hh:mm, 24h (from <input type="time">) */
  time: string;
  name: string;
  phone: string;
  address: string;
  notes: string;
};

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.price * l.qty, 0);
}

/** "Sat 13 Dec 2026, 2:00 pm" (Lagos date style). Falls back to the raw text if unparseable. */
export function formatWhen(date: string, time: string): string {
  const d = new Date(`${date}T${time || "00:00"}`);
  if (Number.isNaN(d.getTime())) return [date, time].filter(Boolean).join(" ");
  const day = new Intl.DateTimeFormat("en-NG", { weekday: "short", day: "numeric", month: "short", year: "numeric" }).format(d);
  if (!time) return day;
  const at = new Intl.DateTimeFormat("en-NG", { hour: "numeric", minute: "2-digit", hour12: true }).format(d);
  return `${day}, ${at}`;
}

/**
 * The legacy checkout message (#place), plus one line for delivery or pickup. The address line
 * appears for delivery only.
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
    `\nDate & time: ${formatWhen(c.date, c.time)}\nNotes: ${c.notes}`
  );
}

export function orderLink(lines: CartLine[], c: Customer): string {
  return waLink(buildOrderMessage(lines, c));
}
