import EmptyPlate from "./EmptyPlate";
import styles from "./ErrorScreen.module.css";

type Props = { kicker: string; title: string; lead: string; children: React.ReactNode };

/** 404 and error pages: an empty plate, a big serif line, two actions. Cream page, olive ink. */
export default function ErrorScreen({ kicker, title, lead, children }: Props) {
  return (
    <section className={`wrap ${styles.screen}`}>
      <EmptyPlate />
      <p className="kicker">{kicker}</p>
      <h1 className={styles.title}>{title}</h1>
      <p className="lead">{lead}</p>
      <div className={styles.actions}>{children}</div>
    </section>
  );
}
