import { useEffect, useRef, useState } from "react";
import { toGrid, type Stroke } from "./draw.ts";
import { THEMES, ask, toBase64, uid, type Answer, type Model, type Project } from "./project.ts";
import { Sketchpad } from "./Sketchpad.tsx";

/** The finished app, exactly as a visitor sees it. Used in the live preview
 *  and on the published page, so what students test is what they share. */
export function AppScreen({ project, model, tall = false }: { project: Project; model: Model | null; tall?: boolean }) {
  const theme = THEMES[project.theme] ?? THEMES[0];
  return (
    <div
      className={`flex w-full flex-col overflow-hidden rounded-[1.6rem] border border-black/8 bg-white ${tall ? "h-[min(78vh,680px)]" : "h-[520px]"}`}
      style={{ boxShadow: "0 24px 60px -30px rgba(15,15,15,0.28)" }}
    >
      <div className="flex items-center gap-3 px-5 py-4 text-white" style={{ background: theme.ink }}>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/18 text-[1.15rem]" aria-hidden>
          {project.labels[0]?.emoji || "✨"}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[1.05rem] leading-tight">{project.title || "Your app"}</p>
          {project.by && <p className="truncate text-[0.78rem] text-white/75">by {project.by}</p>}
        </div>
      </div>
      {!model ? (
        <div className="grid flex-1 place-items-center px-8 text-center" style={{ background: theme.wash }}>
          <p className="max-w-[16rem] text-[0.95rem] leading-relaxed text-[#4a4a4a]">
            Your app wakes up here once you&apos;ve taught it a few examples and pressed <b>Train</b>.
          </p>
        </div>
      ) : project.kind === "chat" ? (
        <Chat project={project} model={model} ink={theme.ink} wash={theme.wash} />
      ) : (
        <Draw project={project} model={model} ink={theme.ink} wash={theme.wash} />
      )}
    </div>
  );
}

type Line = { id: string; from: "you" | "app"; text: string; emoji?: string };

function Chat({ project, model, ink, wash }: { project: Project; model: Model; ink: string; wash: string }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [draft, setDraft] = useState("");
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [lines]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const a = ask(model, t, project.threshold);
    const label = project.labels.find((l) => l.id === a.label);
    setLines((prev) => [
      ...prev.slice(-30),
      { id: uid(), from: "you", text: t },
      { id: uid(), from: "app", text: label ? label.reply || label.name : project.fallback, emoji: label?.emoji ?? "🤔" },
    ]);
    setDraft("");
  };

  // One real example per answer, so a visitor knows what the app is for.
  const chips = project.labels
    .map((l) => project.examples.find((e) => e.label === l.id)?.data)
    .filter((t): t is string => Boolean(t))
    .slice(0, 4);

  return (
    <>
      <div ref={list} aria-live="polite" className="flex flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-4" style={{ background: wash }}>
        {lines.length === 0 && (
          <div className="m-auto max-w-[18rem] text-center">
            {project.problem && <p className="mb-4 text-[0.92rem] leading-relaxed text-[#4a4a4a]">{project.problem}</p>}
            <p className="section-kicker mb-2.5">Try asking</p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {chips.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => send(c)}
                  className="cursor-pointer rounded-full border border-black/10 bg-white px-3 py-1.5 text-[0.85rem] text-[#1a1a1a] hover:border-black/30"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}
        {lines.map((l) =>
          l.from === "you" ? (
            <p key={l.id} className="ml-auto max-w-[82%] rounded-[1.1rem] rounded-br-[0.3rem] px-3.5 py-2 text-[0.95rem] leading-snug break-words text-white" style={{ background: ink }}>
              {l.text}
            </p>
          ) : (
            <div key={l.id} className="flex max-w-[88%] items-end gap-2">
              <span className="text-[1.25rem] leading-none" aria-hidden>{l.emoji}</span>
              <p className="rounded-[1.1rem] rounded-bl-[0.3rem] bg-white px-3.5 py-2 text-[0.95rem] leading-snug break-words text-[#1a1a1a]">{l.text}</p>
            </div>
          ),
        )}
      </div>
      <form
        className="flex items-center gap-2 border-t border-black/6 bg-white p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(draft);
        }}
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={140}
          aria-label="Message"
          placeholder="Type a message"
          className="ui-input min-w-0 flex-1"
          style={{ borderRadius: "999px", padding: "0.6rem 1rem" }}
        />
        <button type="submit" aria-label="Send" className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-full text-white" style={{ background: ink }}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </form>
    </>
  );
}

function Draw({ project, model, ink, wash }: { project: Project; model: Model; ink: string; wash: string }) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const grid = strokes.length ? toGrid(strokes) : null;
  const answer: Answer | null = grid ? ask(model, toBase64(grid), project.threshold) : null;
  const label = project.labels.find((l) => l.id === answer?.label);
  return (
    <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4" style={{ background: wash }}>
      <Sketchpad
        strokes={strokes}
        onChange={setStrokes}
        ink={ink}
        hint={`Draw here: ${project.labels.map((l) => l.name.toLowerCase()).filter(Boolean).join(", ")}`}
        className="mx-auto max-w-[17.5rem]"
      />
      <div aria-live="polite" className="flex min-h-[5.2rem] items-center gap-3 rounded-[1.1rem] bg-white px-4 py-3">
        {answer ? (
          <>
            <span className="text-[2rem] leading-none" aria-hidden>{label?.emoji ?? "🤔"}</span>
            <div className="min-w-0 flex-1">
              <p className="text-[1.02rem] leading-tight text-[#0a0a0a]">
                {label ? label.name : "Not sure"}
                {label && <span className="ml-2 text-[0.8rem] text-[#8a8a8a]">{Math.round(answer.confidence * 100)}% sure</span>}
              </p>
              <p className="mt-1 text-[0.9rem] leading-snug text-[#4a4a4a]">{label ? label.reply : project.fallback}</p>
            </div>
            <button type="button" onClick={() => setStrokes([])} className="cursor-pointer text-[0.85rem] underline" style={{ color: ink }}>
              Clear
            </button>
          </>
        ) : (
          <p className="text-[0.92rem] leading-snug text-[#6a6a6a]">{project.problem || "It guesses as soon as you lift your finger."}</p>
        )}
      </div>
    </div>
  );
}
