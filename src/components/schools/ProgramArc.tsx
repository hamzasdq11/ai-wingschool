import { Reveal } from "../Reveal";

type Phase = {
  number: string;
  title: React.ReactNode;
  desc: string;
  highlight: string;
};

const phases: Phase[] = [
  {
    number: "01",
    title: (
      <>
        Live <em className="display-script">classes.</em>
      </>
    ),
    desc: "Four weeks of live, hands-on sessions in a small cohort. You start from zero and learn how modern AI actually works, from the maths inside a neuron to the models everyone is talking about.",
    highlight: "Taught by IIT/IIM grads",
  },
  {
    number: "02",
    title: (
      <>
        Your own <em className="display-script">AI project.</em>
      </>
    ),
    desc: "You pick a problem worth solving and build a real AI project around it, mentored one-on-one. A hardware kit of Arduino, sensors and robotics ships to your door to build with.",
    highlight: "Hardware included",
  },
  {
    number: "03",
    title: (
      <>
        Flagship <em className="display-script">Expo Day.</em>
      </>
    ),
    desc: "You present your project to a panel of industry experts and IIT/IIM alumni. Every student gets the stage, and finishers collect a project-completion certificate on it.",
    highlight: "Industry + IIT/IIM panel",
  },
];

const outcomes = [
  {
    value: "Small cohorts",
    label: "Limited seats by design, so every student gets mentor time.",
  },
  {
    value: "Real project",
    label: "Not a worksheet. Something you built, that runs, that is yours.",
  },
  {
    value: "On stage",
    label: "Every student presents at Flagship Expo Day, not just the top few.",
  },
  {
    value: "Certificate",
    label: "A project-completion certificate, presented on the Expo Day stage.",
  },
];

export function ProgramArc() {
  return (
    <section id="how-it-works" className="section-shell relative z-10">
      <Reveal className="section-copy">
        <p className="section-kicker mb-4">The AI Builder Program · How it works</p>
        <h2 className="section-heading mb-6">
          Three phases. <em>One stage.</em>
        </h2>
        <p className="section-body mb-14">
          From your first live class to your own project in front of a real
          audience, this is the whole arc.
        </p>
      </Reveal>

      <Reveal delay={80} className="grid gap-5 md:grid-cols-3">
        {phases.map((p) => (
          <div
            key={p.number}
            className="ui-card relative flex flex-col overflow-hidden rounded-[1.75rem] p-6"
          >
            <span
              aria-hidden
              className="pointer-events-none absolute -top-7 right-1 select-none"
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "7.5rem",
                fontWeight: 300,
                letterSpacing: "-0.06em",
                lineHeight: 1,
                color: "rgba(19, 53, 184, 0.07)",
              }}
            >
              {p.number}
            </span>

            <span
              className="blue-chip relative self-start px-3 py-1"
              style={{
                fontFamily: "var(--font-body)",
                fontSize: "0.64rem",
                fontWeight: 500,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
              }}
            >
              Phase {p.number}
            </span>

            <h3 className="ui-h3 relative mt-5">{p.title}</h3>
            <p className="ui-body-sm relative mt-3">{p.desc}</p>

            <p
              className="relative mt-auto flex items-center gap-2 border-t border-black/8 pt-4"
              style={{
                marginTop: "auto",
                fontFamily: "var(--font-body)",
                fontSize: "0.8rem",
                fontWeight: 600,
                color: "#1335b8",
              }}
            >
              <span
                aria-hidden
                className="h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ background: "#1335b8" }}
              />
              {p.highlight}
            </p>
          </div>
        ))}
      </Reveal>

      <Reveal
        delay={120}
        className="mt-8 rounded-[1.75rem] px-8 py-8"
        style={{ background: "#05081C" }}
      >
        <p
          className="mb-7"
          style={{
            fontFamily: "var(--font-body)",
            fontSize: "0.66rem",
            fontWeight: 500,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.55)",
          }}
        >
          What every student walks out with
        </p>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {outcomes.map((item) => (
            <div key={item.value}>
              <p
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.7rem",
                  fontWeight: 400,
                  letterSpacing: "-0.03em",
                  color: "#ffffff",
                  lineHeight: 1.1,
                }}
              >
                {item.value}
              </p>
              <p
                className="mt-2"
                style={{
                  fontFamily: "var(--font-body)",
                  fontSize: "0.85rem",
                  lineHeight: 1.55,
                  color: "rgba(255,255,255,0.6)",
                }}
              >
                {item.label}
              </p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
