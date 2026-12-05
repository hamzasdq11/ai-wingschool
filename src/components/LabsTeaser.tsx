import { Link } from "react-router-dom";
import { Reveal } from "./Reveal";

const labs = [
  {
    href: "/labs/flight-path",
    title: "Flight Path",
    blurb:
      "Guide a paper plane through storm clouds with drag-and-drop code. Sequences, loops, conditionals.",
    level: "Start here",
  },
  {
    href: "/labs/sky-sketch",
    title: "Sky Sketch",
    blurb:
      "Program a pen to draw squares, stars and spinning flowers, and find the geometry hiding in the turns.",
    level: "Creative",
  },
  {
    href: "/labs/spam-filter",
    title: "Spam Filter",
    blurb:
      "Write the rules for a machine that spots spam, then test it on messages it has never seen.",
    level: "AI",
  },
];

export function LabsTeaser() {
  return (
    <section id="labs" className="section-shell relative z-10">
      <Reveal className="section-copy">
        <p className="section-kicker mb-4">Free coding labs · No sign-up</p>
        <h2 className="section-heading mb-6">
          Start building in the next <em>five minutes.</em>
        </h2>
        <p className="section-body mb-14">
          Three hands-on labs for Classes 6&ndash;10, free and open to everyone.
          Drag blocks, press run, watch your program fly. Nothing to install and
          no account to make &mdash; this is the easiest way to find out whether
          your child likes building things.
        </p>
      </Reveal>

      <Reveal delay={80} className="grid gap-5 md:grid-cols-3">
        {labs.map((lab) => (
          <Link
            key={lab.href}
            to={lab.href}
            className="ui-card group flex flex-col rounded-[1.75rem] p-6 no-underline transition-shadow hover:shadow-[0_12px_40px_rgba(19,53,184,0.10)]"
          >
            <span
              className="blue-chip self-start px-3 py-1"
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "0.64rem",
                fontWeight: 500,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
              }}
            >
              {lab.level}
            </span>

            <h3 className="ui-h3 mt-5">{lab.title}</h3>
            <p className="ui-body-sm mt-3 flex-1">{lab.blurb}</p>

            <span
              className="mt-6 flex items-center gap-1.5 border-t border-black/8 pt-4 transition-transform group-hover:translate-x-0.5"
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "0.85rem",
                fontWeight: 600,
                color: "#1335b8",
              }}
            >
              Open lab <span aria-hidden>&rarr;</span>
            </span>
          </Link>
        ))}
      </Reveal>

      <Reveal delay={120}>
        <p className="ui-body-sm mt-8 text-center">
          <Link to="/labs" style={{ color: "#1335b8", fontWeight: 500 }}>
            See all labs
          </Link>{" "}
          &middot; always free
        </p>
      </Reveal>
    </section>
  );
}
