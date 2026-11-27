import type { Metadata } from "next";
import { ERROR_PAGES as E } from "@/data/content";
import PageShell from "@/components/PageShell";
import ErrorScreen from "@/components/ErrorScreen";
import { TransitionLink } from "@/components/TransitionLink";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PageShell>
      <ErrorScreen kicker={E.notFoundKicker} title={E.notFoundTitle} lead={E.notFoundLead}>
        <TransitionLink href="/" className="btn">
          {E.home}
        </TransitionLink>
        <TransitionLink href="/order" className="btn ghost">
          {E.order}
        </TransitionLink>
      </ErrorScreen>
    </PageShell>
  );
}
