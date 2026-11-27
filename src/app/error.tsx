"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { ERROR_PAGES as E } from "@/data/content";
import ErrorScreen from "@/components/ErrorScreen";

/** A page failed while the header and footer still work: try the page again, or reload. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorScreen kicker={E.errorKicker} title={E.errorTitle} lead={E.errorLead}>
      <button type="button" className="btn" onClick={() => retry()}>
        {E.retry}
      </button>
      <button type="button" className="btn ghost" onClick={() => window.location.reload()}>
        {E.reload}
      </button>
    </ErrorScreen>
  );
}
