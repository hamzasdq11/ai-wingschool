import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Logo } from "../../components/Logo";
import { AppScreen } from "../../labs/studio/AppScreen";
import { pack, trainProject, unpack, uid, type Kind, type Model, type Project } from "../../labs/studio/project";
import { BLANKS, STARTERS } from "../../labs/studio/starters";
import { PlanStep, PublishStep, TeachStep, TestStep, type TestResult } from "../../labs/studio/steps";
import { store } from "../../labs/util";
import { PAGE_META, SITE_URL, usePageMeta } from "../../lib/seo";

const SAVED = "studio";
const MAX_SAVED = 12;

const STEPS = ["Plan", "Teach", "Test", "Publish"] as const;

const sameData = (a: Project, b: Project) =>
  a.examples === b.examples && a.labels.length === b.labels.length && a.labels.every((l, i) => l.id === b.labels[i].id);

export default function ModelStudio() {
  usePageMeta(PAGE_META.labStudio);
  const [params, setParams] = useSearchParams();
  const [saved, setSaved] = useState<Project[]>(() => store.get<Project[]>(SAVED, []));
  const [open, setOpen] = useState<Project | null>(() => {
    const starter = STARTERS.find((s) => s.key === params.get("start"));
    return starter ? starter.build() : null;
  });
  const [badLink, setBadLink] = useState(false);

  // A shared app opens here with its whole project in the hash: "remix".
  useEffect(() => {
    const code = window.location.hash.slice(1);
    if (!code) return;
    let live = true;
    void unpack(code).then((p) => {
      if (!live) return;
      if (p) setOpen({ ...p, by: "" });
      else setBadLink(true);
      window.history.replaceState(null, "", window.location.pathname);
    });
    return () => {
      live = false;
    };
  }, []);

  // Fetched early, so Publish still works if a school's internet drops midway.
  useEffect(() => {
    void import("qrcode-generator").catch(() => {});
  }, []);

  const save = useCallback((p: Project) => {
    setSaved((prev) => {
      const next = [p, ...prev.filter((x) => x.id !== p.id)].slice(0, MAX_SAVED);
      store.set(SAVED, next);
      return next;
    });
  }, []);

  const start = (p: Project) => {
    setBadLink(false);
    setOpen(p);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-[#f4f3ee]">
      <header className="sticky top-0 z-30 flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-black/6 bg-white/92 px-4 py-3 backdrop-blur sm:px-6">
        <Link to="/" className="no-underline" aria-label="AI Wingschool home">
          <Logo height={36} />
        </Link>
        <div className="flex min-w-0 flex-1 items-baseline gap-3">
          <Link to="/labs" className="section-kicker no-underline hover:text-black max-sm:hidden" style={{ letterSpacing: "0.18em" }}>
            Labs /
          </Link>
          <h1 className="truncate text-[1.15rem] tracking-[-0.02em] text-[#0a0a0a]" style={{ fontFamily: "var(--font-display)" }}>
            Model Studio
          </h1>
        </div>
        {open && (
          <button
            type="button"
            onClick={() => {
              setOpen(null);
              setParams({}, { replace: true });
            }}
            className="ui-button-secondary cursor-pointer"
            style={{ padding: "0.55rem 1rem" }}
          >
            All projects
          </button>
        )}
      </header>

      {open ? (
        <Workbench key={open.id} initial={open} onSave={save} />
      ) : (
        <Shelf
          saved={saved}
          badLink={badLink}
          onOpen={start}
          onDelete={(id) =>
            setSaved((prev) => {
              const next = prev.filter((p) => p.id !== id);
              store.set(SAVED, next);
              return next;
            })
          }
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------ choosing a project */

function KindArt({ kind }: { kind: Kind }) {
  return kind === "chat" ? (
    <svg viewBox="0 0 220 120" className="h-full w-full" aria-hidden>
      <rect width="220" height="120" fill="#dfe7fb" />
      <rect x="104" y="18" width="92" height="26" rx="13" fill="#1335b8" />
      <rect x="116" y="28" width="58" height="6" rx="3" fill="#fff" opacity="0.85" />
      <rect x="24" y="54" width="112" height="44" rx="14" fill="#fff" />
      <rect x="38" y="67" width="74" height="6" rx="3" fill="#b9c6f0" />
      <rect x="38" y="80" width="50" height="6" rx="3" fill="#b9c6f0" />
    </svg>
  ) : (
    <svg viewBox="0 0 220 120" className="h-full w-full" aria-hidden>
      <rect width="220" height="120" fill="#fbe8d8" />
      <rect x="28" y="18" width="84" height="84" rx="14" fill="#fff" />
      <g fill="none" stroke="#0a0a0a" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M46 62c10-17 32-17 43 0-11 16-33 16-43 0Z" />
        <path d="M89 62l13-10v21L89 62Z" />
        <path d="M57 59h.1" strokeWidth="5" />
      </g>
      <path d="M126 60h20m-7-7 7 7-7 7" fill="none" stroke="#b3541e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="158" y="44" width="42" height="32" rx="16" fill="#b3541e" />
      <path d="m171 60 6 6 11-12" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Shelf({
  saved,
  badLink,
  onOpen,
  onDelete,
}: {
  saved: Project[];
  badLink: boolean;
  onOpen: (p: Project) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <main className="mx-auto max-w-6xl px-5 pt-10 pb-20 sm:px-6 sm:pt-14">
      {badLink && (
        <p role="alert" className="mb-8 rounded-[1rem] border border-[#f1d0d0] bg-[#fbecec] px-4 py-3 text-[0.95rem] text-[#8a2525]">
          That link is incomplete or needs a newer browser, so the project couldn&apos;t open. Ask for the link again, or
          start one below.
        </p>
      )}
      <h2 className="section-heading max-w-3xl">
        Train an AI. <em>Turn it into an app.</em>
      </h2>
      <p className="section-body mt-5 max-w-2xl">
        Give it examples, watch it learn, test it on things it has never seen, then send your app to anyone with a link. No
        typing code, no sign-up, and it all runs on your own device.
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-2">
        {(["chat", "draw"] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => onOpen(BLANKS[k]())}
            className="group cursor-pointer overflow-hidden rounded-[1.4rem] border border-black/6 bg-white text-left transition-shadow hover:shadow-[0_14px_44px_rgba(19,53,184,0.12)]"
          >
            <span className="block aspect-[11/5] overflow-hidden border-b border-black/5">
              <KindArt kind={k} />
            </span>
            <span className="block p-6">
              <span className="block text-[1.6rem] leading-tight tracking-[-0.03em] text-[#0a0a0a]" style={{ fontFamily: "var(--font-display)" }}>
                {k === "chat" ? "Build a chatbot" : "Build a drawing reader"}
              </span>
              <span className="mt-2 block text-[0.95rem] leading-relaxed text-[#4a4a4a]">
                {k === "chat"
                  ? "It reads a message, works out what the person wants, and answers."
                  : "It looks at a doodle, decides what it is, and reacts."}
              </span>
              <span className="mt-4 block text-[0.92rem] text-[#1335b8]">Start from scratch →</span>
            </span>
          </button>
        ))}
      </div>

      {saved.length > 0 && (
        <section className="mt-14">
          <h3 className="mb-4 text-[1.25rem] tracking-[-0.02em] text-[#0a0a0a]">Your projects</h3>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((p) => (
              <li key={p.id} className="flex items-center gap-3 rounded-[1.1rem] border border-black/6 bg-white p-3.5">
                <button type="button" onClick={() => onOpen(p)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[0.8rem] bg-[#eef1fb] text-[1.35rem]" aria-hidden>
                    {p.labels[0]?.emoji || "✨"}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[1rem] text-[#0a0a0a]">{p.title || "Untitled"}</span>
                    <span className="block text-[0.82rem] text-[#7a7a7a]">
                      {p.kind === "chat" ? "Chatbot" : "Drawing reader"}, {p.examples.length} examples
                    </span>
                  </span>
                </button>
                <button type="button" aria-label={`Delete ${p.title || "project"}`} onClick={() => onDelete(p.id)} className="cursor-pointer px-1.5 text-[1.15rem] text-[#a3a3a3] hover:text-[#8a2525]">
                  ×
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[0.82rem] text-[#8a8a8a]">Saved in this browser only.</p>
        </section>
      )}

      <section className="mt-14">
        <h3 className="mb-4 text-[1.25rem] tracking-[-0.02em] text-[#0a0a0a]">Or start from one of these</h3>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STARTERS.map((s) => (
            <li key={s.key}>
              <button
                type="button"
                onClick={() => onOpen(s.build())}
                className="flex h-full w-full cursor-pointer flex-col rounded-[1.1rem] border border-black/6 bg-white p-5 text-left transition-shadow hover:shadow-[0_10px_32px_rgba(19,53,184,0.10)]"
              >
                <span className="section-kicker mb-2" style={{ letterSpacing: "0.16em" }}>
                  {s.kind === "chat" ? "Chatbot" : "Drawing"}
                </span>
                <span className="text-[1.15rem] tracking-[-0.02em] text-[#0a0a0a]">{s.title}</span>
                <span className="mt-1.5 text-[0.9rem] leading-relaxed text-[#5a5a5a]">{s.blurb}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

/* ------------------------------------------------------------ building it */

function Workbench({ initial, onSave }: { initial: Project; onSave: (p: Project) => void }) {
  const [project, setProject] = useState(initial);
  const [step, setStep] = useState(0);
  const [trained, setTrained] = useState<{ model: Model; from: Project } | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [tests, setTests] = useState<TestResult[]>([]);
  const [link, setLink] = useState<{ url: string; of: Project } | null>(null);
  const top = useRef<HTMLDivElement>(null);

  const edit = useCallback(
    (change: (p: Project) => Project) => {
      setProject((prev) => ({ ...change(prev), updated: Date.now() }));
    },
    [setProject],
  );

  useEffect(() => {
    if (project === initial) return;
    const t = setTimeout(() => onSave(project), 400);
    return () => clearTimeout(t);
  }, [project, initial, onSave]);

  // Learning takes milliseconds. The curve is replayed slowly enough to see.
  useEffect(() => {
    if (progress === null || progress >= 1) return;
    const t = setTimeout(() => setProgress(Math.min(1, progress + 0.045)), 45);
    return () => clearTimeout(t);
  }, [progress]);

  const trainNow = () => {
    setTrained({ model: trainProject(project), from: project });
    setProgress(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.02);
  };

  const go = (i: number) => {
    setStep(i);
    top.current?.scrollIntoView({ block: "start" });
  };

  const model = trained?.model ?? null;
  const stale = trained ? !sameData(trained.from, project) : false;
  const learning = progress !== null && progress < 1;
  // The preview keeps running on the last training, even mid-edit.
  const shown: Project = trained && stale ? { ...project, labels: trained.from.labels.map((l) => project.labels.find((x) => x.id === l.id) ?? l) } : project;

  return (
    <main ref={top} className="mx-auto grid max-w-7xl scroll-mt-24 gap-6 px-4 pt-6 pb-20 sm:px-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.85fr)] lg:gap-10 lg:pt-8">
      <div className="min-w-0">
        <ol className="mb-7 grid grid-cols-4 gap-1.5 rounded-[1.1rem] border border-black/6 bg-white p-1.5">
          {STEPS.map((name, i) => (
            <li key={name}>
              <button
                type="button"
                aria-current={step === i ? "step" : undefined}
                onClick={() => go(i)}
                className="w-full cursor-pointer rounded-[0.8rem] px-2 py-2.5 text-[0.9rem] transition-colors"
                style={{ background: step === i ? "#1335b8" : "transparent", color: step === i ? "#fff" : "#4a4a4a" }}
              >
                <span className="mr-1.5 opacity-60 max-sm:hidden">{i + 1}</span>
                {name}
              </button>
            </li>
          ))}
        </ol>

        {step === 0 && <PlanStep project={project} edit={edit} next={() => go(1)} />}
        {step === 1 && (
          <TeachStep project={project} edit={edit} model={model} stale={stale} progress={progress} onTrain={trainNow} next={() => go(2)} />
        )}
        {step === 2 && (
          <TestStep
            project={shown}
            model={learning ? null : model}
            stale={stale}
            tests={tests}
            setTests={setTests}
            edit={edit}
            retrain={() => {
              setTrained({ model: trainProject(project), from: project });
              setProgress(1);
            }}
            next={() => go(3)}
          />
        )}
        {step === 3 && (
          <PublishStep
            project={project}
            model={model}
            stale={stale}
            edit={edit}
            link={link && link.of === project ? link.url : null}
            onLink={() => {
              const of = project;
              void pack({ ...of, id: uid() }).then((code) => setLink({ url: `${SITE_URL}/play#${code}`, of }));
            }}
          >
            <aside className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-[1.1rem] border border-black/6 bg-white p-5">
              <p className="max-w-[30rem] text-[0.95rem] leading-relaxed text-[#4a4a4a]">
                <b className="font-medium text-[#0a0a0a]">Want to build something bigger?</b> In the AI Builder Weekend you
                design, test and launch your own app with a teacher, live online over two mornings.
              </p>
              <Link to="/weekend" className="ui-button" style={{ padding: "0.65rem 1.2rem" }}>
                See the weekend
              </Link>
            </aside>
          </PublishStep>
        )}
      </div>

      <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
        <p className="section-kicker mb-3">Your app, live</p>
        <AppScreen key={trained ? trained.from.updated : "none"} project={shown} model={learning ? null : model} />
        {stale && !learning && (
          <p className="mt-3 text-[0.85rem] leading-snug text-[#8a4a12]">
            You&apos;ve changed the examples. It won&apos;t know about them until you train again.
          </p>
        )}
      </aside>
    </main>
  );
}
