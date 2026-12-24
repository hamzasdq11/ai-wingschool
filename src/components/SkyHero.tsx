import type { ReactNode } from "react";
import sky from "../assets/sky.webp";

/** Painted-sky opener for the pages that sell something: words on the left,
 *  the real thing to try on the right. */
export function SkyHero({ kicker, title, children, aside }: { kicker: string; title: ReactNode; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="sky-hero relative isolate overflow-hidden">
      <img src={sky} alt="" aria-hidden fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-[70%_30%]" />
      <div aria-hidden className="sky-shade absolute inset-0 -z-10" />
      <div
        className={`mx-auto grid max-w-7xl gap-12 px-6 pt-14 pb-24 lg:gap-16 lg:px-8 lg:pt-20 lg:pb-32 ${aside ? "lg:grid-cols-[1.08fr_minmax(340px,0.72fr)] lg:items-center" : ""}`}
      >
        <div className="max-w-2xl text-white">
          <p className="mb-5 text-[0.95rem] text-white/85">{kicker}</p>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: "clamp(2.7rem, 5.6vw, 4.7rem)",
              lineHeight: 1.0,
              fontWeight: 400,
              letterSpacing: "-0.045em",
            }}
          >
            {title}
          </h1>
          {children}
        </div>
        {aside && <div className="mx-auto w-full max-w-[25rem] lg:mr-0">{aside}</div>}
      </div>
    </section>
  );
}
