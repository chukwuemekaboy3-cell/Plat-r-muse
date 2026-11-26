import type { Metadata } from "next";
import { BITES_PAGE } from "@/data/content";
import RouteStub from "@/components/RouteStub";

export const metadata: Metadata = { title: "Small Bites" };

export default function SmallBitesPage() {
  return (
    <RouteStub
      kicker={BITES_PAGE.kicker}
      title={BITES_PAGE.title}
      lead={BITES_PAGE.lead}
      back={{ href: "/order", label: "← Order food" }}
    />
  );
}
