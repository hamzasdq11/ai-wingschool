import { WEEKEND, rupees } from "../lib/offers";
import { LiveDemo } from "./LiveDemo";
import { SkyHero } from "./SkyHero";

export function Hero() {
  return (
    <SkyHero
      kicker="For students in Classes 6 to 12"
      title={
        <>
          Teenagers learning to think and{" "}
          <em className="display-script">
            build
          </em>{" "}
          in the AI era.
        </>
      }
      aside={
        <div>
          <LiveDemo starter="shape-checker" />
          <p className="mt-4 text-center text-[0.9rem] leading-relaxed text-[#1a2a5e] lg:text-white">
            A real AI, trained on 18 drawings. Draw a shape and see what it thinks.
          </p>
        </div>
      }
    >
      <p className="mt-6 max-w-xl text-[1.1rem] leading-relaxed text-white/90">
        Anyone can ask AI a question. Our students teach it something, test whether it learned, and turn it into an app
        their family can use.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <a href="/weekend" className="ui-button sky-button">
          See the weekend, {rupees(WEEKEND.price)}
        </a>
        <a href="/labs/studio" className="ui-button-secondary sky-ghost">
          Start free
        </a>
      </div>
    </SkyHero>
  );
}
