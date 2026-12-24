import { Link } from "react-router-dom";
import { Reveal } from "./Reveal";

const labs = [
  {
    href: "/labs/flight-path",
    title: "Flight Path",
    blurb: "Steer a paper plane through storm clouds with drag-and-drop code. Sequences, loops, conditions.",
  },
  {
    href: "/labs/sky-sketch",
    title: "Sky Sketch",
    blurb: "Program a pen to draw squares, stars and spinning flowers, and find the geometry in the turns.",
  },
  {
    href: "/labs/spam-filter",
    title: "Spam Filter",
    blurb: "Write rules for a machine that spots spam, then test it on messages it has never seen.",
  },
];

export function LabsTeaser() {
  return (
    <section id="labs" className="section-shell relative z-10" style={{ paddingTop: "1rem" }}>
      <Reveal className="overflow-hidden rounded-[1.75rem] border border-[#ece9df] bg-white">
        <div className="grid lg:grid-cols-[1.05fr_1fr]">
          <div className="p-7 sm:p-12">
            <p className="text-[0.95rem] text-[#1335b8]">Free, no sign-up</p>
            <h2 className="section-heading mt-3">
              Ten minutes to your <em>first AI.</em>
            </h2>
            <p className="section-body mt-6 max-w-md">
              In Model Studio you teach a machine with your own examples, try to fool it, and share it as an app. It&apos;s
              the same tool our students use in class.
            </p>
            <Link to="/labs/studio" className="ui-button mt-8">
              Open Model Studio
            </Link>
          </div>
          <ol className="flex flex-col justify-center gap-0 border-t border-black/6 bg-[#eef1fb] p-7 sm:p-12 lg:border-t-0 lg:border-l">
            {[
              ["Plan", "What should it know?"],
              ["Teach", "Show it examples. It learns from those and nothing else."],
              ["Test", "Try something new. See exactly why it answered that way."],
              ["Publish", "Send your app to anyone with a link."],
            ].map(([step, text], i) => (
              <li key={step} className="grid grid-cols-[2.2rem_1fr] border-t border-[#1335b8]/14 py-4 first:border-t-0">
                <span className="text-[1.15rem] text-[#1335b8]">{i + 1}</span>
                <span>
                  <span className="block text-[1.15rem] tracking-[-0.02em] text-[#0a0a0a]">{step}</span>
                  <span className="mt-0.5 block text-[0.96rem] leading-relaxed text-[#4a4a4a]">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </Reveal>

      <Reveal delay={80} className="mt-5 grid gap-5 md:grid-cols-3">
        {labs.map((lab) => (
          <Link key={lab.href} to={lab.href} className="ui-card group flex flex-col rounded-[1.4rem] p-6 no-underline transition-shadow hover:shadow-[0_12px_40px_rgba(19,53,184,0.10)]">
            <span className="ui-h3">{lab.title}</span>
            <span className="ui-body-sm mt-2.5 flex-1" style={{ fontSize: "0.95rem" }}>
              {lab.blurb}
            </span>
            <span className="mt-5 text-[0.95rem] text-[#1335b8] transition-transform group-hover:translate-x-0.5">
              Open lab <span aria-hidden>→</span>
            </span>
          </Link>
        ))}
      </Reveal>
    </section>
  );
}
