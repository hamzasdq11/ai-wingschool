import { Link } from "react-router-dom";
import { PROGRAM, SCHOOL, WEEKEND, rupees } from "../lib/offers";
import { Reveal } from "./Reveal";

const DOORS = [
  {
    href: "/weekend",
    who: "For families",
    title: "AI Builder Weekend",
    text: `Two live mornings online. Your child picks a problem and leaves with an AI app that works on your phone. ${WEEKEND.classes}.`,
    price: rupees(WEEKEND.price),
    go: "Dates and booking",
  },
  {
    href: "/register",
    who: "For the hooked",
    title: "AI Builder Program",
    text: `Four weeks, one bigger project, a mentor beside them. Starts ${PROGRAM.starts.replace(" 2027", "")}. Weekend fee comes off the price.`,
    price: rupees(PROGRAM.price),
    go: "What they'll build",
  },
  {
    href: "/schools",
    who: "For schools",
    title: "Teachers and students",
    text: "A weekend for your students that costs the school nothing, and a live session that gets teachers ready for the Class 6 to 8 AI curriculum.",
    price: `Sessions from ${rupees(SCHOOL.teacherSession)}`,
    go: "Ask for a date",
  },
];

export function Doors() {
  return (
    <section className="section-shell" style={{ paddingTop: "3rem" }}>
      <div className="grid gap-5 lg:grid-cols-3">
        {DOORS.map((d, i) => (
          <Reveal key={d.href} delay={i * 80} className="h-full">
            <Link to={d.href} className="ui-card group flex h-full flex-col p-7 no-underline transition-shadow hover:shadow-[0_16px_48px_rgba(19,53,184,0.13)] sm:p-8">
              <span className="text-[0.95rem] text-[#1335b8]">{d.who}</span>
              <span className="ui-h2 mt-3 block" style={{ fontSize: "clamp(1.7rem, 2.6vw, 2.15rem)" }}>
                {d.title}
              </span>
              <span className="ui-body mt-4 block flex-1">{d.text}</span>
              <span className="mt-7 flex items-baseline justify-between gap-4 border-t border-black/8 pt-5">
                <span className="text-[1.35rem] tracking-[-0.03em] text-[#0a0a0a]">{d.price}</span>
                <span className="text-[0.95rem] text-[#1335b8] transition-transform group-hover:translate-x-0.5">
                  {d.go} <span aria-hidden>→</span>
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
