import { Accordion } from "./Accordion";
import { Reveal } from "./Reveal";
import { HOME_FAQS } from "../lib/faqs";

export function FAQ() {
  return (
    <section id="faq" className="section-shell relative z-10">
      <div className="mx-auto max-w-3xl">
        <Reveal className="mb-12 text-center">
          <h2 className="section-heading">Good questions.</h2>
        </Reveal>
        <Reveal delay={80}>
          <Accordion items={HOME_FAQS} />
        </Reveal>
      </div>
    </section>
  );
}
