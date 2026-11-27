import { CORPORATE_FORM } from "@/data/content";
import { WA_MESSAGES, waLink } from "@/data/site";
import { money } from "./money";

export type CorporateRequest = {
  headcount: number;
  /** Naira per person, or null if left blank. */
  budget: number | null;
  dietary: string;
  name: string;
  company: string;
};

/**
 * The legacy greeting ("…a quote for corporate lunch boxes."), then one line per answer.
 * Optional answers left blank are left out.
 */
export function corporateMessage(r: CorporateRequest): string {
  const m = CORPORATE_FORM.msg;
  const lines: [string, string][] = [
    [m.headcount, String(r.headcount)],
    [m.budget, r.budget ? money(r.budget) : ""],
    [m.dietary, r.dietary.trim()],
    [m.name, r.name.trim()],
    [m.company, r.company.trim()],
  ];
  return (
    WA_MESSAGES.corporate +
    "\n\n" +
    lines
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n")
  );
}

export function corporateLink(r: CorporateRequest): string {
  return waLink(corporateMessage(r));
}
