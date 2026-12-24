import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";
import { AppScreen } from "../labs/studio/AppScreen";
import { trainProject, unpack, type Project } from "../labs/studio/project";
import { PAGE_META, usePageMeta } from "../lib/seo";

/** A student's published app. Everything it needs is in the link's #hash,
 *  which browsers never send to a server; it retrains here on the spot. */
export default function Play() {
  usePageMeta(PAGE_META.play);
  const [state, setState] = useState<{ project: Project | null; code: string } | null>(null);

  useEffect(() => {
    const read = () => {
      const code = window.location.hash.slice(1);
      void unpack(code).then((project) => setState({ project, code }));
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  const project = state?.project ?? null;
  const model = useMemo(() => (project ? trainProject(project) : null), [project]);

  useEffect(() => {
    if (project) document.title = `${project.title}${project.by ? ` by ${project.by}` : ""} | AI Wingschool`;
  }, [project]);

  return (
    <div className="flex min-h-screen flex-col items-center bg-[#f4f3ee] px-4 pt-6 pb-12">
      <Link to="/" className="no-underline" aria-label="AI Wingschool home">
        <Logo height={34} />
      </Link>

      {!state ? (
        <p className="section-kicker mt-32">Loading…</p>
      ) : !project || !model ? (
        <div className="mt-24 max-w-md text-center">
          <h1 className="ui-h2">This app didn&apos;t open.</h1>
          <p className="ui-body mt-4">
            The link looks cut short, or this browser is too old to read it. Ask for the link again, or try Chrome.
          </p>
          <Link to="/labs/studio" className="ui-button mt-7">
            Build one yourself
          </Link>
        </div>
      ) : (
        <main className="mt-6 w-full max-w-[26rem]">
          <h1 className="sr-only">{project.title}</h1>
          <AppScreen project={project} model={model} tall />
          <p className="mt-5 text-center text-[0.92rem] leading-relaxed text-[#4a4a4a]">
            {project.by ? `${project.by} trained this AI` : "A student trained this AI"} with {project.examples.length} examples
            in Model Studio. It runs on this device; nothing you type or draw is sent anywhere.
          </p>
          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link to="/labs/studio" className="ui-button">
              Build your own, free
            </Link>
            <a href={`/labs/studio#${state.code}`} className="ui-button-secondary">
              See inside and remix
            </a>
          </div>
        </main>
      )}
    </div>
  );
}
