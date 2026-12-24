import { useMemo, useRef, useState, type ReactNode } from "react";
import { Qr } from "../../components/Qr";
import { Feedback, LabButton } from "../LabShell";
import { explainDraw, toGrid, type Stroke } from "./draw.ts";
import type { History } from "./model.ts";
import {
  LIMITS,
  MIN_PER_LABEL,
  THEMES,
  ask,
  countByLabel,
  fromBase64,
  readyToTrain,
  selfCheck,
  toBase64,
  uid,
  type Answer,
  type Label,
  type Model,
  type Project,
} from "./project.ts";
import { GridView, Sketchpad } from "./Sketchpad.tsx";
import { explainText } from "./text.ts";

export type Edit = (change: (p: Project) => Project) => void;
export type TestResult = { id: string; data: string; guess: string | null; truth: string };

const EMOJI = "👋 😊 😢 😡 😴 🤔 👍 👎 ✅ ❌ ❓ ⚠️ 💡 🎉 ❤️ ⭐ 📚 ✏️ 🎒 🕗 🏫 🚌 🏏 ⚽ 🎨 🎵 🍿 🍎 🥭 🍌 🥕 🍛 🌳 🌸 ☀️ 🌧️ ☁️ 🔥 💧 🌍 🐱 🐶 🐟 🐦 🦋 🐘 ⭕ 🔺 🟦 🟢 🔵 🔴 🔋 ♻️ 🏠 🚗 ✈️ 🚀 💻 🩺".split(" ");

export function Heading({ kicker, title, children }: { kicker: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-6">
      <p className="section-kicker mb-2">{kicker}</p>
      <h2 className="text-[1.75rem] leading-[1.1] tracking-[-0.035em] text-[#0a0a0a] sm:text-[2.05rem]" style={{ fontFamily: "var(--font-display)" }}>
        {title}
      </h2>
      {children && <p className="mt-2.5 max-w-[38rem] text-[0.98rem] leading-relaxed text-[#4a4a4a]">{children}</p>}
    </div>
  );
}

function Field({ label, note, children }: { label: string; note?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline justify-between gap-3 text-[0.9rem] text-[#1a1a1a]">
        {label}
        {note && <span className="text-[0.78rem] text-[#8a8a8a]">{note}</span>}
      </span>
      {children}
    </label>
  );
}

/* ---------------------------------------------------------------- 1 Plan */

function EmojiPick({ value, onPick }: { value: string; onPick: (e: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Change picture, now ${value}`}
        className="grid h-12 w-12 cursor-pointer place-items-center rounded-[0.9rem] border border-black/10 bg-white text-[1.45rem] hover:border-black/30"
      >
        {value || "＋"}
      </button>
      {open && (
        <>
          <button type="button" aria-label="Close picture list" className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} />
          <div className="absolute top-14 left-0 z-20 grid w-[17.5rem] grid-cols-8 gap-0.5 rounded-[1rem] border border-black/10 bg-white p-2 shadow-[0_18px_50px_-18px_rgba(15,15,15,0.35)]">
            {EMOJI.map((e) => (
              <button
                key={e}
                type="button"
                onClick={() => {
                  onPick(e);
                  setOpen(false);
                }}
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-[0.5rem] text-[1.15rem] hover:bg-[#eef1fb]"
              >
                {e}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function PlanStep({ project, edit, next }: { project: Project; edit: Edit; next: () => void }) {
  const setLabel = (id: string, change: Partial<Label>) =>
    edit((p) => ({ ...p, labels: p.labels.map((l) => (l.id === id ? { ...l, ...change } : l)) }));
  const chat = project.kind === "chat";
  const named = project.title.trim() && project.labels.every((l) => l.name.trim());

  return (
    <div>
      <Heading kicker="Step 1 · Plan" title="What will your app do?">
        Every AI project starts with a problem, not a computer. Pick something small and real: a question people keep
        asking, or something that needs sorting.
      </Heading>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name your app">
          <input
            className="ui-input w-full"
            value={project.title}
            maxLength={LIMITS.title}
            placeholder={chat ? "Canteen helper" : "Leaf spotter"}
            onChange={(e) => edit((p) => ({ ...p, title: e.target.value }))}
          />
        </Field>
        <Field label="Who does it help, and how?">
          <input
            className="ui-input w-full"
            value={project.problem}
            maxLength={LIMITS.problem}
            placeholder={chat ? "New students never know what's on the menu" : "Helps my sister learn leaf shapes"}
            onChange={(e) => edit((p) => ({ ...p, problem: e.target.value }))}
          />
        </Field>
      </div>

      <h3 className="mt-8 mb-1 text-[1.1rem] text-[#0a0a0a]">{chat ? "What can people ask about?" : "What can people draw?"}</h3>
      <p className="mb-4 text-[0.92rem] leading-relaxed text-[#5a5a5a]">
        {chat
          ? "Each topic needs a name and the reply your app should give."
          : "Each answer needs a name and what your app says when it sees it."}{" "}
        Two to six works best.
      </p>

      <ul className="flex flex-col gap-3">
        {project.labels.map((l, i) => (
          <li key={l.id} className="flex items-start gap-2.5 rounded-[1.1rem] border border-black/6 bg-[#fbfaf6] p-3">
            <EmojiPick value={l.emoji} onPick={(emoji) => setLabel(l.id, { emoji })} />
            <div className="grid min-w-0 flex-1 gap-2 sm:grid-cols-[minmax(8rem,0.7fr)_1.6fr]">
              <input
                aria-label={`Name of answer ${i + 1}`}
                className="ui-input min-w-0"
                value={l.name}
                maxLength={LIMITS.name}
                placeholder={chat ? ["Menu", "Prices", "Timings"][i] ?? "Topic" : ["Cat", "Fish", "Bird"][i] ?? "Answer"}
                onChange={(e) => setLabel(l.id, { name: e.target.value })}
              />
              <input
                aria-label={`Reply for answer ${i + 1}`}
                className="ui-input min-w-0"
                value={l.reply}
                maxLength={LIMITS.reply}
                placeholder={chat ? "What should your app reply?" : "What should your app say?"}
                onChange={(e) => setLabel(l.id, { reply: e.target.value })}
              />
            </div>
            <button
              type="button"
              disabled={project.labels.length <= 2}
              aria-label={`Remove ${l.name || `answer ${i + 1}`}`}
              onClick={() =>
                edit((p) => ({
                  ...p,
                  labels: p.labels.filter((x) => x.id !== l.id),
                  examples: p.examples.filter((x) => x.label !== l.id),
                }))
              }
              className="grid h-12 w-7 shrink-0 cursor-pointer place-items-center text-[1.2rem] text-[#9a9a9a] hover:text-[#8a2525] disabled:cursor-default disabled:opacity-25"
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      {project.labels.length < LIMITS.labels && (
        <button
          type="button"
          onClick={() => edit((p) => ({ ...p, labels: [...p.labels, { id: uid(), name: "", emoji: "✨", reply: "" }] }))}
          className="mt-3 cursor-pointer text-[0.92rem] text-[#1335b8] underline underline-offset-4"
        >
          Add another answer
        </button>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <LabButton onClick={next} disabled={!named}>
          Next: teach it
        </LabButton>
        {!named && <span className="text-[0.88rem] text-[#8a8a8a]">Name your app and every answer first.</span>}
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- 2 Teach */

function Balance({ project }: { project: Project }) {
  const counts = countByLabel(project);
  const values = [...counts.values()];
  const most = Math.max(...values, 1);
  const least = Math.min(...values);
  const lopsided = least >= 1 && most >= least * 2 && most - least >= 3;
  const big = project.labels.find((l) => counts.get(l.id) === most);
  return (
    <div className="rounded-[1.1rem] border border-black/6 bg-[#fbfaf6] p-4">
      <p className="mb-3 text-[0.9rem] text-[#1a1a1a]">Is your data fair?</p>
      <ul className="flex flex-col gap-2">
        {project.labels.map((l) => {
          const n = counts.get(l.id) ?? 0;
          return (
            <li key={l.id} className="grid grid-cols-[7.5rem_1fr_1.6rem] items-center gap-3 text-[0.85rem] text-[#4a4a4a]">
              <span className="truncate">{l.emoji} {l.name || "No name"}</span>
              <span className="h-2 overflow-hidden rounded-full bg-black/6">
                <span className="block h-full rounded-full bg-[#1335b8] transition-[width] duration-300" style={{ width: `${(n / most) * 100}%` }} />
              </span>
              <span className="text-right tabular-nums">{n}</span>
            </li>
          );
        })}
      </ul>
      {lopsided && (
        <p className="mt-3 text-[0.88rem] leading-snug text-[#8a4a12]">
          Your app has seen a lot more of &ldquo;{big?.name}&rdquo;, so it will lean that way. Add more examples of the
          others to make it fair.
        </p>
      )}
    </div>
  );
}

/** Plots how much belief the model puts on the right answer as it learns.
 *  Smoother than counting right and wrong, and it starts at a blind guess. */
function LearningCurve({ history, progress }: { history: History; progress: number }) {
  const n = history.loss.length;
  const upto = Math.max(2, Math.round(n * progress));
  const line = history.loss
    .slice(0, upto)
    .map((loss, i) => `${i === 0 ? "M" : "L"}${((i / Math.max(1, n - 1)) * 300).toFixed(1)} ${(94 - Math.exp(-loss) * 88).toFixed(1)}`)
    .join(" ");
  const right = history.accuracy[upto - 1] ?? 0;
  return (
    <figure className="rounded-[1.1rem] border border-black/6 bg-white p-4">
      <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 text-[0.88rem] text-[#4a4a4a]">
        <span>{progress < 1 ? "Learning…" : `Done. It went over your examples ${n} times.`}</span>
        <span className="tabular-nums">gets {Math.round(right * 100)}% of them right</span>
      </figcaption>
      <svg viewBox="0 0 300 100" className="h-24 w-full" preserveAspectRatio="none" role="img" aria-label="How sure it was of the right answers, from the first round to the last">
        {[6, 50, 94].map((y) => (
          <line key={y} x1="0" x2="300" y1={y} y2={y} stroke="rgba(15,15,15,0.08)" vectorEffect="non-scaling-stroke" />
        ))}
        <path d={line} fill="none" stroke="#1335b8" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
      <p className="mt-1 flex justify-between text-[0.78rem] text-[#8a8a8a]">
        <span>First round: guessing</span>
        <span>Last round</span>
      </p>
    </figure>
  );
}

export function TeachStep({
  project,
  edit,
  model,
  stale,
  progress,
  onTrain,
  next,
}: {
  project: Project;
  edit: Edit;
  model: Model | null;
  stale: boolean;
  progress: number | null;
  onTrain: () => void;
  next: () => void;
}) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [check, setCheck] = useState<{ examples: Project["examples"]; result: ReturnType<typeof selfCheck> } | null>(null);
  const counts = countByLabel(project);
  const ready = readyToTrain(project);
  const full = project.examples.length >= LIMITS.examples;
  const wrong = new Map((check && check.examples === project.examples ? check.result.wrong : []).map((w) => [w.id, w.guess]));
  const nameOf = (id: string) => project.labels.find((l) => l.id === id)?.name ?? "";

  const add = (label: string, items: string[]) =>
    edit((p) => ({
      ...p,
      examples: [...p.examples, ...items.map((data) => ({ id: uid(), label, data }))].slice(0, LIMITS.examples),
    }));
  const drop = (id: string) => edit((p) => ({ ...p, examples: p.examples.filter((e) => e.id !== id) }));

  return (
    <div>
      <Heading kicker="Step 2 · Teach" title="Show it examples.">
        {project.kind === "chat"
          ? "Nobody writes rules here. Give it messages people might really send, in the different ways they'd say them. Hindi, English, a mix: whatever people use."
          : "Nobody writes rules here. Draw each thing a few times, a little differently each time: big, small, wobbly, lopsided."}{" "}
        Aim for at least five each.
      </Heading>

      {project.kind === "draw" && (
        <div className="mb-6 grid gap-5 sm:grid-cols-[minmax(0,17rem)_1fr] sm:items-center">
          <Sketchpad strokes={strokes} onChange={setStrokes} hint="Draw one example here" />
          <div>
            <p className="mb-3 text-[0.95rem] text-[#1a1a1a]">{strokes.length ? "What did you draw?" : "Draw, then tell it what it is."}</p>
            <div className="flex flex-wrap gap-2 sm:flex-col sm:items-start">
              {project.labels.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  disabled={!strokes.length || full}
                  onClick={() => {
                    const grid = toGrid(strokes);
                    if (grid) add(l.id, [toBase64(grid)]);
                    setStrokes([]);
                  }}
                  className="ui-button-secondary cursor-pointer disabled:cursor-default disabled:opacity-40"
                  style={{ padding: "0.65rem 1.1rem", background: "#fff" }}
                >
                  <span aria-hidden>{l.emoji}</span> {l.name}
                  <span className="text-[#8a8a8a] tabular-nums">{counts.get(l.id)}</span>
                </button>
              ))}
              <button type="button" onClick={() => setStrokes([])} disabled={!strokes.length} className="cursor-pointer px-2 py-1 text-[0.88rem] text-[#6a6a6a] underline disabled:opacity-30">
                Clear the pad
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {project.labels.map((l) => {
          const mine = project.examples.filter((e) => e.label === l.id);
          return (
            <section key={l.id} className="rounded-[1.1rem] border border-black/6 bg-white p-4" aria-label={l.name}>
              <h3 className="mb-3 flex items-center gap-2 text-[1rem] text-[#0a0a0a]">
                <span aria-hidden>{l.emoji}</span> {l.name}
                <span className="text-[0.82rem] text-[#8a8a8a]">
                  {mine.length === 0 ? "no examples yet" : `${mine.length} example${mine.length === 1 ? "" : "s"}`}
                </span>
              </h3>
              <ul className="flex flex-wrap gap-1.5">
                {mine.map((e) => {
                  const guess = wrong.get(e.id);
                  return project.kind === "chat" ? (
                    <li
                      key={e.id}
                      className="flex max-w-full items-center gap-1.5 rounded-full border py-1 pr-1.5 pl-3 text-[0.88rem]"
                      style={{ borderColor: guess ? "#e5b48a" : "rgba(15,15,15,0.08)", background: guess ? "#fdf1e6" : "#f7f6f1" }}
                      title={guess ? `When hidden, the model guessed ${nameOf(guess)}` : undefined}
                    >
                      <span className="min-w-0 truncate">{e.data}</span>
                      <button type="button" aria-label={`Remove example: ${e.data}`} onClick={() => drop(e.id)} className="grid h-5 w-5 shrink-0 cursor-pointer place-items-center rounded-full text-[#8a8a8a] hover:bg-black/8 hover:text-black">
                        ×
                      </button>
                    </li>
                  ) : (
                    <li key={e.id} className="group relative">
                      <span
                        className="block h-14 w-14 rounded-[0.7rem] border bg-white p-1"
                        style={{ borderColor: guess ? "#d9873f" : "rgba(15,15,15,0.1)", background: guess ? "#fdf1e6" : "#fff" }}
                        title={guess ? `When hidden, the model guessed ${nameOf(guess)}` : undefined}
                      >
                        <GridView data={e.data} className="h-full w-full" />
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove this ${l.name} drawing`}
                        onClick={() => drop(e.id)}
                        className="absolute -top-1.5 -right-1.5 grid h-5 w-5 cursor-pointer place-items-center rounded-full border border-black/10 bg-white text-[0.8rem] leading-none text-[#6a6a6a] hover:text-black"
                      >
                        ×
                      </button>
                    </li>
                  );
                })}
              </ul>
              {project.kind === "chat" && <AddText label={l.name} disabled={full} onAdd={(items) => add(l.id, items)} />}
            </section>
          );
        })}
      </div>

      <div className="mt-5">
        <Balance project={project} />
      </div>

      {check && check.examples === project.examples && (
        <div className="mt-4">
          <Feedback tone={check.result.wrong.length ? "info" : "success"}>
            I hid each example in turn and asked a model that hadn&apos;t seen it. It got{" "}
            <b>
              {check.result.right} of {check.result.total}
            </b>{" "}
            right.{" "}
            {check.result.wrong.length
              ? "The ones in orange tripped it up. Is one in the wrong group? If not, add more examples like it."
              : "Your examples agree with each other. Now try to fool it in the test."}
          </Feedback>
        </div>
      )}

      {model && progress !== null && (
        <div className="mt-4">
          <LearningCurve history={model.model.history} progress={progress} />
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {model && !stale ? (
          <LabButton onClick={next} disabled={progress !== null && progress < 1}>
            Next: test it
          </LabButton>
        ) : (
          <LabButton onClick={onTrain} disabled={!ready}>
            {model ? "Train again" : "Train"}
          </LabButton>
        )}
        {ready && project.examples.length >= 6 && (
          <LabButton variant="secondary" onClick={() => setCheck({ examples: project.examples, result: selfCheck(project) })}>
            Check my data
          </LabButton>
        )}
        {!ready && (
          <span className="text-[0.88rem] text-[#8a8a8a]">
            Every answer needs at least {MIN_PER_LABEL} examples before it can learn.
          </span>
        )}
        {full && <span className="text-[0.88rem] text-[#8a8a8a]">That&apos;s the limit: {LIMITS.examples} examples.</span>}
      </div>
    </div>
  );
}

function AddText({ label, disabled, onAdd }: { label: string; disabled: boolean; onAdd: (items: string[]) => void }) {
  const [draft, setDraft] = useState("");
  const submit = (text: string) => {
    const items = text
      .split(/\n+/)
      .map((t) => t.trim().slice(0, LIMITS.text))
      .filter(Boolean);
    if (items.length) onAdd(items);
    setDraft("");
  };
  return (
    <form
      className="mt-3 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        submit(draft);
      }}
    >
      <input
        aria-label={`Add an example for ${label}`}
        className="ui-input min-w-0 flex-1"
        style={{ padding: "0.6rem 0.9rem" }}
        value={draft}
        disabled={disabled}
        maxLength={LIMITS.text}
        placeholder="Something people might type"
        onChange={(e) => setDraft(e.target.value)}
        onPaste={(e) => {
          const text = e.clipboardData.getData("text");
          if (text.includes("\n")) {
            e.preventDefault();
            submit(text);
          }
        }}
      />
      <LabButton variant="secondary" onClick={() => submit(draft)} disabled={disabled || !draft.trim()}>
        Add
      </LabButton>
    </form>
  );
}

/* ---------------------------------------------------------------- 3 Test */

export function TestStep({
  project,
  model,
  stale,
  tests,
  setTests,
  edit,
  retrain,
  next,
}: {
  project: Project;
  model: Model | null;
  stale: boolean;
  tests: TestResult[];
  setTests: (t: TestResult[]) => void;
  edit: Edit;
  retrain: () => void;
  next: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [asked, setAsked] = useState("");
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [fixing, setFixing] = useState(false);
  const [note, setNote] = useState("");
  const input = useRef<HTMLDivElement>(null);

  const data = useMemo(() => {
    if (project.kind === "chat") return asked;
    const grid = strokes.length ? toGrid(strokes) : null;
    return grid ? toBase64(grid) : "";
  }, [project.kind, asked, strokes]);

  if (!model) {
    return (
      <div>
        <Heading kicker="Step 3 · Test" title="Nothing to test yet." />
        <Feedback tone="info">Teach your app a few examples and press Train first.</Feedback>
      </div>
    );
  }

  const answer = data ? ask(model, data, project.threshold) : null;
  const guess = answer ? model.labels[answer.best] : null;
  const nameOf = (id: string | null) => project.labels.find((l) => l.id === id)?.name ?? "Not sure";
  const right = tests.filter((t) => t.guess === t.truth).length;
  const mixups = new Map<string, number>();
  for (const t of tests) {
    if (t.guess !== t.truth) {
      const k = `${nameOf(t.truth)} taken for ${nameOf(t.guess).toLowerCase()}`;
      mixups.set(k, (mixups.get(k) ?? 0) + 1);
    }
  }

  const reset = () => {
    setAsked("");
    setDraft("");
    setStrokes([]);
    setFixing(false);
    // The answer sits below the pad on phones; once it has gone, bring the pad
    // back for the next try.
    requestAnimationFrame(() => input.current?.scrollIntoView({ block: "nearest" }));
  };
  const record = (truth: string) => {
    if (!answer) return;
    setTests([...tests, { id: uid(), data, guess: answer.label, truth }]);
    if (answer.label !== truth) {
      edit((p) => ({ ...p, examples: [...p.examples, { id: uid(), label: truth, data }].slice(-LIMITS.examples) }));
      setNote(`Added to the ${nameOf(truth)} examples. Train again and see if it learns.`);
    } else setNote("");
    reset();
  };

  return (
    <div>
      <Heading kicker="Step 3 · Test" title="Try to fool it.">
        It already knows its own examples. The real question is how it does with something new. Better still, hand it to a
        friend: they&apos;ll try things you never thought of.
      </Heading>

      {/* overflow-anchor: without it Chrome scrolls the page to keep the score
          boxes still when a result appears, yanking the pad from under the pen. */}
      <div
        ref={input}
        className={`scroll-mt-24 ${project.kind === "draw" ? "grid items-start gap-5 xl:grid-cols-[17rem_minmax(0,1fr)]" : ""}`}
        style={{ overflowAnchor: "none" }}
      >
        {project.kind === "chat" ? (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              setAsked(draft.trim());
              setFixing(false);
              setNote("");
            }}
          >
            <input
              aria-label="Something new to ask"
              className="ui-input min-w-0 flex-1"
              value={draft}
              maxLength={LIMITS.text}
              placeholder="Type something you haven't taught it"
              onChange={(e) => setDraft(e.target.value)}
            />
            <button type="submit" className="ui-button shrink-0 cursor-pointer" style={{ padding: "0.6rem 1.2rem" }} disabled={!draft.trim()}>
              Ask
            </button>
          </form>
        ) : (
          <Sketchpad
            strokes={strokes}
            onChange={(s) => {
              setStrokes(s);
              setFixing(false);
              setNote("");
            }}
            hint="Draw something new"
            className="max-w-[17rem]"
          />
        )}

        <div>
          {note && (
            <div className={`flex flex-wrap items-center gap-3 ${project.kind === "chat" ? "mt-4" : ""}`}>
              <Feedback tone="info">{note}</Feedback>
              {stale && <LabButton onClick={retrain}>Train again</LabButton>}
            </div>
          )}

          {answer && guess && (
            <Verdict
              project={project}
              model={model}
              data={data}
              answer={answer}
              fixing={fixing}
              setFixing={setFixing}
              onRecord={record}
              onSkip={reset}
              className={project.kind === "chat" ? "mt-5" : ""}
            />
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-[1.1rem] border border-black/6 bg-[#fbfaf6] p-4">
          <p className="text-[0.9rem] text-[#1a1a1a]">Test score</p>
          <p className="mt-1 text-[2rem] leading-none tracking-[-0.03em] text-[#0a0a0a] tabular-nums" style={{ fontFamily: "var(--font-display)" }}>
            {tests.length ? `${right} of ${tests.length}` : "No tests yet"}
          </p>
          <div className="mt-3 flex flex-wrap gap-1.5" aria-hidden>
            {tests.map((t) => (
              <span key={t.id} className="h-2.5 w-2.5 rounded-full" style={{ background: t.guess === t.truth ? "#1335b8" : "#d9873f" }} />
            ))}
          </div>
          {tests.length > 0 && (
            <button type="button" onClick={() => setTests([])} className="mt-3 cursor-pointer text-[0.82rem] text-[#6a6a6a] underline">
              Start the score again
            </button>
          )}
          {mixups.size > 0 && (
            <ul className="mt-3 text-[0.86rem] leading-relaxed text-[#8a4a12]">
              {[...mixups].map(([k, n]) => (
                <li key={k}>
                  {k}
                  {n > 1 ? `, ${n} times` : ""}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-[1.1rem] border border-black/6 bg-[#fbfaf6] p-4">
          <label className="block text-[0.9rem] text-[#1a1a1a]" htmlFor="sure">
            How sure must it be before it answers?
          </label>
          <div className="mt-3 flex items-center gap-3">
            <input
              id="sure"
              type="range"
              min={0}
              max={90}
              step={5}
              value={Math.round(project.threshold * 100)}
              onChange={(e) => edit((p) => ({ ...p, threshold: Number(e.target.value) / 100 }))}
              className="min-w-0 flex-1 accent-[#1335b8]"
            />
            <span className="w-11 text-right text-[0.95rem] tabular-nums">{Math.round(project.threshold * 100)}%</span>
          </div>
          <p className="mt-2 text-[0.85rem] leading-snug text-[#5a5a5a]">
            Low means it always guesses, even when it has no idea. High means it admits &ldquo;I don&apos;t know&rdquo;
            more often. Which is safer for your app?
          </p>
          <input
            aria-label="What it says when it isn't sure"
            className="ui-input mt-3 w-full"
            style={{ padding: "0.55rem 0.85rem", fontSize: "0.88rem" }}
            maxLength={LIMITS.reply}
            value={project.fallback}
            onChange={(e) => edit((p) => ({ ...p, fallback: e.target.value }))}
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <LabButton onClick={next}>Next: publish</LabButton>
        {tests.length < 5 && <span className="text-[0.88rem] text-[#8a8a8a]">Try at least five new things before you share it.</span>}
      </div>
    </div>
  );
}

function Verdict({
  project,
  model,
  data,
  answer,
  fixing,
  setFixing,
  onRecord,
  onSkip,
  className,
}: {
  project: Project;
  model: Model;
  data: string;
  answer: Answer;
  fixing: boolean;
  setFixing: (v: boolean) => void;
  onRecord: (truth: string) => void;
  onSkip: () => void;
  className: string;
}) {
  const guess = model.labels[answer.best];
  const name = project.labels.find((l) => l.id === guess)?.name ?? "";
  const skip = (text: string) => (
    <button type="button" onClick={onSkip} className="cursor-pointer px-2 text-[0.88rem] text-[#6a6a6a] underline">
      {text}
    </button>
  );
  return (
    <div className={`rounded-[1.1rem] border border-black/6 bg-white p-4 sm:p-5 ${className}`}>
      <p className="text-[1.15rem] text-[#0a0a0a]">
        {answer.label ? "It says " : "It isn't sure. Its best guess is "}
        <b className="font-medium">{name}</b>
      </p>
      <ul className="mt-3.5 flex flex-col gap-2">
        {project.labels.map((l) => {
          const pr = answer.probs[model.labels.indexOf(l.id)] ?? 0;
          return (
            <li key={l.id} className="grid grid-cols-[minmax(5.5rem,7.5rem)_1fr_2.6rem] items-center gap-3 text-[0.85rem] text-[#4a4a4a]">
              <span className="truncate">{l.emoji} {l.name}</span>
              <span className="h-2 overflow-hidden rounded-full bg-black/6">
                <span className="block h-full rounded-full" style={{ width: `${pr * 100}%`, background: l.id === guess ? "#1335b8" : "#a9b6e4" }} />
              </span>
              <span className="text-right tabular-nums">{Math.round(pr * 100)}%</span>
            </li>
          );
        })}
      </ul>

      <Why model={model} data={data} label={answer.best} name={name} />

      <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-black/6 pt-4">
        {!fixing ? (
          <>
            {answer.label && <span className="mr-1 text-[0.92rem] text-[#4a4a4a]">Was it right?</span>}
            <LabButton variant="secondary" onClick={() => (answer.label ? onRecord(answer.label) : setFixing(true))}>
              {answer.label ? "Yes" : "Tell it the answer"}
            </LabButton>
            {answer.label && (
              <LabButton variant="secondary" onClick={() => setFixing(true)}>
                No
              </LabButton>
            )}
            {skip("Skip")}
          </>
        ) : (
          <>
            <span className="mr-1 text-[0.92rem] text-[#4a4a4a]">What should it have said?</span>
            {project.labels
              .filter((l) => l.id !== answer.label)
              .map((l) => (
                <LabButton key={l.id} variant="secondary" onClick={() => onRecord(l.id)}>
                  {l.emoji} {l.name}
                </LabButton>
              ))}
            {skip("None of these")}
          </>
        )}
      </div>
    </div>
  );
}

function Why({ model, data, label, name }: { model: Model; data: string; label: number; name: string }) {
  if (model.kind === "draw") {
    return (
      <div className="mt-5 flex items-center gap-4 border-t border-black/6 pt-4">
        <GridView data={data} heat={explainDraw(model.model, fromBase64(data), label)} className="h-24 w-24 shrink-0 rounded-[0.7rem] border border-black/8 bg-white" />
        <p className="text-[0.9rem] leading-relaxed text-[#4a4a4a]">
          <b className="font-medium text-[#0a0a0a]">Why?</b> This is all it sees: 256 squares. Blue squares made it say{" "}
          {name.toLowerCase()}. Orange ones argued against it.
        </p>
      </div>
    );
  }
  const parts = explainText(model.model, data, label);
  const peak = Math.max(...parts.map((p) => Math.abs(p.push)), 0.6);
  const unknown = parts.filter((p) => !p.known);
  return (
    <div className="mt-5 border-t border-black/6 pt-4">
      <p className="mb-2.5 text-[0.9rem] text-[#4a4a4a]">
        <b className="font-medium text-[#0a0a0a]">Why?</b> Darker blue words made it say {name.toLowerCase()}. Orange ones argued
        against it.
      </p>
      <p className="flex flex-wrap gap-1.5">
        {parts.map((p) => {
          const strength = Math.min(1, Math.abs(p.push) / peak);
          const blue = p.push >= 0;
          return (
            <span
              key={p.word}
              className="rounded-[0.5rem] px-2 py-1 text-[0.95rem]"
              style={{
                background: blue ? `rgba(19,53,184,${0.05 + strength * 0.75})` : `rgba(217,102,43,${0.08 + strength * 0.5})`,
                color: blue && strength > 0.5 ? "#fff" : "#1a1a1a",
                borderBottom: p.known ? "none" : "2px dotted rgba(15,15,15,0.4)",
              }}
            >
              {p.word}
            </span>
          );
        })}
      </p>
      {unknown.length > 0 && (
        <p className="mt-2.5 text-[0.85rem] leading-snug text-[#6a6a6a]">
          It has never seen {unknown.length === 1 ? "the dotted word" : "the dotted words"}. It doesn&apos;t know what words
          mean, only which ones turned up in your examples.
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------- 4 Publish */

export function PublishStep({
  project,
  model,
  stale,
  edit,
  link,
  onLink,
  children,
}: {
  project: Project;
  model: Model | null;
  stale: boolean;
  edit: Edit;
  link: string | null;
  onLink: () => void;
  children?: ReactNode;
}) {
  const [copied, setCopied] = useState(false);
  if (!model || stale) {
    return (
      <div>
        <Heading kicker="Step 4 · Publish" title="Almost there." />
        <Feedback tone="info">
          {model ? "You changed the examples since it last learned. Go back to Teach and train again." : "Train your app before you publish it."}
        </Feedback>
      </div>
    );
  }
  const message = `I built an AI app called ${project.title.trim()}. Try to fool it: ${link}`;
  return (
    <div>
      <Heading kicker="Step 4 · Publish" title="Put your name on it.">
        Your app gets its own link that works on any phone. The whole thing, examples included, is packed inside the link
        itself. Nothing is uploaded to us.
      </Heading>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Made by" note="First name or nickname only">
          <input
            className="ui-input w-full"
            value={project.by}
            maxLength={LIMITS.by}
            placeholder="Your first name"
            onChange={(e) => edit((p) => ({ ...p, by: e.target.value }))}
          />
        </Field>
        <div>
          <p className="mb-1.5 text-[0.9rem] text-[#1a1a1a]">Colour</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {THEMES.map((t, i) => (
              <button
                key={t.name}
                type="button"
                aria-label={t.name}
                aria-pressed={project.theme === i}
                onClick={() => edit((p) => ({ ...p, theme: i }))}
                className="h-9 w-9 cursor-pointer rounded-full border-2"
                style={{ background: t.ink, borderColor: project.theme === i ? "#0a0a0a" : "transparent", boxShadow: "inset 0 0 0 2px #fff" }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6">
        {!link ? (
          <LabButton onClick={onLink}>Get my link</LabButton>
        ) : (
          <div className="rounded-[1.1rem] border border-[rgba(19,53,184,0.22)] bg-[rgba(19,53,184,0.05)] p-4 sm:p-5">
            <p className="text-[1.1rem] text-[#0a0a0a]">Your app is ready to share.</p>
            <p className="mt-2 truncate rounded-[0.7rem] bg-white px-3 py-2 text-[0.85rem] text-[#5a5a5a]">{link}</p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="ui-button" style={{ padding: "0.6rem 1.1rem" }}>
                Send on WhatsApp
              </a>
              <LabButton
                variant="secondary"
                onClick={() => {
                  void navigator.clipboard.writeText(link).then(() => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  });
                }}
              >
                {copied ? "Copied" : "Copy link"}
              </LabButton>
              <a href={link} target="_blank" rel="noreferrer" className="ui-button-secondary" style={{ padding: "0.6rem 1.1rem" }}>
                Open it
              </a>
            </div>
            {/* For lab computers, which rarely have WhatsApp. */}
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[rgba(19,53,184,0.16)] pt-5 max-sm:hidden">
              <Qr text={link} label={`QR code that opens ${project.title.trim()}`} level="L" pixels={3} />
              <p className="max-w-[13rem] text-[0.95rem] leading-relaxed text-[#4a4a4a]">
                Or scan this with a phone. The code holds your whole app, so nobody needs to type the link.
              </p>
            </div>
          </div>
        )}
        <p className="mt-3 max-w-[36rem] text-[0.85rem] leading-relaxed text-[#6a6a6a]">
          Anyone with the link can use your app and see the examples inside it, so don&apos;t include full names, phone
          numbers or addresses.
        </p>
      </div>
      {children}
    </div>
  );
}
