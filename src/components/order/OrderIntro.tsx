import { TransitionLink } from "../TransitionLink";
import styles from "./Order.module.css";

type Props = {
  back: { href: string; label: string };
  kicker: string;
  title: string;
  lead?: string;
};

/**
 * Opening of every ordering page: back link, kicker, big title, lead.
 * Server-rendered and visible at first paint (the title is the LCP element; never hidden).
 */
export default function OrderIntro({ back, kicker, title, lead }: Props) {
  return (
    <header className={`wrap ${styles.intro}`}>
      <TransitionLink href={back.href} back className={styles.back}>
        {back.label}
      </TransitionLink>
      <p className="kicker">{kicker}</p>
      <h1 className={styles.title}>{title}</h1>
      {lead && <p className="lead">{lead}</p>}
    </header>
  );
}
