import { SAMPLE_BANNER, SAMPLE_PRICES } from "@/data/site";

export default function SampleBanner() {
  if (!SAMPLE_PRICES) return null;
  return (
    <div
      role="note"
      style={{ background: "var(--banner)", color: "var(--btn)", textAlign: "center", fontSize: 13, padding: "8px 16px" }}
    >
      {SAMPLE_BANNER}
    </div>
  );
}
