import type { Metadata } from "next";
import { TRAYS_PAGE } from "@/data/content";
import { WA_MESSAGES } from "@/data/site";
import PageShell from "@/components/PageShell";
import OrderIntro from "@/components/order/OrderIntro";
import CustomCta from "@/components/order/CustomCta";
import TraysMenu from "@/components/order/trays/TraysMenu";

export const metadata: Metadata = { title: "Trays & Bowls" };

export default function TraysPage() {
  return (
    <PageShell>
      <OrderIntro
        back={{ href: "/order", label: "← Order food" }}
        kicker={TRAYS_PAGE.kicker}
        title={TRAYS_PAGE.title}
        lead={TRAYS_PAGE.lead}
      />
      <TraysMenu />
      <CustomCta lead={TRAYS_PAGE.customLead} cta={TRAYS_PAGE.customCta} message={WA_MESSAGES.customBowl} />
    </PageShell>
  );
}
