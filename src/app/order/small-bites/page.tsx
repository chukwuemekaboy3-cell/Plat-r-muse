import type { Metadata } from "next";
import { BITES_PAGE } from "@/data/content";
import { BITES_OCCASIONS } from "@/data/bites";
import { WA_MESSAGES } from "@/data/site";
import PageShell from "@/components/PageShell";
import OrderIntro from "@/components/order/OrderIntro";
import CustomCta from "@/components/order/CustomCta";
import BitesMenu from "@/components/order/bites/BitesMenu";
import styles from "@/components/order/bites/Bites.module.css";

export const metadata: Metadata = { title: "Small Bites" };

export default function SmallBitesPage() {
  return (
    <PageShell>
      <OrderIntro
        back={{ href: "/order", label: "← Order food" }}
        kicker={BITES_PAGE.kicker}
        title={BITES_PAGE.title}
        lead={BITES_PAGE.lead}
      />
      <div className={`wrap ${styles.perfect}`}>
        <p className="kicker">{BITES_PAGE.perfectFor}</p>
        <ul className={styles.chips}>
          {BITES_OCCASIONS.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </div>
      <BitesMenu />
      <CustomCta lead={BITES_PAGE.customLead} cta={BITES_PAGE.customCta} message={WA_MESSAGES.customBites} />
    </PageShell>
  );
}
