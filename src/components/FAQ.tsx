import { useState } from "react";

import { Reveal } from "./Reveal";
import { WHATSAPP_URL } from "../lib/contact";

const faqs = [
  {
    q: "Do I need to know coding?",
    a: "No. The free labs are drag-and-drop blocks, so there's no typing and nothing to install. The AI Builder Program starts from zero too. Technical confidence grows by making things, not by intimidation.",
  },
  {
    q: "How much does it cost?",
    a: "The coding labs are free and always will be, with no sign-up. The AI Builder Program is a paid program; the fee and the available scholarships are shared directly with parents on the mentor call, before anything is due.",
  },
  {
    q: "Will this clash with school and tuitions?",
    a: "The labs take about ten minutes each and you can open them whenever you like. The Builder Program is four weeks of live online sessions, scheduled to fit around school and tuitions.",
  },
  {
    q: "Can we try it before we pay for anything?",
    a: "Yes, and we'd rather you did. Start with the three free labs: they're the real thing, not a demo. If your child enjoys them, book a 20-minute call with a mentor and we'll talk through whether the Builder Program is a fit.",
  },
  {
    q: "Who actually teaches?",
    a: "Mentors are graduates of IIT Madras, IIT Ropar, IIM Bangalore, and IIM Ranchi, most with industry experience at AI-first startups.",
  },
  {
    q: "What does a student walk away with?",
    a: "A real AI project they built themselves, the experience of presenting it on stage at Flagship Expo Day before industry experts and IIT/IIM alumni, and a project-completion certificate collected on that stage.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="section-shell relative z-10">
      <div className="mx-auto max-w-4xl">
        <Reveal className="mb-14 text-center">
          <p className="section-kicker mb-4">Questions students and parents ask</p>
          <h2 className="section-heading">
            Frequently Asked Questions.
          </h2>
        </Reveal>

        <Reveal delay={80} className="flex flex-col gap-4">
          {faqs.map((faq, i) => (
            <div
              key={faq.q}
              className="ui-card rounded-[1.5rem] px-6 py-5"
            >
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="flex w-full cursor-pointer items-start justify-between gap-4 bg-transparent p-0 text-left"
                style={{ border: "none" }}
              >
                <span
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "1rem",
                    lineHeight: 1.45,
                    color: "#0a0a0a",
                  }}
                >
                  {faq.q}
                </span>
                <span
                  className="shrink-0"
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: "1.35rem",
                    color: "#1335b8",
                    transform:
                      openIndex === i ? "rotate(45deg)" : "rotate(0deg)",
                    transition: "transform 0.2s ease",
                  }}
                >
                  +
                </span>
              </button>

              <div
                className="overflow-hidden"
                style={{
                  maxHeight: openIndex === i ? "320px" : "0px",
                  opacity: openIndex === i ? 1 : 0,
                  transition: "max-height 0.3s ease, opacity 0.2s ease",
                }}
              >
                <p className="ui-body-sm pt-4 pr-8">{faq.a}</p>
              </div>
            </div>
          ))}
        </Reveal>

        <Reveal
          delay={120}
          className="mt-10 flex flex-col items-center gap-3 text-center"
        >
          <p className="ui-body-sm">Still have a question?</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noreferrer"
              className="ui-button-secondary"
            >
              WhatsApp us · 2-min reply
            </a>
            <a href="/#book" className="ui-button">
              Talk to a Mentor →
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
