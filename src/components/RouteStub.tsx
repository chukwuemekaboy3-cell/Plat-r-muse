// TEMPORARY: placeholder body for routes not built yet, so page transitions can be tested.
// Each route replaces this with its real page in step 3.
import PageShell from "./PageShell";
import { TransitionLink } from "./TransitionLink";

type Props = {
  kicker: string;
  title: string;
  lead?: string;
  back?: { href: string; label: string };
  links?: { href: string; label: string }[];
};

export default function RouteStub({ kicker, title, lead, back, links = [] }: Props) {
  return (
    <PageShell>
      <section className="wrap" style={{ paddingBlock: "clamp(72px, 14vh, 160px)", minHeight: "80svh" }}>
        {back && (
          <TransitionLink
            href={back.href}
            back
            className="muted"
            style={{ display: "inline-block", marginBottom: 28, fontSize: 13, letterSpacing: "0.14em", textTransform: "uppercase" }}
          >
            {back.label}
          </TransitionLink>
        )}
        <p className="kicker">{kicker}</p>
        <h1 style={{ fontSize: "var(--fs-h2)", margin: "14px 0 22px" }}>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {links.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 40 }}>
            {links.map((l) => (
              <TransitionLink key={l.href} href={l.href} className="btn ghost sm">
                {l.label}
              </TransitionLink>
            ))}
          </div>
        )}
      </section>
    </PageShell>
  );
}
