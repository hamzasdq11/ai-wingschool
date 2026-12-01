import { useCallback, useMemo, useRef, useState } from "react";
import { BlocklyEditor, type EditorHandle } from "../../labs/BlocklyEditor";
import { Feedback, LabButton, LabShell } from "../../labs/LabShell";
import { sleep, store } from "../../labs/util";
import { countBlocks, readProgram, type Node } from "../../labs/program";
import { PAGE_META, usePageMeta } from "../../lib/seo";

// 0 = north, 1 = east, 2 = south, 3 = west
type Dir = 0 | 1 | 2 | 3;
const DX = [0, 1, 0, -1];
const DY = [-1, 0, 1, 0];

type Level = {
  title: string;
  goal: string;
  hint: string;
  map: string[]; // '#' storm, '.' sky, 'S' start, 'G' airport
  dir: Dir;
  toolbox: string[];
  maxBlocks: number;
};

const LEVELS: Level[] = [
  {
    title: "First flight",
    goal: "Fly the plane to the airport.",
    hint: "Snap “fly forward” blocks together, one for each square.",
    map: ["########", "#S...G##", "########"],
    dir: 1,
    toolbox: ["fp_forward"],
    maxBlocks: 6,
  },
  {
    title: "Banking turn",
    goal: "The airport is around a corner.",
    hint: "Turns happen on the spot. The plane does not move while it turns.",
    map: ["#######", "#S..###", "###.###", "###.###", "###G###", "#######"],
    dir: 1,
    toolbox: ["fp_forward", "fp_turn"],
    maxBlocks: 8,
  },
  {
    title: "Long haul",
    goal: "A long, straight route, but you only have 3 blocks.",
    hint: "“repeat” runs the blocks inside it again and again.",
    map: ["##########", "#S.......G", "##########"],
    dir: 1,
    toolbox: ["fp_forward", "fp_turn", "fp_repeat"],
    maxBlocks: 3,
  },
  {
    title: "Staircase climb",
    goal: "Climb the staircase in 5 blocks or fewer.",
    hint: "Find the pattern that repeats: forward, turn, forward, turn back.",
    map: ["########", "####G###", "###..###", "##..####", "#S.#####", "########"],
    dir: 1,
    toolbox: ["fp_forward", "fp_turn", "fp_repeat"],
    maxBlocks: 5,
  },
  {
    title: "Fly until you land",
    goal: "Same idea, longer staircase. Use the new loop.",
    hint: "“repeat until at the airport” keeps going and stops the moment you land.",
    map: ["########", "######G#", "#####..#", "####..##", "###..###", "##..####", "#S.#####", "########"],
    dir: 1,
    toolbox: ["fp_forward", "fp_turn", "fp_repeat", "fp_repeat_until"],
    maxBlocks: 5,
  },
  {
    title: "Autopilot",
    goal: "Write one program that steers itself around any bend.",
    hint: "Inside “repeat until”: if clear sky ahead, fly forward; otherwise check left, else turn right.",
    map: ["########", "######G#", "######.#", "####...#", "####.###", "####.###", "#S...###", "########"],
    dir: 1,
    toolbox: ["fp_forward", "fp_turn", "fp_repeat_until", "fp_if_else"],
    maxBlocks: 8,
  },
];

type Pose = { x: number; y: number; dir: Dir };
type Frame = Pose & { id: string };
type Outcome = "landed" | "crashed" | "short" | "loop";

function findStart(level: Level): Pose {
  for (let y = 0; y < level.map.length; y++) {
    const x = level.map[y].indexOf("S");
    if (x >= 0) return { x, y, dir: level.dir };
  }
  throw new Error("level has no start");
}

function simulate(level: Level, program: Node[]): { frames: Frame[]; outcome: Outcome } {
  const open = (x: number, y: number) => level.map[y]?.[x] !== undefined && level.map[y][x] !== "#";
  const atGoal = (p: Pose) => level.map[p.y][p.x] === "G";
  let pose = findStart(level);
  const frames: Frame[] = [];
  let steps = 0;

  class Stop extends Error {
    outcome: Outcome;
    constructor(outcome: Outcome) {
      super(outcome);
      this.outcome = outcome;
    }
  }

  const turned = (d: Dir, side: "left" | "right") => ((d + (side === "left" ? 3 : 1)) % 4) as Dir;
  const clear = (side: string) => {
    const d = side === "ahead" ? pose.dir : turned(pose.dir, side as "left" | "right");
    return open(pose.x + DX[d], pose.y + DY[d]);
  };

  const run = (nodes: Node[]) => {
    for (const n of nodes) {
      if (++steps > 400) throw new Stop("loop");
      switch (n.type) {
        case "fp_forward": {
          const nx = pose.x + DX[pose.dir];
          const ny = pose.y + DY[pose.dir];
          if (!open(nx, ny)) {
            frames.push({ ...pose, x: pose.x + DX[pose.dir] * 0.35, y: pose.y + DY[pose.dir] * 0.35, id: n.id });
            throw new Stop("crashed");
          }
          pose = { ...pose, x: nx, y: ny };
          frames.push({ ...pose, id: n.id });
          if (atGoal(pose)) throw new Stop("landed");
          break;
        }
        case "fp_turn":
          pose = { ...pose, dir: turned(pose.dir, n.fields.DIR as "left" | "right") };
          frames.push({ ...pose, id: n.id });
          break;
        case "fp_repeat":
          for (let i = 0; i < Number(n.fields.TIMES); i++) run(n.inputs.DO ?? []);
          break;
        case "fp_repeat_until":
          while (!atGoal(pose)) {
            if (!(n.inputs.DO ?? []).length) throw new Stop("loop");
            run(n.inputs.DO);
          }
          break;
        case "fp_if_else":
          frames.push({ ...pose, id: n.id });
          run((clear(String(n.fields.DIR)) ? n.inputs.DO : n.inputs.ELSE) ?? []);
          break;
      }
    }
  };

  try {
    run(program);
    return { frames, outcome: "short" };
  } catch (e) {
    if (e instanceof Stop) return { frames, outcome: e.outcome };
    throw e;
  }
}

const CELL = 56;

function Plane({ pose, crashed }: { pose: Pose; crashed: boolean }) {
  const cx = pose.x * CELL + CELL / 2;
  const cy = pose.y * CELL + CELL / 2;
  // The glyph is drawn pointing east (dir 1).
  const rot = (pose.dir - 1) * 90;
  return (
    <g style={{ transform: `translate(${cx}px, ${cy}px) rotate(${rot}deg)`, transition: "transform 260ms ease" }}>
      <g transform={crashed ? "rotate(18)" : undefined}>
        <path d="M-17 -13 L19 0 L-17 13 L-9 0 Z" fill={crashed ? "#dc3f3f" : "#1335b8"} />
        <path d="M-9 0 L19 0 L-6 6 Z" fill="#0d1f6e" opacity="0.55" />
      </g>
    </g>
  );
}

function Stage({ level, pose, crashed }: { level: Level; pose: Pose; crashed: boolean }) {
  const w = level.map[0].length * CELL;
  const h = level.map.length * CELL;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full rounded-[0.9rem]" style={{ background: "#dfe7fb", maxHeight: 460 }} role="img" aria-label="Flight map">
      {level.map.map((row, y) =>
        [...row].map((c, x) => {
          const px = x * CELL;
          const py = y * CELL;
          if (c === "#")
            return (
              <g key={`${x}-${y}`} opacity="0.9">
                <rect x={px} y={py} width={CELL} height={CELL} fill="#9aa6c4" />
                <circle cx={px + 18} cy={py + 32} r={11} fill="#7d89aa" />
                <circle cx={px + 31} cy={py + 25} r={14} fill="#7d89aa" />
                <circle cx={px + 41} cy={py + 34} r={9} fill="#7d89aa" />
              </g>
            );
          return (
            <g key={`${x}-${y}`}>
              <rect x={px + 1} y={py + 1} width={CELL - 2} height={CELL - 2} rx={8} fill="#f7f9ff" />
              {c === "G" && (
                <g>
                  <rect x={px + 10} y={py + 24} width={36} height={10} rx={2} fill="#2f3a55" />
                  <line x1={px + 14} y1={py + 29} x2={px + 42} y2={py + 29} stroke="#fff" strokeWidth={1.5} strokeDasharray="4 3" />
                  <rect x={px + 22} y={py + 8} width={6} height={16} fill="#e0713a" />
                  <rect x={px + 18} y={py + 6} width={14} height={5} rx={1} fill="#e0713a" />
                </g>
              )}
            </g>
          );
        }),
      )}
      <Plane pose={pose} crashed={crashed} />
    </svg>
  );
}

export default function FlightPath() {
  usePageMeta(PAGE_META.labFlightPath);
  const [levelIdx, setLevelIdx] = useState(() => Math.min(store.get("fp:level", 0), LEVELS.length - 1));
  const [solved, setSolved] = useState<number[]>(() => store.get("fp:solved", []));
  const level = LEVELS[levelIdx];
  const start = useMemo(() => findStart(level), [level]);
  const [pose, setPose] = useState<Pose>(start);
  const [crashed, setCrashed] = useState(false);
  const [running, setRunning] = useState(false);
  const [msg, setMsg] = useState<{ tone: "info" | "success" | "error"; text: string } | null>(null);
  const [used, setUsed] = useState(0);
  const editor = useRef<EditorHandle>(null);
  const runId = useRef(0);

  const reset = useCallback(() => {
    runId.current++;
    setRunning(false);
    setPose(findStart(level));
    setCrashed(false);
    editor.current?.highlight(null);
  }, [level]);

  const goTo = (i: number) => {
    runId.current++;
    setRunning(false);
    setLevelIdx(i);
    store.set("fp:level", i);
    setPose(findStart(LEVELS[i]));
    setCrashed(false);
    setMsg(null);
    setUsed(0);
  };

  const run = async () => {
    const ws = editor.current?.workspace();
    if (!ws) return;
    reset();
    const id = ++runId.current;
    setRunning(true);
    setMsg(null);
    const { frames, outcome } = simulate(level, readProgram(ws));
    for (const f of frames) {
      if (runId.current !== id) return;
      editor.current?.highlight(f.id);
      setPose(f);
      await sleep(340);
    }
    if (runId.current !== id) return;
    editor.current?.highlight(null);
    setRunning(false);
    if (outcome === "landed") {
      const next = [...new Set([...solved, levelIdx])];
      setSolved(next);
      store.set("fp:solved", next);
      setMsg({
        tone: "success",
        text: levelIdx < LEVELS.length - 1 ? "Touchdown! On to the next flight." : "Touchdown! You finished every flight. Try Sky Sketch next.",
      });
    } else if (outcome === "crashed") {
      setCrashed(true);
      setMsg({ tone: "error", text: "Turbulence! The plane flew into a storm cloud. Reset and adjust your route." });
    } else if (outcome === "loop") {
      setMsg({ tone: "error", text: "The plane kept circling and never landed. Check what is inside your loop." });
    } else {
      setMsg({ tone: "error", text: "The program ended before the plane reached the airport." });
    }
  };

  return (
    <LabShell
      title="Flight Path"
      controls={
        <div className="flex items-center gap-1.5" aria-label="Levels">
          {LEVELS.map((l, i) => (
            <button
              key={l.title}
              type="button"
              onClick={() => goTo(i)}
              title={l.title}
              className="h-8 w-8 rounded-full border text-[0.85rem] transition-colors"
              style={{
                borderColor: i === levelIdx ? "#1335b8" : "rgba(0,0,0,0.14)",
                background: i === levelIdx ? "#1335b8" : solved.includes(i) ? "#e8f4ef" : "#fff",
                color: i === levelIdx ? "#fff" : "#0a0a0a",
              }}
            >
              {solved.includes(i) && i !== levelIdx ? "✓" : i + 1}
            </button>
          ))}
        </div>
      }
      subtitle={
        <>
          <strong className="font-medium text-black">Flight {levelIdx + 1}: {level.title}.</strong> {level.goal}{" "}
          <span className="text-[#6a6a6a]">Hint: {level.hint}</span>
        </>
      }
      stage={
        <>
          <Stage level={level} pose={pose} crashed={crashed} />
          <div className="flex flex-wrap items-center gap-2">
            <LabButton onClick={run} disabled={running}>▶ Run</LabButton>
            <LabButton variant="secondary" onClick={reset}>Reset</LabButton>
            {msg?.tone === "success" && levelIdx < LEVELS.length - 1 && (
              <LabButton onClick={() => goTo(levelIdx + 1)}>Next flight →</LabButton>
            )}
            <span className="ml-auto text-[0.85rem] text-[#6a6a6a]">
              Blocks: {used} / {level.maxBlocks}
            </span>
          </div>
          {msg && <Feedback tone={msg.tone}>{msg.text}</Feedback>}
        </>
      }
      editor={
        <BlocklyEditor
          key={levelIdx}
          ref={editor}
          toolbox={level.toolbox}
          maxBlocks={level.maxBlocks}
          onChange={() => {
            const ws = editor.current?.workspace();
            if (ws) setUsed(countBlocks(ws));
          }}
        />
      }
    />
  );
}
