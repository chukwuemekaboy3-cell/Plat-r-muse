import PageShell from "@/components/PageShell";
import Hero from "@/components/home/Hero";
import Courses from "@/components/home/Courses";
import Occasions from "@/components/home/Occasions";
import HowItWorks from "@/components/home/HowItWorks";
import { Faq, FinalCta, Kitchen, StationsTeaser } from "@/components/home/Sections";

export default function Home() {
  return (
    <PageShell>
      <Hero />
      <Courses />
      <StationsTeaser />
      <Occasions />
      <Kitchen />
      <HowItWorks />
      <Faq />
      <FinalCta />
    </PageShell>
  );
}
