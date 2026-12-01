import { useEffect, useRef, useState } from "react";
import { BlocklyEditor, type EditorHandle } from "../../labs/BlocklyEditor";
import { Feedback, LabButton, LabShell } from "../../labs/LabShell";
import { sleep, store } from "../../labs/util";
import { readProgram, type Node } from "../../labs/program";
import { PAGE_META, usePageMeta } from "../../lib/seo";

const SIZE = 400;

type Seg = { x1: number; y1: number; x2: number; y2: number; colour: string; width: number; id: string };
type Turtle = { x: number; y: number; heading: number }; // heading 0 = up, clockwise

type Challenge = {
  title: string;
  brief: string;
  start: Turtle;
  // Reference solution in the same mini-language, used to draw the target.
  reference?: Node[];
};

const mv = (d: number): Node => ({ id: "", type: "sk_move", fields: { DIST: d }, inputs: {} });
const rt = (deg: number): Node => ({ id: "", type: "sk_turn", fields: { DIR: "right", DEG: deg }, inputs: {} });
const rep = (n: number, body: Node[]): Node => ({ id: "", type: "sk_repeat", fields: { TIMES: n }, inputs: { DO: body } });

const CHALLENGES: Challenge[] = [
  { title: "Square", brief: "Draw a square with sides of 100 px.", start: { x: 150, y: 250, heading: 0 }, reference: [rep(4, [mv(100), rt(90)])] },
  { title: "Triangle", brief: "Draw a triangle with sides of 150 px. How far must the turtle turn at each corner?", start: { x: 125, y: 280, heading: 0 }, reference: [rep(3, [mv(150), rt(120)])] },
  { title: "Hexagon", brief: "Draw a hexagon with sides of 80 px. The turns always add up to 360°.", start: { x: 160, y: 270, heading: 0 }, reference: [rep(6, [mv(80), rt(60)])] },
  { title: "Star", brief: "Draw a five-point star with lines of 200 px. Hint: turn 144° at each point.", start: { x: 130, y: 260, heading: 72 }, reference: [rep(5, [mv(200), rt(144)])] },
  { title: "Flower", brief: "Repeat a square 12 times, turning 30° in between. Nested loops!", start: { x: 200, y: 200, heading: 0 }, reference: [rep(12, [rep(4, [mv(80), rt(90)]), rt(30)])] },
  { title: "Free sky", brief: "No target. Draw anything you like.", start: { x: 200, y: 200, heading: 0 } },
];

function trace(program: Node[], start: Turtle) {
  let t = { ...start };
  let colour = "#1335b8";
  let width = 4;
  let pen = true;
  let steps = 0;
  const segs: Seg[] = [];
  const poses: { t: Turtle; id: string; seg?: Seg }[] = [];
  const run = (nodes: Node[]) => {
    for (const n of nodes) {
      if (++steps > 5000) return;
      switch (n.type) {
        case "sk_move": {
          const d = Number(n.fields.DIST);
          const r = (t.heading * Math.PI) / 180;
          const nt = { ...t, x: t.x + Math.sin(r) * d, y: t.y - Math.cos(r) * d };
          const seg = pen ? { x1: t.x, y1: t.y, x2: nt.x, y2: nt.y, colour, width, id: n.id } : undefined;
          if (seg) segs.push(seg);
          t = nt;
          poses.push({ t, id: n.id, seg });
          break;
        }
        case "sk_turn": {
          const deg = Number(n.fields.DEG) * (n.fields.DIR === "left" ? -1 : 1);
          t = { ...t, heading: t.heading + deg };
          poses.push({ t, id: n.id });
          break;
        }
        case "sk_repeat":
          for (let i = 0; i < Number(n.fields.TIMES); i++) run(n.inputs.DO ?? []);
          break;
        case "sk_colour":
          colour = String(n.fields.COLOUR);
          break;
        case "sk_width":
          width = Number(n.fields.WIDTH);
          break;
        case "sk_pen":
          pen = n.fields.PEN === "down";
          break;
      }
    }
  };
  run(program);
  return { segs, poses };
}

// Overlap of the two drawings as thick strokes, ignoring colour and width.
function similarity(a: Seg[], b: Seg[]) {
  const raster = (segs: Seg[]) => {
    const c = document.createElement("canvas");
    c.width = c.height = SIZE / 2;
    const g = c.getContext("2d")!;
    g.scale(0.5, 0.5);
    g.lineCap = "round";
    g.lineWidth = 12;
    g.strokeStyle = "#000";
    for (const s of segs) {
      g.beginPath();
      g.moveTo(s.x1, s.y1);
      g.lineTo(s.x2, s.y2);
      g.stroke();
    }
    return g.getImageData(0, 0, c.width, c.height).data;
  };
  const pa = raster(a);
  const pb = raster(b);
  let inter = 0;
  let union = 0;
  for (let i = 3; i < pa.length; i += 4) {
    const x = pa[i] > 64;
    const y = pb[i] > 64;
    if (x && y) inter++;
    if (x || y) union++;
  }
  return union ? inter / union : 0;
}

function draw(ctx: CanvasRenderingContext2D, target: Seg[], segs: Seg[], turtle: Turtle) {
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const s of target) {
    ctx.strokeStyle = "rgba(19,53,184,0.13)";
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
  }
  for (const s of segs) {
    ctx.strokeStyle = s.colour;
    ctx.lineWidth = s.width;
    ctx.beginPath();
    ctx.moveTo(s.x1, s.y1);
    ctx.lineTo(s.x2, s.y2);
    ctx.stroke();
  }
  // Turtle: a small paper plane pointing along its heading.
  ctx.save();
  ctx.translate(turtle.x, turtle.y);
  ctx.rotate((turtle.heading * Math.PI) / 180);
  ctx.fillStyle = "#e0713a";
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(9, 10);
  ctx.lineTo(0, 5);
  ctx.lineTo(-9, 10);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export default function SkySketch() {
  usePageMeta(PAGE_META.labSkySketch);
  const [idx, setIdx] = useState(() => Math.min(store.get("sk:challenge", 0), CHALLENGES.length - 1));
  const [done, setDone] = useState<number[]>(() => store.get("sk:done", []));
  const [speed, setSpeed] = useState(3);
  const [running, setRunning] = useState(false);
  const [msg, setMsg] = useState<{ tone: "info" | "success" | "error"; text: string } | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const editor = useRef<EditorHandle>(null);
  const runId = useRef(0);
  const ch = CHALLENGES[idx];
  const target = ch.reference ? trace(ch.reference, ch.start).segs : [];

  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (ctx) draw(ctx, target, [], ch.start);
    // target is derived from idx
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  const pick = (i: number) => {
    runId.current++;
    setRunning(false);
    setIdx(i);
    store.set("sk:challenge", i);
    setMsg(null);
  };

  const reset = () => {
    runId.current++;
    setRunning(false);
    editor.current?.highlight(null);
    const ctx = canvas.current?.getContext("2d");
    if (ctx) draw(ctx, target, [], ch.start);
  };

  const run = async () => {
    const ws = editor.current?.workspace();
    const ctx = canvas.current?.getContext("2d");
    if (!ws || !ctx) return;
    const id = ++runId.current;
    setRunning(true);
    setMsg(null);
    const { segs, poses } = trace(readProgram(ws), ch.start);
    const drawn: Seg[] = [];
    const delay = [0, 220, 110, 45, 12, 0][speed];
    for (const p of poses) {
      if (runId.current !== id) return;
      if (p.seg) drawn.push(p.seg);
      if (delay) {
        editor.current?.highlight(p.id);
        draw(ctx, target, drawn, p.t);
        await sleep(delay);
      }
    }
    if (runId.current !== id) return;
    draw(ctx, target, segs, poses.at(-1)?.t ?? ch.start);
    editor.current?.highlight(null);
    setRunning(false);
    if (!ch.reference) {
      setMsg({ tone: "info", text: `Your drawing has ${segs.length} line${segs.length === 1 ? "" : "s"}. Try changing colours and widths.` });
      return;
    }
    const score = similarity(segs, target);
    if (score > 0.86) {
      const next = [...new Set([...done, idx])];
      setDone(next);
      store.set("sk:done", next);
      setMsg({ tone: "success", text: `Match! ${Math.round(score * 100)}% overlap with the target.` });
    } else {
      setMsg({ tone: "error", text: `Not quite: ${Math.round(score * 100)}% overlap. Compare your lines with the faint target.` });
    }
  };

  return (
    <LabShell
      title="Sky Sketch"
      controls={
        <div className="flex flex-wrap items-center gap-1.5">
          {CHALLENGES.map((c, i) => (
            <button
              key={c.title}
              type="button"
              onClick={() => pick(i)}
              className="rounded-full border px-3 py-1.5 text-[0.82rem]"
              style={{
                borderColor: i === idx ? "#1335b8" : "rgba(0,0,0,0.14)",
                background: i === idx ? "#1335b8" : done.includes(i) ? "#e8f4ef" : "#fff",
                color: i === idx ? "#fff" : "#0a0a0a",
              }}
            >
              {done.includes(i) && i !== idx ? "✓ " : ""}
              {c.title}
            </button>
          ))}
        </div>
      }
      subtitle={
        <>
          <strong className="font-medium text-black">{ch.title}.</strong> {ch.brief}
        </>
      }
      stage={
        <>
          <canvas
            ref={canvas}
            width={SIZE}
            height={SIZE}
            className="mx-auto aspect-square w-full max-w-[420px] rounded-[0.9rem]"
            style={{ background: "#f7f9ff", border: "1px solid #e6e3da" }}
            aria-label="Drawing canvas"
          />
          <div className="flex flex-wrap items-center gap-2">
            <LabButton onClick={run} disabled={running}>▶ Run</LabButton>
            <LabButton variant="secondary" onClick={reset}>Reset</LabButton>
            <label className="ml-auto flex items-center gap-2 text-[0.85rem] text-[#6a6a6a]">
              Speed
              <input type="range" min={1} max={5} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} />
            </label>
          </div>
          {msg && <Feedback tone={msg.tone}>{msg.text}</Feedback>}
        </>
      }
      editor={
        <BlocklyEditor
          ref={editor}
          toolbox={["sk_move", "sk_turn", "sk_repeat", "sk_colour", "sk_width", "sk_pen"]}
        />
      }
    />
  );
}
