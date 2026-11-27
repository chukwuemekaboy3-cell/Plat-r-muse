import type { Metadata } from "next";
import { CART_PAGE } from "@/data/content";
import PageShell from "@/components/PageShell";
import OrderIntro from "@/components/order/OrderIntro";
import Cart from "@/components/cart/Cart";

export const metadata: Metadata = { title: "Cart & checkout" };

// Shared by every brand line (not inside a LineScope): one cart, one WhatsApp checkout.
export default function CartPage() {
  return (
    <PageShell>
      <OrderIntro back={{ href: "/order", label: CART_PAGE.back }} kicker={CART_PAGE.kicker} title={CART_PAGE.title} />
      <Cart />
    </PageShell>
  );
}
