import { useEffect, useRef } from "react";
import { BYTES, GRID, bit, type Point, type Stroke } from "./draw.ts";
import { fromBase64 } from "./project.ts";

const LINE = 0.045; // pen width as a share of the pad

/** Finger, pen or mouse drawing surface. Points are stored from 0 to 1. */
export function Sketchpad({
  strokes,
  onChange,
  ink = "#0a0a0a",
  hint,
  className = "",
}: {
  strokes: Stroke[];
  onChange: (strokes: Stroke[]) => void;
  ink?: string;
  hint?: string;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const live = useRef<Stroke | null>(null);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const paint = () => {
      const size = el.clientWidth;
      const ratio = window.devicePixelRatio || 1;
      el.width = size * ratio;
      el.height = size * ratio;
      const ctx = el.getContext("2d");
      if (!ctx) return;
      ctx.scale(size * ratio, size * ratio);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = LINE;
      ctx.strokeStyle = ink;
      for (const s of strokes) trace(ctx, s);
    };
    paint();
    const watch = new ResizeObserver(paint);
    watch.observe(el);
    return () => watch.disconnect();
  }, [strokes, ink]);

  const at = (e: React.PointerEvent): Point => {
    const box = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)),
      y: Math.min(1, Math.max(0, (e.clientY - box.top) / box.height)),
    };
  };

  const finish = () => {
    const s = live.current;
    live.current = null;
    if (s) onChange([...strokes, s]);
  };

  return (
    <div className={`relative aspect-square w-full ${className}`}>
      <canvas
        ref={canvas}
        role="img"
        aria-label="Drawing pad"
        className="absolute inset-0 h-full w-full cursor-crosshair rounded-[1.1rem] border border-black/10 bg-white"
        style={{ touchAction: "none" }}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          const p = at(e);
          live.current = [p];
          const ctx = e.currentTarget.getContext("2d");
          if (ctx) trace(ctx, [p]);
        }}
        onPointerMove={(e) => {
          const s = live.current;
          if (!s) return;
          const p = at(e);
          const last = s[s.length - 1];
          if (Math.hypot(p.x - last.x, p.y - last.y) < 0.004) return;
          s.push(p);
          const ctx = e.currentTarget.getContext("2d");
          if (ctx) trace(ctx, [last, p]);
        }}
        onPointerUp={finish}
        onPointerCancel={finish}
      />
      {strokes.length === 0 && hint && (
        <p className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center text-[0.95rem] text-[#a3a3a3]">
          {hint}
        </p>
      )}
    </div>
  );
}

function trace(ctx: CanvasRenderingContext2D, s: Stroke) {
  ctx.beginPath();
  ctx.moveTo(s[0].x, s[0].y);
  if (s.length === 1) ctx.lineTo(s[0].x + 0.0001, s[0].y);
  for (let i = 1; i < s.length; i++) ctx.lineTo(s[i].x, s[i].y);
  ctx.stroke();
}

/** What the model really sees: the 16x16 grid. `heat` tints each square by
 *  how much it pushed toward (blue) or away from (orange) the answer. */
export function GridView({ data, heat, className = "" }: { data: string; heat?: Float64Array; className?: string }) {
  const bits = fromBase64(data);
  if (bits.length < BYTES) return null;
  let peak = 0;
  if (heat) for (const v of heat) peak = Math.max(peak, Math.abs(v));
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      const on = bit(bits, x, y);
      const h = heat ? heat[y * GRID + x] / (peak || 1) : 0;
      if (!on && Math.abs(h) < 0.08) continue;
      const fill = heat ? (h >= 0 ? "#1335b8" : "#d9662b") : "#1a1a1a";
      const opacity = heat ? (on ? 0.25 + 0.75 * Math.min(1, Math.abs(h) * 1.4) : Math.min(0.35, Math.abs(h) * 0.5)) : 1;
      cells.push(<rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={fill} opacity={opacity} />);
    }
  }
  return (
    <svg viewBox={`0 0 ${GRID} ${GRID}`} className={className} aria-hidden shapeRendering="crispEdges">
      {cells}
    </svg>
  );
}
