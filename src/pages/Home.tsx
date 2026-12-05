import { Navbar } from "../components/Navbar";
import { Hero } from "../components/Hero";
import { Problem } from "../components/Problem";
import { WangQuote } from "../components/WangQuote";
import { FAQ } from "../components/FAQ";
import { Footer } from "../components/Footer";
import { StickyMobileCTA } from "../components/StickyMobileCTA";
import { Divider } from "../components/Divider";
import { LabsTeaser } from "../components/LabsTeaser";
import { ProgramArc } from "../components/schools/ProgramArc";
import { HowAIWorks } from "../components/schools/HowAIWorks";
import { EnrolCTA } from "../components/schools/EnrolCTA";
import { PAGE_META, usePageMeta } from "../lib/seo";

export function Home() {
  usePageMeta(PAGE_META.home);

  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <Navbar />
      <main>
        <Hero />
        <Divider />
        <Problem />
        <WangQuote />
        <Divider />
        <LabsTeaser />
        <Divider />
        <ProgramArc />
        <Divider />
        <HowAIWorks />
        <EnrolCTA />
        <Divider />
        <FAQ />
      </main>
      <Footer />
      <StickyMobileCTA />
    </div>
  );
}
