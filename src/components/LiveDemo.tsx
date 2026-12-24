import { useMemo } from "react";
import { AppScreen } from "../labs/studio/AppScreen";
import { trainProject } from "../labs/studio/project";
import { STARTERS } from "../labs/studio/starters";

/** A working Studio app on a sales page, trained in the visitor's browser. */
export function LiveDemo({ starter }: { starter: string }) {
  const app = useMemo(() => {
    const project = (STARTERS.find((s) => s.key === starter) ?? STARTERS[0]).build();
    return { project, model: trainProject(project) };
  }, [starter]);
  return <AppScreen project={app.project} model={app.model} />;
}
