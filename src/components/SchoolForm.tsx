import { useId, useState } from "react";
import { sendBooking, validPhone } from "../lib/booking";
import { CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL, whatsappUrl } from "../lib/contact";
import { SCHOOL, WEEKEND, rupees } from "../lib/offers";
import { Labelled, PhoneInput, Trap } from "./FormBits";

const WANTS = [
  { id: "weekend", label: "School weekend", price: `Parents pay ${rupees(WEEKEND.groupPrice)}` },
  { id: "teachers", label: "Teacher session", price: rupees(SCHOOL.teacherSession) },
  { id: "students", label: "AI Build Day", price: rupees(SCHOOL.buildDay) },
  { id: "both", label: "Session and Build Day", price: rupees(SCHOOL.both) },
  { id: "unsure", label: "Not sure yet", price: "" },
];

export function SchoolForm() {
  const ids = useId();
  const [school, setSchool] = useState("");
  const [city, setCity] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [interest, setInterest] = useState("weekend");
  const [note, setNote] = useState("");
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "failed" | "done">("idle");

  const message = whatsappUrl(
    [
      `Hello, I'm writing from ${school.trim() || "a school"}${city.trim() ? `, ${city.trim()}` : ""}.`,
      `We're interested in: ${WANTS.find((w) => w.id === interest)?.label}.`,
      name.trim() ? `Contact: ${name.trim()}${role.trim() ? `, ${role.trim()}` : ""}, +91 ${phone}` : "",
      note.trim(),
    ]
      .filter(Boolean)
      .join("\n"),
  );

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validPhone(phone)) return;
    setState("sending");
    const result = await sendBooking(
      {
        kind: "school",
        school: school.trim(),
        city: city.trim(),
        name: name.trim(),
        role: role.trim(),
        phone,
        email: email.trim(),
        interest,
        note: note.trim(),
      },
      trap,
    );
    setState(result.ok ? "done" : "failed");
  };

  if (state === "done") {
    return (
      <div className="ui-card p-6 sm:p-8" role="status">
        <h3 className="ui-h2" style={{ fontSize: "clamp(1.7rem, 3.4vw, 2.3rem)" }}>
          Thank you, {name.trim().split(/\s+/)[0]}.
        </h3>
        <p className="ui-body mt-3">
          We&apos;ll call +91 {phone} within one working day to agree a date. If it&apos;s urgent, ring us on{" "}
          <a href={`tel:${CONTACT_PHONE_TEL}`} className="text-[#1335b8] underline underline-offset-4">
            {CONTACT_PHONE_DISPLAY}
          </a>
          .
        </p>
        <a href="/labs/studio?start=unfair-critic" className="ui-button-secondary mt-6">
          Try a lesson while you wait
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="ui-card relative flex flex-col gap-5 p-5 sm:p-8">
      <Trap id={`${ids}-trap`} value={trap} onChange={setTrap} />
      <fieldset>
        <legend className="mb-2 text-[0.85rem] text-[#3a3a3a]">What would you like?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {WANTS.map((w) => (
            <label
              key={w.id}
              className="flex cursor-pointer items-center gap-3 rounded-[0.9rem] border px-4 py-3 text-[0.95rem] text-[#0a0a0a] transition-colors"
              style={{ borderColor: interest === w.id ? "#1335b8" : "#e2dfd5", background: interest === w.id ? "rgba(19,53,184,0.05)" : "#fff" }}
            >
              <input type="radio" name={`${ids}-want`} checked={interest === w.id} onChange={() => setInterest(w.id)} className="accent-[#1335b8]" />
              {w.label}
              <span className="ml-auto text-[0.88rem] text-[#6a6a6a]">{w.price}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Labelled label="School" htmlFor={`${ids}-school`}>
          <input id={`${ids}-school`} required maxLength={140} value={school} onChange={(e) => setSchool(e.target.value)} className="ui-input w-full" autoComplete="organization" />
        </Labelled>
        <Labelled label="City" htmlFor={`${ids}-city`}>
          <input id={`${ids}-city`} required maxLength={80} value={city} onChange={(e) => setCity(e.target.value)} className="ui-input w-full" autoComplete="address-level2" />
        </Labelled>
        <Labelled label="Your name" htmlFor={`${ids}-name`}>
          <input id={`${ids}-name`} required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className="ui-input w-full" autoComplete="name" />
        </Labelled>
        <Labelled label="Your role" htmlFor={`${ids}-role`}>
          <input id={`${ids}-role`} maxLength={60} value={role} onChange={(e) => setRole(e.target.value)} className="ui-input w-full" placeholder="Principal, coordinator, teacher" autoComplete="organization-title" />
        </Labelled>
        <Labelled label="Phone" htmlFor={`${ids}-phone`}>
          <PhoneInput id={`${ids}-phone`} value={phone} onChange={setPhone} />
        </Labelled>
        <Labelled label="Email" note="Optional" htmlFor={`${ids}-email`}>
          <input id={`${ids}-email`} type="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} className="ui-input w-full" autoComplete="email" />
        </Labelled>
      </div>
      <Labelled label="Dates, numbers, questions" note="Optional" htmlFor={`${ids}-note`}>
        <textarea id={`${ids}-note`} rows={3} maxLength={600} value={note} onChange={(e) => setNote(e.target.value)} className="ui-input w-full resize-y" placeholder="About 40 students, any weekend in January" />
      </Labelled>
      <button type="submit" disabled={state === "sending"} className="ui-button w-full cursor-pointer" style={{ fontSize: "1rem", padding: "1.05rem 1.6rem" }}>
        {state === "sending" ? "Sending…" : "Ask for a date"}
      </button>
      {state === "failed" && (
        <p role="alert" className="text-[0.92rem] leading-relaxed text-[#b3261e]">
          That didn&apos;t go through. Your details are still here: try again, or{" "}
          <a href={message} target="_blank" rel="noreferrer" className="underline">
            send them on WhatsApp
          </a>
          .
        </p>
      )}
    </form>
  );
}
