import type { Metadata } from "next";
import { CORPORATE_PAGE } from "@/data/content";
import RouteStub from "@/components/RouteStub";

export const metadata: Metadata = { title: "Corporate Lunch Boxes" };

export default function CorporatePage() {
  return (
    <RouteStub
      kicker={CORPORATE_PAGE.kicker}
      title={CORPORATE_PAGE.title}
      lead={CORPORATE_PAGE.lead}
      back={{ href: "/order", label: "← Order food" }}
    />
  );
}
