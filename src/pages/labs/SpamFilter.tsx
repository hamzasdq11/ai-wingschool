import { useCallback, useRef, useState } from "react";
import { BlocklyEditor, type EditorHandle } from "../../labs/BlocklyEditor";
import { Feedback, LabButton, LabShell } from "../../labs/LabShell";
import { readProgram, type Node } from "../../labs/program";
import { PAGE_META, usePageMeta } from "../../lib/seo";

type Feature = "link" | "prize" | "password" | "caps" | "contact" | "urgent";
type Label = "spam" | "safe";
type Msg = { text: string; f: Feature[]; label: Label };

const FEATURE_NAMES: Record<Feature, string> = {
  link: "link",
  prize: "prize/money",
  password: "password",
  caps: "CAPITALS",
  contact: "from contact",
  urgent: "urgent",
};

const TRAIN: Msg[] = [
  { text: "You WON a free phone! Click here to claim", f: ["link", "prize", "caps"], label: "spam" },
  { text: "Hi beta, dinner at 8? (Mom)", f: ["contact"], label: "safe" },
  { text: "Your account is locked. Send your password within 24 hours", f: ["password", "urgent"], label: "spam" },
  { text: "Science notes for Class 8, link to the folder", f: ["link", "contact"], label: "safe" },
  { text: "URGENT!!! Claim ₹50,000 cash now", f: ["caps", "prize", "urgent"], label: "spam" },
  { text: "Football practice moved to 5pm today", f: ["contact", "urgent"], label: "safe" },
  { text: "Congratulations, you are selected for a lucky draw. Visit the link", f: ["prize", "link"], label: "spam" },
  { text: "Can you share the maths homework?", f: ["contact"], label: "safe" },
  { text: "Verify your bank password here", f: ["password", "link"], label: "spam" },
  { text: "School trip form due tomorrow, link inside", f: ["link", "urgent", "contact"], label: "safe" },
  { text: "Your friend shared: WIN a free tablet, tap the link", f: ["contact", "prize", "link", "caps"], label: "spam" },
  { text: "Happy birthday!! See you at the party", f: ["contact"], label: "safe" },
];

const TEST: Msg[] = [
  { text: "Reset your password now or lose your account", f: ["password", "urgent"], label: "spam" },
  { text: "Photos from the wedding, link here (Grandpa)", f: ["contact", "link"], label: "safe" },
  { text: "You have been chosen for a ₹1 lakh scholarship. Pay the fee at this link", f: ["prize", "link"], label: "spam" },
  { text: "Exam timetable is out, check the link before Friday", f: ["contact", "link", "urgent"], label: "safe" },
  { text: "WIN WIN WIN!!! Exclusive offer", f: ["caps", "prize"], label: "spam" },
  { text: "Bring water bottles to practice tomorrow (Coach)", f: ["contact", "urgent"], label: "safe" },
  { text: "Your parcel is held. Confirm details at the link within 2 hours", f: ["link", "urgent"], label: "spam" },
  { text: "City library: new books arrived this week", f: ["link"], label: "safe" },
];

const STARTER = {
  blocks: {
    languageVersion: 0,
    blocks: [
      {
        type: "sf_rule",
        x: 30,
        y: 30,
        fields: { HAS: "has", FEATURE: "prize", LABEL: "spam" },
        next: { block: { type: "sf_otherwise", fields: { LABEL: "safe" } } },
      },
    ],
  },
};

// First matching rule wins, like a decision list.
function classify(rules: Node[], m: Msg): { label: Label | null; rule: number } {
  for (let i = 0; i < rules.length; i++) {
    const r = rules[i];
    if (r.type === "sf_otherwise") return { label: r.fields.LABEL as Label, rule: i };
    if (r.type === "sf_rule") {
      const has = m.f.includes(r.fields.FEATURE as Feature);
      if ((r.fields.HAS === "has") === has) return { label: r.fields.LABEL as Label, rule: i };
    }
  }
  return { label: null, rule: -1 };
}

function MessageList({ msgs, rules }: { msgs: Msg[]; rules: Node[] | null }) {
  return (
    <ul className="flex flex-col gap-2">
      {msgs.map((m) => {
        const pred = rules ? classify(rules, m).label : null;
        const ok = pred === m.label;
        return (
          <li key={m.text} className="rounded-[0.8rem] border border-black/6 bg-[#fbfaf6] px-3 py-2.5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[0.92rem] leading-snug text-[#1a1a1a]">{m.text}</p>
              <span
                className="shrink-0 rounded-full px-2 py-0.5 text-[0.72rem] uppercase tracking-[0.12em]"
                style={{ background: m.label === "spam" ? "#fbecec" : "#e8f4ef", color: m.label === "spam" ? "#8a2525" : "#1d5a4c" }}
              >
                {m.label}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              {m.f.map((f) => (
                <span key={f} className="rounded-full bg-[#eef1fb] px-2 py-0.5 text-[0.72rem] text-[#16226f]">
                  {FEATURE_NAMES[f]}
                </span>
              ))}
              {rules && (
                <span className="ml-auto text-[0.8rem]" style={{ color: ok ? "#1d5a4c" : "#8a2525" }}>
                  {pred ? `filter says ${pred} ${ok ? "✓" : "✗"}` : "no rule matched ✗"}
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function accuracy(rules: Node[], msgs: Msg[]) {
  const right = msgs.filter((m) => classify(rules, m).label === m.label).length;
  return { right, total: msgs.length, pct: Math.round((right / msgs.length) * 100) };
}

export default function SpamFilter() {
  usePageMeta(PAGE_META.labSpamFilter);
  const editor = useRef<EditorHandle>(null);
  const [rules, setRules] = useState<Node[] | null>(null);
  const [tested, setTested] = useState(false);

  const train = useCallback(() => {
    const ws = editor.current?.workspace();
    if (!ws) return;
    setRules(readProgram(ws));
    setTested(false);
  }, []);

  const trainAcc = rules ? accuracy(rules, TRAIN) : null;
  const testAcc = rules && tested ? accuracy(rules, TEST) : null;

  return (
    <LabShell
      title="Spam Filter"
      subtitle={
        <>
          <strong className="font-medium text-black">Teach a machine to spot spam.</strong> AI models learn rules from
          labelled examples. Here, you write the rules. Study the 12 training messages, build your filter, then
          test it on 8 messages it has never seen. Rules are checked top to bottom; the first one that matches decides.
        </>
      }
      controls={
        <>
          <LabButton onClick={train}>Check training messages</LabButton>
          <LabButton variant="secondary" disabled={!rules} onClick={() => setTested(true)}>
            Test on new messages
          </LabButton>
        </>
      }
      stage={
        <>
          <div className="grid grid-cols-2 gap-2">
            <Score label="Training accuracy" acc={trainAcc} />
            <Score label="New-message accuracy" acc={testAcc} />
          </div>
          {testAcc && trainAcc && (
            <Feedback tone={testAcc.pct >= 85 ? "success" : testAcc.pct < trainAcc.pct ? "error" : "info"}>
              {testAcc.pct >= 85
                ? "Your filter generalises well: it works on messages it was never shown. That is the goal of every AI model."
                : testAcc.pct < trainAcc.pct
                  ? "Your filter does better on the examples it studied than on new ones. AI engineers call this overfitting. Look for rules that capture what spam really has in common."
                  : "Keep refining. Which feature do spam messages share that safe ones rarely have?"}
            </Feedback>
          )}
          <h2 className="section-kicker mt-1">Training messages</h2>
          <MessageList msgs={TRAIN} rules={rules} />
          {tested && (
            <>
              <h2 className="section-kicker mt-2">New messages (test set)</h2>
              <MessageList msgs={TEST} rules={rules} />
            </>
          )}
        </>
      }
      editor={
        <BlocklyEditor
          ref={editor}
          toolbox={["sf_rule", "sf_otherwise"]}
          initial={STARTER}
          onChange={() => {
            setRules(null);
            setTested(false);
          }}
        />
      }
    />
  );
}

function Score({ label, acc }: { label: string; acc: { right: number; total: number; pct: number } | null }) {
  return (
    <div className="rounded-[0.9rem] border border-black/6 bg-[#fbfaf6] p-3">
      <p className="section-kicker">{label}</p>
      <p className="mt-1 text-[1.8rem] leading-none tracking-[-0.03em] text-[#0a0a0a]" style={{ fontFamily: "var(--font-display)" }}>
        {acc ? `${acc.pct}%` : "--"}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#e6e3da]">
        <div className="h-full rounded-full bg-[#1335b8] transition-all" style={{ width: `${acc?.pct ?? 0}%` }} />
      </div>
      {acc && <p className="mt-1.5 text-[0.78rem] text-[#6a6a6a]">{acc.right} of {acc.total} correct</p>}
    </div>
  );
}
