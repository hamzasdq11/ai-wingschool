import { Accordion } from "../components/Accordion";
import { Footer } from "../components/Footer";
import { LiveDemo } from "../components/LiveDemo";
import { Navbar } from "../components/Navbar";
import { Reveal } from "../components/Reveal";
import { SkyHero } from "../components/SkyHero";
import { StickyMobileCTA } from "../components/StickyMobileCTA";
import { WangQuote } from "../components/WangQuote";
import { WeekendForm } from "../components/WeekendForm";
import { WHATSAPP_URL } from "../lib/contact";
import { WEEKEND_FAQS } from "../lib/faqs";
import { WEEKEND, rupees } from "../lib/offers";
import { useSchoolLink } from "../lib/schoolLink";
import { PAGE_META, usePageMeta } from "../lib/seo";
import { TEACHER_INTRO, TRACK_RECORD } from "../lib/team";

const DAYS = [
  {
    day: "Saturday",
    name: "Teach it",
    steps: [
      ["Fool a machine", "Break a working AI in five minutes, then work out why it broke."],
      ["Pick a problem", "Something small and real: at home, at school, on your street."],
      ["Collect examples", "This is the part that makes an AI good or bad. We do it properly."],
      ["Train version one", "It'll be wrong a lot. Swap with a partner and write down every mistake."],
    ],
  },
  {
    day: "Sunday",
    name: "Launch it",
    steps: [
      ["Fix what's wrong", "Fairer data, better examples, and an AI that can say “I don't know”."],
      ["Make it an app", "A name, a look, answers in your own words."],
      ["Publish", "It gets a link that opens on any phone."],
      ["Show the family", "Each student demos in a small group. Parents and grandparents are invited."],
    ],
  },
];

const IDEAS = [
  "A canteen bot that knows Thursday's menu",
  "Which bin does this go in?",
  "Is this message a scam?",
  "A checker for Hindi letters",
  "Leaf reader for a science project",
  "Answers for new students at school",
  "Cricket signals, explained",
  "A quiz that marks your drawings",
];

export function Weekend() {
  usePageMeta(PAGE_META.weekend);
  const { group, time, price } = useSchoolLink();
  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <Navbar />
      <main>
        <SkyHero
          kicker={`${WEEKEND.classes}. Live online, Saturday and Sunday.`}
          title={
            <>
              This weekend, your child builds an <em className="display-script">AI app.</em>
            </>
          }
          aside={
            <div>
              <LiveDemo starter="bin-buddy" />
              <p className="mt-4 text-center text-[0.9rem] leading-relaxed text-[#1a2a5e] lg:text-white">
                Go on, ask it. It learned from 17 examples, the same way your child&apos;s app will.
              </p>
            </div>
          }
        >
          <p className="mt-6 max-w-xl text-[1.1rem] leading-relaxed text-white/90">
            They choose a problem, teach a machine to solve it, test it until it stops getting things wrong, and send you a
            link to an app that works on your phone.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#book" className="ui-button sky-button">
              Book a seat, {rupees(price)}
            </a>
            <a href="/labs/studio" className="ui-button-secondary sky-ghost">
              Try the tool free
            </a>
          </div>
          <p className="mt-6 text-[0.95rem] text-white/80">
            {group ? `For students of ${group}, ${time} on both days.` : `Saturday and Sunday, ${time}. ${WEEKEND.seats} seats each weekend.`}
          </p>
        </SkyHero>

        <section className="section-shell" style={{ paddingTop: "4rem" }}>
          <Reveal className="section-copy mb-12">
            <h2 className="section-heading">
              Two days, one <em>working app.</em>
            </h2>
          </Reveal>
          <div className="grid gap-5 lg:grid-cols-2">
            {DAYS.map((d, i) => (
              <Reveal key={d.day} delay={i * 90} className="ui-card p-6 sm:p-9">
                <p className="text-[0.95rem] text-[#1335b8]">{d.day}</p>
                <h3 className="ui-h2 mt-1" style={{ fontSize: "clamp(1.8rem, 3.2vw, 2.4rem)" }}>
                  {d.name}
                </h3>
                <ul className="mt-6 flex flex-col">
                  {d.steps.map(([title, text]) => (
                    <li key={title} className="border-t border-black/8 py-4">
                      <p className="text-[1.08rem] tracking-[-0.01em] text-[#0a0a0a]">{title}</p>
                      <p className="ui-body-sm mt-1" style={{ fontSize: "0.95rem" }}>
                        {text}
                      </p>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </section>

        <WangQuote />

        <section className="section-shell">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <Reveal>
              <h2 className="section-heading">
                Small ideas <em>welcome.</em>
              </h2>
              <p className="section-body mt-6 max-w-md">
                The best first projects solve something nobody else would bother with. A few that would work well in a weekend:
              </p>
            </Reveal>
            <Reveal delay={80}>
              <ul className="grid sm:grid-cols-2 sm:gap-x-10">
                {IDEAS.map((idea) => (
                  <li key={idea} className="border-b border-black/10 py-4 text-[1.1rem] leading-snug tracking-[-0.015em] text-[#0a0a0a]">
                    {idea}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        <section style={{ background: "#05081C" }}>
          <div className="section-shell text-white" style={{ paddingTop: "5.5rem", paddingBottom: "5.5rem" }}>
            <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-20">
              <Reveal>
                <h2 className="section-heading" style={{ color: "#fff" }}>
                  What stays with <em style={{ color: "#fff" }}>them.</em>
                </h2>
                <p className="mt-6 max-w-md text-[1rem] leading-[1.7] text-white/70">
                  Apps will change. Knowing how a machine learns, and when not to trust it, won&apos;t go out of date.
                </p>
              </Reveal>
              <Reveal delay={90}>
                <ul className="flex flex-col">
                  {[
                    ["Their own app", "With its own link, to share, improve or rebuild whenever they like."],
                    ["A certificate", "With their name, what they built and a code that opens it."],
                    ["A better question", "Not “is AI clever?” but “what was it taught, and who did they leave out?”"],
                  ].map(([title, text]) => (
                    <li key={title} className="border-t border-white/14 py-5 first:border-t-0 first:pt-0">
                      <p className="text-[1.3rem] tracking-[-0.02em]">{title}</p>
                      <p className="mt-1.5 text-[1rem] leading-relaxed text-white/70">{text}</p>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        <section id="book" className="section-shell">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="section-heading">
                Book a <em>weekend.</em>
              </h2>
              <p className="mt-6 text-[2.6rem] leading-none tracking-[-0.04em] text-[#0a0a0a]" style={{ fontFamily: "var(--font-display)" }}>
                {rupees(price)}
                <span className="ml-2 text-[1rem] tracking-normal text-[#6a6a6a]">per child, both days</span>
              </p>
              <p className="mt-2 text-[1rem] text-[#4a4a4a]">
                {group
                  ? `The price for families at ${group}.`
                  : `${rupees(WEEKEND.groupPrice)} each when two or more book together. Siblings, cousins, best friends.`}
              </p>
              <ul className="mt-7 flex flex-col gap-3 text-[0.98rem] leading-relaxed text-[#3a3a3a]">
                <li>Full refund if you cancel before the weekend starts.</li>
                <li>Not for them after Saturday? Tell us that evening and we refund it all.</li>
                <li>
                  Taught live by {TEACHER_INTRO}, with a team of student mentors. {TRACK_RECORD}
                </li>
              </ul>
              <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="mt-7 inline-block text-[0.98rem] text-[#1335b8] underline underline-offset-4">
                Ask us anything on WhatsApp
              </a>
            </div>
            <WeekendForm />
          </div>
        </section>

        <section id="faq" className="section-shell" style={{ paddingTop: 0 }}>
          <div className="mx-auto max-w-3xl">
            <h2 className="section-heading mb-10 text-center" style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>
              Parents ask us
            </h2>
            <Accordion items={WEEKEND_FAQS} />
          </div>
        </section>
      </main>
      <Footer />
      <StickyMobileCTA label={`Book a seat, ${rupees(price)}`} href="#book" />
    </div>
  );
}
