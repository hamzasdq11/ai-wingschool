import { useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { sendBooking, validPhone } from "../lib/booking";
import { whatsappUrl } from "../lib/contact";
import { useHydrated } from "../lib/hydrated";
import { BATCHES, WEEKEND, rupees, upcoming, weekendTotal } from "../lib/offers";
import { useSchoolLink } from "../lib/schoolLink";
import { Labelled, PhoneInput, Trap } from "./FormBits";
import { PaymentPanel } from "./PaymentPanel";

export function WeekendForm() {
  const ids = useId();
  // Prerendered with every weekend; past ones drop off once the page is live.
  const hydrated = useHydrated();
  const link = useSchoolLink();
  const batches = useMemo(() => {
    const all = hydrated ? upcoming(new Date()) : BATCHES;
    if (!link.group) return all;
    // A school's class has its own seats, on the weekend the school chose.
    const theirs = all.filter((b) => b.id === link.batch);
    return (theirs.length ? theirs : all).map((b) => ({ ...b, full: false }));
  }, [hydrated, link]);
  const [picked, setPicked] = useState("");
  const [children, setChildren] = useState(1);
  const [child, setChild] = useState("");
  const [grade, setGrade] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [trap, setTrap] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "failed">("idle");
  const [booked, setBooked] = useState<{ code: string; amount: number; label: string } | null>(null);

  const open = batches.filter((b) => !b.full);
  const batch = picked || (open.find((b) => b.id === link.batch) ?? open[0])?.id || "";
  const amount = weekendTotal(children, link.group !== "");
  const label = batches.find((b) => b.id === batch)?.label ?? "";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validPhone(phone) || !batch) return;
    setState("sending");
    const result = await sendBooking(
      { kind: "weekend", batch, children, child: child.trim(), grade: Number(grade), name: name.trim(), phone, email: email.trim(), group: link.group },
      trap,
    );
    if (result.ok) {
      setState("idle");
      setBooked({ code: result.code, amount, label });
    } else setState("failed");
  };

  if (booked) {
    return (
      <div className="ui-card p-6 sm:p-8" role="status">
        <p className="ui-label" style={{ color: "#1335b8" }}>
          Booking {booked.code}
        </p>
        <h3 className="ui-h2 mt-3" style={{ fontSize: "clamp(1.7rem, 3.4vw, 2.3rem)" }}>
          {child.trim() || "Your child"}&apos;s seat is on hold.
        </h3>
        <p className="ui-body mt-3 mb-6">
          {booked.label}, {link.time}. Pay {rupees(booked.amount)} within 24 hours to keep it.
        </p>
        <PaymentPanel code={booked.code} amount={booked.amount} />
      </div>
    );
  }

  if (batches.length === 0) {
    return (
      <div className="ui-card p-6 sm:p-8">
        <h3 className="ui-h3">All January weekends have started.</h3>
        <p className="ui-body mt-3">Message us and we&apos;ll tell you the moment the next dates open.</p>
        <a href={whatsappUrl("Hi Wingschool! Please tell me when the next AI Builder Weekend opens.")} target="_blank" rel="noreferrer" className="ui-button mt-5">
          Tell me first
        </a>
      </div>
    );
  }

  const fallback = whatsappUrl(
    [
      "Hi Wingschool! I'd like to book the AI Builder Weekend.",
      ...(link.group ? [`School: ${link.group}`] : []),
      `Dates: ${label}`,
      `Child: ${child.trim()}, Class ${grade}`,
      `Children: ${children}`,
      `Parent: ${name.trim()}, +91 ${phone}`,
    ].join("\n"),
  );

  return (
    <form onSubmit={submit} className="ui-card relative flex flex-col gap-5 p-5 sm:p-8">
      <Trap id={`${ids}-trap`} value={trap} onChange={setTrap} />

      {link.group && (
        <p className="rounded-[0.9rem] bg-[#eef1fb] px-4 py-3 text-[0.95rem] leading-relaxed text-[#16226f]">
          You&apos;re booking with {link.group}. Classes run {link.time} on both days, and the school price is{" "}
          {rupees(link.price)} per child.
        </p>
      )}

      <fieldset>
        <legend className="mb-2 text-[0.85rem] text-[#3a3a3a]">Which weekend?</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {batches.map((b) => (
            <label
              key={b.id}
              className="flex items-center gap-3 rounded-[0.9rem] border px-4 py-3 text-[0.95rem] transition-colors"
              style={{
                borderColor: batch === b.id ? "#1335b8" : "#e2dfd5",
                background: batch === b.id ? "rgba(19,53,184,0.05)" : "#fff",
                color: b.full ? "#a3a3a3" : "#0a0a0a",
                cursor: b.full ? "not-allowed" : "pointer",
              }}
            >
              <input type="radio" name={`${ids}-batch`} value={b.id} checked={batch === b.id} disabled={b.full} onChange={() => setPicked(b.id)} className="accent-[#1335b8]" required />
              {b.label}
              {b.full && <span className="ml-auto text-[0.8rem]">Full</span>}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <Labelled label="Child's first name" htmlFor={`${ids}-child`}>
          <input id={`${ids}-child`} required maxLength={60} value={child} onChange={(e) => setChild(e.target.value)} className="ui-input w-full" autoComplete="off" />
        </Labelled>
        <Labelled label="Class" htmlFor={`${ids}-grade`}>
          <select id={`${ids}-grade`} required value={grade} onChange={(e) => setGrade(e.target.value)} className="ui-input w-full">
            <option value="">Choose a class</option>
            {[6, 7, 8, 9, 10, 11, 12].map((g) => (
              <option key={g} value={g}>
                Class {g}
              </option>
            ))}
          </select>
        </Labelled>
        <Labelled label="Your name" note="Parent or guardian" htmlFor={`${ids}-name`}>
          <input id={`${ids}-name`} required maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className="ui-input w-full" autoComplete="name" />
        </Labelled>
        <Labelled label="WhatsApp number" htmlFor={`${ids}-phone`}>
          <PhoneInput id={`${ids}-phone`} value={phone} onChange={setPhone} />
        </Labelled>
        <Labelled label="Email" note="Optional, for your receipt" htmlFor={`${ids}-email`}>
          <input id={`${ids}-email`} type="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} className="ui-input w-full" autoComplete="email" />
        </Labelled>
        <Labelled label="How many children?" note={link.group ? undefined : `${rupees(WEEKEND.groupPrice)} each for two or more`} htmlFor={`${ids}-count`}>
          <select id={`${ids}-count`} value={children} onChange={(e) => setChildren(Number(e.target.value))} className="ui-input w-full">
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n === 1 ? "Just one" : `${n} together`}
              </option>
            ))}
          </select>
        </Labelled>
      </div>

      <label className="flex items-start gap-3 text-[0.88rem] leading-relaxed text-[#4a4a4a]">
        <input type="checkbox" required checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#1335b8]" />
        <span>
          I&apos;m the parent or guardian, and I agree to the{" "}
          <Link to="/terms" target="_blank" className="text-[#1335b8] underline underline-offset-2">
            terms
          </Link>{" "}
          and{" "}
          <Link to="/privacy" target="_blank" className="text-[#1335b8] underline underline-offset-2">
            privacy policy
          </Link>
          .
        </span>
      </label>

      <button type="submit" disabled={state === "sending"} className="ui-button w-full cursor-pointer" style={{ fontSize: "1rem", padding: "1.05rem 1.6rem" }}>
        {state === "sending" ? "Holding your seat…" : `Book for ${rupees(amount)}`}
      </button>
      {state === "failed" && (
        <p role="alert" className="text-[0.92rem] leading-relaxed text-[#b3261e]">
          We couldn&apos;t save that just now. Your details are still here: try again, or{" "}
          <a href={fallback} target="_blank" rel="noreferrer" className="underline">
            send them to us on WhatsApp
          </a>
          .
        </p>
      )}
      <p className="ui-caption text-center" style={{ fontSize: "0.82rem", color: "#6a6a6a" }}>
        You pay on the next step. Full refund if you cancel before the weekend starts.
      </p>
    </form>
  );
}
