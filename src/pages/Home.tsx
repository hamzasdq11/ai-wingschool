import { Doors } from "../components/Doors";
import { FAQ } from "../components/FAQ";
import { Footer } from "../components/Footer";
import { Hero } from "../components/Hero";
import { LabsTeaser } from "../components/LabsTeaser";
import { Navbar } from "../components/Navbar";
import { StickyMobileCTA } from "../components/StickyMobileCTA";
import { TalkToUs } from "../components/TalkToUs";
import { HowAIWorks } from "../components/schools/HowAIWorks";
import { PAGE_META, usePageMeta } from "../lib/seo";

export function Home() {
  usePageMeta(PAGE_META.home);

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Navbar />
      <main>
        <Hero />
        <Doors />
        <LabsTeaser />
        <HowAIWorks />
        <FAQ />
        <TalkToUs />
      </main>
      <Footer />
      <StickyMobileCTA />
    </div>
  );
}
