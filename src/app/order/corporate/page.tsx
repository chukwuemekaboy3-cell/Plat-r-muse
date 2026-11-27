import type { Metadata } from "next";
import { CORPORATE_PAGE } from "@/data/content";
import PageShell from "@/components/PageShell";
import OrderIntro from "@/components/order/OrderIntro";
import CorporateForm from "@/components/order/corporate/CorporateForm";

export const metadata: Metadata = { title: "Corporate Lunch Boxes" };

export default function CorporatePage() {
  return (
    <PageShell>
      <OrderIntro
        back={{ href: "/order", label: "← Order food" }}
        kicker={CORPORATE_PAGE.kicker}
        title={CORPORATE_PAGE.title}
        lead={CORPORATE_PAGE.lead}
      />
      <CorporateForm />
    </PageShell>
  );
}
