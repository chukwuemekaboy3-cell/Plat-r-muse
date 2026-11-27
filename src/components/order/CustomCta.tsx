import { waLink } from "@/data/site";
import Magnetic from "../Magnetic";
import styles from "./Order.module.css";

/** "Want something custom?" + a WhatsApp button with a prefilled message. */
export default function CustomCta({ lead, cta, message }: { lead: string; cta: string; message: string }) {
  return (
    <section className={`wrap ${styles.custom}`}>
      <p className="lead" data-reveal>
        {lead}
      </p>
      <div data-reveal>
        <Magnetic>
          <a className="btn ghost" href={waLink(message)} target="_blank" rel="noopener">
            {cta}
          </a>
        </Magnetic>
      </div>
    </section>
  );
}
