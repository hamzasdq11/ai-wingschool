import { Link } from "react-router-dom";
import { Accordion } from "../components/Accordion";
import { Footer } from "../components/Footer";
import { LiveDemo } from "../components/LiveDemo";
import { Navbar } from "../components/Navbar";
import { Reveal } from "../components/Reveal";
import { SchoolForm } from "../components/SchoolForm";
import { SkyHero } from "../components/SkyHero";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL } from "../lib/contact";
import { SCHOOL_FAQS } from "../lib/faqs";
import { SCHOOL, WEEKEND, rupees } from "../lib/offers";
import { PAGE_META, usePageMeta } from "../lib/seo";
import { TEACHER_INTRO } from "../lib/team";

const CIRCULAR = "https://cbseacademic.nic.in/web_material/Circulars/2026/15_Circular_2026.pdf";
const CURRICULUM = "https://cbseacademic.nic.in/web_material/CurriculumMain27/CTAI_Pri_2026-27.pdf";

const OFFERS = [
  {
    name: "School weekend",
    price: 0,
    unit: `for the school. Parents pay ${rupees(WEEKEND.groupPrice)} per student`,
    line: "Saturday and Sunday afternoon, live online, just for your students",
    points: [
      "Classes 6 to 12, from 25 students",
      "Every student publishes an AI app their family can open",
      "We write the note to parents and handle bookings, payments and questions",
      `With ${SCHOOL.freeTrainingFrom} or more students, the teacher session is free`,
    ],
  },
  {
    name: "Teacher session",
    price: SCHOOL.teacherSession,
    unit: "per school",
    line: "3 hours, live online, up to 60 teachers",
    points: [
      "Every teacher trains and breaks an AI model",
      "Six lesson plans for Classes 6, 7 and 8, ready to run",
      "Agenda, attendance sheet and certificates for your training file",
      "A follow-up call two weeks later, once lessons have been taught",
    ],
  },
  {
    name: "AI Build Day",
    price: SCHOOL.buildDay,
    unit: "up to 60 students",
    line: "Half a day for Classes 6 to 9, in your computer lab",
    points: [
      "Every pair of students builds and publishes a working AI app",
      "In person in Kanpur, Lucknow and Ranchi, live online elsewhere",
      "Certificates, and a page of links to every app for parents",
      `${rupees(SCHOOL.extraStudent)} for each student over 60`,
    ],
  },
  {
    name: "Session and Build Day",
    price: SCHOOL.both,
    unit: "per school",
    line: "Teachers first, then students",
    points: [
      "Teachers learn it, then see it work with their own classes",
      "Your teachers run part of the Build Day with us beside them",
      `Saves ${rupees(SCHOOL.teacherSession + SCHOOL.buildDay - SCHOOL.both)}`,
    ],
  },
];

const LESSONS = [
  {
    grade: "Class 6",
    asks: "AI and automation, patterns in data",
    lessons: [
      ["Rules or examples?", "Students write rules for a spam filter, then teach one with examples, and compare."],
      ["What does a machine see?", "They draw a triangle and look at the 256 squares the computer gets instead."],
    ],
  },
  {
    grade: "Class 7",
    asks: "Classification with a small dataset, bias",
    lessons: [
      ["Teach it to read a smile", "Collect, label, train, test. The whole cycle in one period."],
      ["The unfair critic", "An AI that loves every film. Students find out why, then make it fair."],
    ],
  },
  {
    grade: "Class 8",
    asks: "Define, collect, test, improve",
    lessons: [
      ["A chatbot for our school", "Two periods to build a helper that answers real questions."],
      ["Break it, fix it", "Teams swap chatbots, record every failure, and improve their own."],
    ],
  },
];

export function Schools() {
  usePageMeta(PAGE_META.schools);
  return (
    <div className="min-h-screen">
      <Navbar cta={{ label: "Ask for a date", href: "#ask" }} />
      <main>
        <SkyHero
          kicker="For principals and coordinators"
          title={
            <>
              AI lessons your teachers can run <em className="display-script">on Monday.</em>
            </>
          }
        >
          <p className="mt-6 max-w-xl text-[1.1rem] leading-relaxed text-white/90">
            CBSE&apos;s Computational Thinking and AI curriculum has reached Classes 3 to 8. We train your teachers in one
            live session, hand them lessons that work in any computer lab, and get your students building.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#ask" className="ui-button sky-button">
              Ask for a date
            </a>
            <a href="#try" className="ui-button-secondary sky-ghost">
              Try a lesson now
            </a>
          </div>
          <p className="mt-6 text-[0.95rem] text-white/80">
            Start with a weekend for your students, at no cost to the school.
          </p>
        </SkyHero>

        <section className="section-shell" style={{ paddingTop: "4rem" }}>
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
            <Reveal>
              <h2 className="section-heading">
                What the curriculum <em>asks for.</em>
              </h2>
            </Reveal>
            <Reveal delay={80}>
              <ul className="flex flex-col">
                {[
                  <>
                    CBSE introduced the curriculum for Classes III to VIII from the 2026&ndash;27 session and{" "}
                    <a href={CIRCULAR} target="_blank" rel="noreferrer" className="text-[#1335b8] underline underline-offset-4">
                      advised all schools to take steps to implement it
                    </a>
                    .
                  </>,
                  <>
                    Classes 6 to 8 get 100 hours a year, 20 of them for AI.{" "}
                    <a href={CURRICULUM} target="_blank" rel="noreferrer" className="text-[#1335b8] underline underline-offset-4">
                      Read the curriculum
                    </a>
                    .
                  </>,
                  <>By Class 8, students should have hands-on experience with no-code AI tools: image classifiers, chatbots, prediction apps.</>,
                  <>The AI hours fall to computer teachers, and the subject is as new to them as it is to their students.</>,
                ].map((point, i) => (
                  <li key={i} className="border-t border-black/10 py-5 text-[1.12rem] leading-relaxed tracking-[-0.01em] text-[#1a1a1a]">
                    {point}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </section>

        <section id="try" style={{ background: "#e9e5d8" }}>
          <div className="section-shell">
            <div className="grid gap-12 lg:grid-cols-[1.05fr_minmax(340px,0.75fr)] lg:items-center lg:gap-20">
              <Reveal>
                <p className="mb-4 text-[0.95rem] text-[#1335b8]">Two minutes, no sign-up</p>
                <h2 className="section-heading">
                  Meet a film critic who loves <em>everything.</em>
                </h2>
                <p className="section-body mt-6 max-w-lg" style={{ fontSize: "1.06rem" }}>
                  Type a bad review. Try &ldquo;I hated the ending&rdquo;. It thinks you had a wonderful time.
                </p>
                <p className="section-body mt-4 max-w-lg" style={{ fontSize: "1.06rem" }}>
                  Nobody programmed it to be nice. It learned from twelve good reviews and three bad ones, so it leans. A
                  Class 7 student who finds that out, then fixes it, has understood bias in AI better than any definition
                  could teach it.
                </p>
                <Link to="/labs/studio?start=unfair-critic" className="ui-button mt-8">
                  Open it and make it fair
                </Link>
              </Reveal>
              <Reveal delay={90}>
                <LiveDemo starter="unfair-critic" />
              </Reveal>
            </div>
          </div>
        </section>

        <section className="section-shell">
          <Reveal className="section-copy mb-12">
            <h2 className="section-heading">
              Six lessons, <em>ready to teach.</em>
            </h2>
            <p className="section-body mt-6">
              Each fits a normal period, needs only a browser, and comes with what to say, where students get stuck, and how
              to assess it.
            </p>
            <a href="/lessons/the-unfair-critic.pdf" target="_blank" rel="noreferrer" className="ui-button-secondary mt-7">
              Take one free (PDF)
            </a>
          </Reveal>
          <div className="grid gap-5 lg:grid-cols-3">
            {LESSONS.map((l, i) => (
              <Reveal key={l.grade} delay={i * 80} className="ui-card p-6 sm:p-8">
                <h3 className="ui-h2" style={{ fontSize: "1.9rem" }}>
                  {l.grade}
                </h3>
                <p className="ui-body-sm mt-2 min-h-[2.8rem]" style={{ fontSize: "0.93rem", color: "#1335b8" }}>
                  {l.asks}
                </p>
                <ul className="mt-4 flex flex-col">
                  {l.lessons.map(([title, text]) => (
                    <li key={title} className="border-t border-black/8 py-4">
                      <p className="text-[1.08rem] tracking-[-0.01em] text-[#0a0a0a]">{title}</p>
                      <p className="ui-body-sm mt-1" style={{ fontSize: "0.93rem" }}>
                        {text}
                      </p>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="prices" className="section-shell" style={{ paddingTop: 0 }}>
          <Reveal className="section-copy mb-12">
            <h2 className="section-heading">
              Plain <em>prices.</em>
            </h2>
          </Reveal>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {OFFERS.map((o, i) => (
              <Reveal key={o.name} delay={i * 80} className="ui-card flex flex-col p-6 sm:p-7">
                <h3 className="text-[1.15rem] text-[#0a0a0a]">{o.name}</h3>
                <p className="mt-4 text-[2.7rem] leading-none tracking-[-0.045em] text-[#0a0a0a]" style={{ fontFamily: "var(--font-display)" }}>
                  {rupees(o.price)}
                </p>
                <p className="mt-2 text-[0.92rem] leading-snug text-[#5a5a5a] xl:min-h-[2.6rem]">{o.unit}</p>
                <p className="mt-5 text-[1rem] leading-snug text-[#0a0a0a]">{o.line}</p>
                <ul className="mt-5 flex flex-1 flex-col gap-2.5">
                  {o.points.map((p) => (
                    <li key={p} className="flex gap-3 text-[0.94rem] leading-relaxed text-[#4a4a4a]">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#1335b8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mt-1.5 shrink-0" aria-hidden>
                        <path d="m3 8.5 3.2 3L13 4.5" />
                      </svg>
                      {p}
                    </li>
                  ))}
                </ul>
                <a href="#ask" className="ui-button-secondary mt-7">
                  Ask for a date
                </a>
              </Reveal>
            ))}
          </div>
        </section>

        <section id="ask" className="section-shell" style={{ paddingTop: "2rem" }}>
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <h2 className="section-heading">
                Ask for <em>a date.</em>
              </h2>
              <p className="section-body mt-6 max-w-md">
                We call within one working day and agree a date that suits your timetable. For paid sessions we send an
                invoice: half confirms the date, the rest is due on the day.
              </p>
              <p className="section-body mt-5 max-w-md">
                Would you rather talk now?{" "}
                <a href={`tel:${CONTACT_PHONE_TEL}`} className="text-[#1335b8] underline underline-offset-4">
                  {CONTACT_PHONE_DISPLAY}
                </a>
              </p>
              <p className="mt-8 max-w-md border-t border-black/10 pt-6 text-[0.92rem] leading-relaxed text-[#6a6a6a]">
                Sessions are led by {TEACHER_INTRO}. AI Wingschool is an independent company and is not affiliated with or
                endorsed by CBSE.
              </p>
            </div>
            <SchoolForm />
          </div>
        </section>

        <section id="faq" className="section-shell" style={{ paddingTop: 0 }}>
          <div className="mx-auto max-w-3xl">
            <h2 className="section-heading mb-10 text-center" style={{ fontSize: "clamp(2rem, 4vw, 3rem)" }}>
              Schools ask us
            </h2>
            <Accordion items={SCHOOL_FAQS} />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
