import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import * as Blockly from "blockly/core";
import * as En from "blockly/msg/en";
import { brandTheme, registerBlocks } from "./blocks";

Blockly.setLocale(En as unknown as Record<string, string>);

export type EditorHandle = {
  workspace: () => Blockly.WorkspaceSvg | null;
  highlight: (id: string | null) => void;
  load: (state: object | null) => void;
  save: () => object | null;
};

type Props = {
  toolbox: string[];
  initial?: object | null;
  maxBlocks?: number;
  onChange?: () => void;
  className?: string;
};

export const BlocklyEditor = forwardRef<EditorHandle, Props>(function BlocklyEditor(
  { toolbox, initial, maxBlocks, onChange, className },
  ref,
) {
  const host = useRef<HTMLDivElement>(null);
  const ws = useRef<Blockly.WorkspaceSvg | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useImperativeHandle(ref, () => ({
    workspace: () => ws.current,
    highlight: (id) => ws.current?.highlightBlock(id),
    load: (state) => {
      if (!ws.current) return;
      ws.current.clear();
      if (state) Blockly.serialization.workspaces.load(state, ws.current);
    },
    save: () => (ws.current ? Blockly.serialization.workspaces.save(ws.current) : null),
  }));

  // Recreate the workspace when the toolbox or block limit changes (new level).
  const key = toolbox.join(",") + "|" + (maxBlocks ?? "");
  useEffect(() => {
    if (!host.current) return;
    registerBlocks();
    const workspace = Blockly.inject(host.current, {
      toolbox: { kind: "flyoutToolbox", contents: toolbox.map((type) => ({ kind: "block", type })) },
      theme: brandTheme(),
      renderer: "zelos",
      media: "/blockly-media/",
      trashcan: true,
      sounds: false,
      maxBlocks: maxBlocks ?? Infinity,
      move: { scrollbars: true, drag: true, wheel: true },
      zoom: { controls: true, startScale: 0.85, maxScale: 1.6, minScale: 0.5 },
      grid: { spacing: 24, length: 2, colour: "#e6e3da", snap: false },
    });
    ws.current = workspace;
    // Lets browser tests load programs; stripped from production builds.
    if (import.meta.env.DEV) (window as unknown as { __labWorkspace: unknown }).__labWorkspace = { workspace, Blockly };
    if (initial) {
      try {
        Blockly.serialization.workspaces.load(initial, workspace);
      } catch {
        workspace.clear();
      }
    }
    const listener = (e: Blockly.Events.Abstract) => {
      if (!e.isUiEvent) onChangeRef.current?.();
    };
    workspace.addChangeListener(listener);
    const ro = new ResizeObserver(() => Blockly.svgResize(workspace));
    ro.observe(host.current);
    return () => {
      ro.disconnect();
      workspace.dispose();
      ws.current = null;
    };
    // `initial` is only read when the workspace is created.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return <div ref={host} className={className} style={{ width: "100%", height: "100%" }} />;
});
