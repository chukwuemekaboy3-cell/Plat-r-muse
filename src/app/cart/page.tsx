import type { Metadata } from "next";
import { CART_PAGE } from "@/data/content";
import RouteStub from "@/components/RouteStub";

export const metadata: Metadata = { title: "Cart & checkout" };

export default function CartPage() {
  return (
    <RouteStub
      kicker={CART_PAGE.kicker}
      title={CART_PAGE.title}
      back={{ href: "/order", label: CART_PAGE.back }}
    />
  );
}
