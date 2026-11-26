import { HERO } from "@/data/content";
import RouteStub from "@/components/RouteStub";

// Temporary home — replaced by the real home page in step 3.
export default function Home() {
  return (
    <RouteStub
      kicker={HERO.kicker}
      title={`${HERO.headlineLead} ${HERO.headlineEm}`}
      lead={HERO.sub}
      links={[
        { href: "/stations", label: "Stations" },
        { href: "/order", label: "Order food" },
        { href: "/cart", label: "Cart" },
      ]}
    />
  );
}
