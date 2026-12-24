import { WHATSAPP_URL } from "../lib/contact";
import { DemoForm } from "./DemoForm";

export function TalkToUs() {
  return (
    <section id="book" className="section-shell" style={{ paddingTop: 0 }}>
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-14">
        <div>
          <h2 className="ui-h2">Rather talk first?</h2>
          <p className="section-body mt-4">
            Leave your number and we&apos;ll call or WhatsApp you by tomorrow. No script, no pressure, and we&apos;ll say so
            if it isn&apos;t right for your child.
          </p>
        </div>
        <DemoForm
          variant="compact"
          className="ui-card relative flex flex-col gap-3 p-5 sm:p-6"
          buttonLabel="Ask for a call"
          successMessage={(first) => <>Thanks{first ? `, ${first}` : ""}. We&apos;ll be in touch by tomorrow.</>}
          successFootnote={
            <p className="ui-body-sm mt-2">
              Need us sooner?{" "}
              <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="text-[#1335b8] underline">
                WhatsApp us
              </a>
              .
            </p>
          }
        />
      </div>
    </section>
  );
}
