import type { Metadata } from "next";
import { TRAYS_PAGE } from "@/data/content";
import RouteStub from "@/components/RouteStub";

export const metadata: Metadata = { title: "Trays & Bowls" };

export default function TraysPage() {
  return (
    <RouteStub
      kicker={TRAYS_PAGE.kicker}
      title={TRAYS_PAGE.title}
      lead={TRAYS_PAGE.lead}
      back={{ href: "/order", label: "← Order food" }}
    />
  );
}
