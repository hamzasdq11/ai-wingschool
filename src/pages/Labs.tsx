import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { PAGE_META, usePageMeta } from "../lib/seo";

type LabCard = {
  href: string;
  title: string;
  blurb: string;
  concepts: string[];
  level: string;
  art: React.ReactNode;
};

const LABS: LabCard[] = [
  {
    href: "/labs/flight-path",
    title: "Flight Path",
    blurb: "Guide a paper plane through storm clouds to the airport. Six flights, from your first instruction to a self-steering autopilot.",
    concepts: ["Sequences", "Loops", "Conditionals"],
    level: "Start here",
    art: (
      <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
        <rect width="200" height="120" fill="#dfe7fb" />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={20 + i * 40} y={68} width={36} height={36} rx={7} fill="#f7f9ff" />
        ))}
        <rect x={140} y={28} width={36} height={36} rx={7} fill="#f7f9ff" />
        <circle cx={155} cy={92} r={10} fill="#9aa6c4" />
        <circle cx={168} cy={86} r={13} fill="#9aa6c4" />
        <path d="M30 76 L58 86 L30 96 L36 86 Z" fill="#1335b8" />
        <path d="M60 86 C 110 86, 150 90, 158 52" stroke="#1335b8" strokeWidth="2" strokeDasharray="4 4" fill="none" />
        <rect x={147} y={42} width={22} height={6} rx={1} fill="#2f3a55" />
        <rect x={154} y={32} width={4} height={10} fill="#e0713a" />
      </svg>
    ),
  },
  {
    href: "/labs/sky-sketch",
    title: "Sky Sketch",
    blurb: "Program a pen to draw squares, stars and spinning flowers. Discover why every shape's turns add up to 360°.",
    concepts: ["Geometry", "Nested loops", "Debugging"],
    level: "Creative",
    art: (
      <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
        <rect width="200" height="120" fill="#f7f9ff" />
        <g transform="translate(100 60)" fill="none" strokeWidth="2">
          {Array.from({ length: 12 }, (_, i) => (
            <rect
              key={i}
              x={0}
              y={-34}
              width={34}
              height={34}
              stroke={i % 2 ? "#5a7df0" : "#1335b8"}
              transform={`rotate(${i * 30})`}
              opacity={0.85}
            />
          ))}
        </g>
        <path d="M100 26 L106 40 L100 37 L94 40 Z" fill="#e0713a" />
      </svg>
    ),
  },
  {
    href: "/labs/spam-filter",
    title: "Spam Filter",
    blurb: "Write the rules for a machine that spots spam, then test it on messages it has never seen. Your first taste of how AI models learn.",
    concepts: ["Training data", "Classification", "Overfitting"],
    level: "AI",
    art: (
      <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
        <rect width="200" height="120" fill="#f3eefb" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(22 ${18 + i * 30})`}>
            <rect width="92" height="22" rx="6" fill="#fff" />
            <rect x="8" y="8" width={44 + i * 10} height="6" rx="3" fill="#d6ccec" />
          </g>
        ))}
        <path d="M122 60 H140" stroke="#7a3fb8" strokeWidth="2" />
        <path d="M136 55 L142 60 L136 65" stroke="#7a3fb8" strokeWidth="2" fill="none" />
        <rect x="148" y="30" width="34" height="22" rx="11" fill="#fbecec" />
        <text x="165" y="45" textAnchor="middle" fontSize="10" fill="#8a2525">spam</text>
        <rect x="148" y="68" width="34" height="22" rx="11" fill="#e8f4ef" />
        <text x="165" y="83" textAnchor="middle" fontSize="10" fill="#1d5a4c">safe</text>
      </svg>
    ),
  },
];

/** Examples on the left, what the machine now knows on the right. */
function StudioArt() {
  const bubbles: [number, number, number, string][] = [
    [34, 44, 116, "#1335b8"],
    [34, 80, 88, "#1335b8"],
    [34, 116, 102, "#1335b8"],
    [34, 168, 94, "#1d6b50"],
    [34, 204, 120, "#1d6b50"],
  ];
  return (
    <svg viewBox="0 0 460 300" className="h-full w-full" preserveAspectRatio="xMidYMid slice" aria-hidden>
      {bubbles.map(([x, y, w, c]) => (
        <g key={y}>
          <rect x={x} y={y} width={w + 24} height="26" rx="13" fill="#fff" />
          <circle cx={x + 14} cy={y + 13} r="5" fill={c} />
          <rect x={x + 26} y={y + 10} width={w - 16} height="6" rx="3" fill="#d5dcf2" />
          <path d={`M${x + w + 28} ${y + 13} C 205 ${y + 13}, 205 142, 236 142`} fill="none" stroke={c} strokeOpacity="0.4" strokeWidth="1.6" />
        </g>
      ))}
      <circle cx="248" cy="142" r="13" fill="#1335b8" />
      <path d="M262 142 H 290" stroke="#1335b8" strokeWidth="1.8" strokeDasharray="4 4" />
      <rect x="296" y="34" width="128" height="232" rx="22" fill="#fff" />
      <path d="M296 56 a22 22 0 0 1 22 -22 h84 a22 22 0 0 1 22 22 v18 h-128 z" fill="#1335b8" />
      <circle cx="318" cy="55" r="9" fill="#fff" fillOpacity="0.3" />
      <rect x="334" y="51" width="54" height="7" rx="3.5" fill="#fff" />
      <rect x="342" y="94" width="68" height="24" rx="12" fill="#1335b8" />
      <rect x="352" y="103" width="46" height="6" rx="3" fill="#fff" fillOpacity="0.85" />
      <rect x="310" y="130" width="84" height="40" rx="12" fill="#eef1fb" />
      <rect x="320" y="141" width="62" height="6" rx="3" fill="#9fb0e4" />
      <rect x="320" y="153" width="40" height="6" rx="3" fill="#9fb0e4" />
      <rect x="352" y="182" width="58" height="24" rx="12" fill="#1335b8" />
      <rect x="362" y="191" width="38" height="6" rx="3" fill="#fff" fillOpacity="0.85" />
      <rect x="310" y="232" width="100" height="20" rx="10" fill="#f4f3ee" />
    </svg>
  );
}

export function Labs() {
  usePageMeta(PAGE_META.labs);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="section-shell relative z-10" style={{ paddingTop: "4.5rem" }}>
        <div className="section-copy mb-12">
          <p className="section-kicker mb-4">AI Wingschool Labs · Free</p>
          <h1 className="section-heading mb-6">
            Learn to think like a <em>builder.</em>
          </h1>
          <p className="section-body">
            Train an AI, steer a plane, draw with code. Hands-on labs for Classes 6 to 12, with nothing to install and no
            sign-up. Open one and start.
          </p>
        </div>

        <Link
          to="/labs/studio"
          className="group mb-5 grid overflow-hidden rounded-[1.5rem] border border-black/6 bg-white no-underline transition-shadow hover:shadow-[0_16px_48px_rgba(19,53,184,0.12)] md:grid-cols-[1fr_1.1fr]"
        >
          <div className="flex flex-col p-7 sm:p-10">
            <p className="section-kicker mb-2">New · AI</p>
            <h2 className="text-[clamp(2rem,4vw,2.9rem)] leading-[1.02] tracking-[-0.04em] text-[#0a0a0a]" style={{ fontFamily: "var(--font-display)" }}>
              Model Studio
            </h2>
            <p className="section-body mt-4 mb-6 flex-1 max-w-md">
              Teach a machine with your own examples, test it on things it has never seen, and publish it as an app your
              friends can open on their phones.
            </p>
            <div className="mb-6 flex flex-wrap gap-1.5">
              {["Training", "Testing", "Fair data", "Your own app"].map((c) => (
                <span key={c} className="rounded-full bg-[#eef1fb] px-2.5 py-1 text-[0.8rem] text-[#16226f]">
                  {c}
                </span>
              ))}
            </div>
            <span className="text-[0.95rem] font-medium text-[#1335b8]">Open Model Studio →</span>
          </div>
          <div className="border-t border-black/5 bg-[#eef1fb] md:border-t-0 md:border-l">
            <StudioArt />
          </div>
        </Link>

        <div className="grid gap-5 md:grid-cols-3">
          {LABS.map((lab) => (
            <Link
              key={lab.href}
              to={lab.href}
              className="group flex flex-col overflow-hidden rounded-[1.25rem] border border-black/6 bg-white no-underline transition-shadow hover:shadow-[0_12px_40px_rgba(19,53,184,0.10)]"
            >
              <div className="aspect-[5/3] overflow-hidden border-b border-black/5">{lab.art}</div>
              <div className="flex flex-1 flex-col p-6">
                <p className="section-kicker mb-2">{lab.level}</p>
                <h2 className="mb-3 text-[1.6rem] leading-tight tracking-[-0.03em] text-[#0a0a0a]" style={{ fontFamily: "var(--font-display)" }}>
                  {lab.title}
                </h2>
                <p className="section-body mb-5 flex-1 text-[0.95rem]">{lab.blurb}</p>
                <div className="mb-5 flex flex-wrap gap-1.5">
                  {lab.concepts.map((c) => (
                    <span key={c} className="rounded-full bg-[#eef1fb] px-2.5 py-1 text-[0.75rem] text-[#16226f]">
                      {c}
                    </span>
                  ))}
                </div>
                <span className="text-[0.9rem] font-medium text-[#1335b8]">Open lab →</span>
              </div>
            </Link>
          ))}
        </div>

        <p className="section-body mt-12 max-w-2xl text-[0.92rem]">
          Want company while you build? Join an <a href="/weekend" className="text-[#1335b8]">AI Builder Weekend</a>: two live
          mornings, a small group, and an app of your own by Sunday lunch.
        </p>
      </main>
      <Footer />
    </div>
  );
}
