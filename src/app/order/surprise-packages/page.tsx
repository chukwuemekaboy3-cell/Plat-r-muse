import type { Metadata } from "next";
import { PACKAGES_PAGE } from "@/data/content";
import RouteStub from "@/components/RouteStub";

export const metadata: Metadata = { title: "Surprise Packages" };

export default function SurprisePackagesPage() {
  return (
    <RouteStub
      kicker={PACKAGES_PAGE.kicker}
      title={PACKAGES_PAGE.title}
      lead={PACKAGES_PAGE.lead}
      back={{ href: "/order", label: "← Order food" }}
    />
  );
}
