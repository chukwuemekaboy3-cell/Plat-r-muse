import { HERO } from "@/data/content";

// Temporary boot check — replaced when the home route is built.
export default function Home() {
  return (
    <main className="wrap" style={{ paddingBlock: "20vh" }}>
      <p className="kicker">{HERO.kicker}</p>
      <h1 style={{ fontSize: "var(--fs-h1)", marginTop: 18 }}>
        {HERO.headlineLead} <em style={{ color: "var(--btn)" }}>{HERO.headlineEm}</em>
      </h1>
    </main>
  );
}
