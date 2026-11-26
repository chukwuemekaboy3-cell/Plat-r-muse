import type { Metadata } from "next";
import { ORDER_HUB } from "@/data/content";
import RouteStub from "@/components/RouteStub";

export const metadata: Metadata = { title: "Order food" };

export default function OrderPage() {
  return (
    <RouteStub
      kicker={ORDER_HUB.kicker}
      title={ORDER_HUB.title}
      back={{ href: "/", label: "← Home" }}
      links={ORDER_HUB.items.map((i) => ({ href: i.href, label: i.title }))}
    />
  );
}
