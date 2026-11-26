import type { Metadata } from "next";
import { STATIONS_INTRO } from "@/data/content";
import RouteStub from "@/components/RouteStub";

export const metadata: Metadata = { title: "Stations" };

export default function StationsPage() {
  return (
    <RouteStub
      kicker={STATIONS_INTRO.kicker}
      title={STATIONS_INTRO.title}
      lead={STATIONS_INTRO.lead}
      back={{ href: "/", label: "← Home" }}
      links={[{ href: "/order", label: "Order food" }]}
    />
  );
}
