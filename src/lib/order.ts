import { money } from "./money";
import { waLink } from "@/data/site";
import type { CartLine } from "@/context/cartStore";

export type Customer = { name: string; phone: string; address: string; date: string; notes: string };

export function cartTotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.price * l.qty, 0);
}

/** Exact message format from the legacy checkout (#place). */
export function buildOrderMessage(lines: CartLine[], c: Customer): string {
  return (
    "Hello Plat’r Muse, I’d like to place an order:\n\n" +
    lines.map((l) => `${l.qty} × ${l.name} (${l.detail}) = ${money(l.price * l.qty)}`).join("\n") +
    `\n\nTotal: ${money(cartTotal(lines))}` +
    `\n\nName: ${c.name}\nPhone: ${c.phone}\nDelivery address: ${c.address}\nDate & time: ${c.date}\nNotes: ${c.notes}`
  );
}

export function orderLink(lines: CartLine[], c: Customer): string {
  return waLink(buildOrderMessage(lines, c));
}
