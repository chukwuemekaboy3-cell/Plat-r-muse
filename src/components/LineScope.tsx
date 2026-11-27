import type { LineId } from "@/data/lines";

/**
 * Marks everything inside as belonging to one brand line (see src/data/lines.ts).
 * globals.css can remap the tokens for [data-line="…"], so components look right in each line
 * without changes. Used by a route folder's layout, so it stays put across that line's pages.
 */
export default function LineScope({ line, children }: { line: LineId; children: React.ReactNode }) {
  return <div data-line={line}>{children}</div>;
}
