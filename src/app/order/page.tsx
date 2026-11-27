import type { Metadata } from "next";
import { ORDER_HUB } from "@/data/content";
import { WA_MESSAGES } from "@/data/site";
import PageShell from "@/components/PageShell";
import OrderIntro from "@/components/order/OrderIntro";
import SectionList from "@/components/order/SectionList";
import CustomCta from "@/components/order/CustomCta";

export const metadata: Metadata = { title: "Order food" };

export default function OrderPage() {
  return (
    <PageShell>
      <OrderIntro back={{ href: "/", label: "← Home" }} kicker={ORDER_HUB.kicker} title={ORDER_HUB.title} />
      <SectionList line="food" items={ORDER_HUB.items} label={ORDER_HUB.kicker} />
      <CustomCta lead={ORDER_HUB.customLead} cta={ORDER_HUB.customCta} message={WA_MESSAGES.customFood} />
    </PageShell>
  );
}
