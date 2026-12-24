import { argmax } from "./model.ts";
import { BYTES, askDraw, trainDraw, type DrawModel } from "./draw.ts";
import { askText, trainText, type TextModel } from "./text.ts";

export type Kind = "chat" | "draw";

export type Label = { id: string; name: string; emoji: string; reply: string };

/** `data` is the message itself, or a 16x16 drawing as base64. */
export type Example = { id: string; label: string; data: string };

export type Project = {
  id: string;
  kind: Kind;
  title: string;
  problem: string;
  by: string;
  theme: number;
  /** Below this confidence the app says `fallback` instead of guessing. */
  threshold: number;
  fallback: string;
  labels: Label[];
  examples: Example[];
  updated: number;
};

export const LIMITS = {
  labels: 6,
  examples: 90,
  title: 40,
  problem: 160,
  by: 24,
  name: 24,
  reply: 220,
  text: 140,
};

export const THEMES = [
  { name: "Royal", ink: "#1335b8", wash: "#dfe7fb" },
  { name: "Dusk", ink: "#6b3fa0", wash: "#ebe3f6" },
  { name: "Leaf", ink: "#1d6b52", wash: "#dcefe6" },
  { name: "Saffron", ink: "#b3541e", wash: "#fbe8d8" },
  { name: "Rose", ink: "#a8325a", wash: "#f9e0e8" },
  { name: "Ink", ink: "#22252e", wash: "#e4e4e0" },
];

export const uid = () => Math.random().toString(36).slice(2, 10);

const clip = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

/* ---------- base64 ---------- */

export function toBase64(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

export function fromBase64(text: string): Uint8Array {
  const raw = atob(text);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

const urlSafe = (b64: string) => b64.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
const fromUrlSafe = (s: string) => {
  const b = s.replaceAll("-", "+").replaceAll("_", "/");
  return b + "=".repeat((4 - (b.length % 4)) % 4);
};

/* ---------- one model, either kind ---------- */

export type Model =
  | { kind: "chat"; labels: string[]; model: TextModel }
  | { kind: "draw"; labels: string[]; model: DrawModel };

export type Answer = {
  probs: number[];
  best: number;
  /** null when the app isn't sure enough to answer. */
  label: string | null;
  confidence: number;
};

export function trainProject(p: Project, examples = p.examples): Model {
  const labels = p.labels.map((l) => l.id);
  const index = new Map(labels.map((id, i) => [id, i]));
  const usable = examples.filter((e) => index.has(e.label));
  if (p.kind === "chat") {
    const rows = usable.map((e) => ({ text: e.data, y: index.get(e.label)! }));
    return { kind: "chat", labels, model: trainText(rows, labels.length) };
  }
  const rows = usable.map((e) => ({ bits: fromBase64(e.data), y: index.get(e.label)! }));
  return { kind: "draw", labels, model: trainDraw(rows, labels.length) };
}

export function ask(m: Model, data: string, threshold: number): Answer {
  const probs = m.kind === "chat" ? askText(m.model, data).probs : askDraw(m.model, fromBase64(data));
  const best = argmax(probs);
  const confidence = probs[best] ?? 0;
  return { probs, best, confidence, label: confidence >= threshold ? m.labels[best] : null };
}

export const MIN_PER_LABEL = 3;

export function countByLabel(p: Project): Map<string, number> {
  const out = new Map(p.labels.map((l) => [l.id, 0]));
  for (const e of p.examples) out.set(e.label, (out.get(e.label) ?? 0) + 1);
  return out;
}

export function readyToTrain(p: Project): boolean {
  const counts = [...countByLabel(p).values()];
  return p.labels.length >= 2 && counts.every((c) => c >= MIN_PER_LABEL);
}

/**
 * Hide a fifth of the examples, train on the rest, and see whether the hidden
 * ones come out right. Repeat until each has had a turn. Returns the ids the
 * model got wrong: often a mislabelled or one-of-a-kind example.
 */
export function selfCheck(p: Project): { right: number; total: number; wrong: { id: string; guess: string }[] } {
  const folds = 5;
  const order = p.labels.flatMap((l) => p.examples.filter((e) => e.label === l.id));
  const wrong: { id: string; guess: string }[] = [];
  let right = 0;
  for (let f = 0; f < folds; f++) {
    const hidden = order.filter((_, i) => i % folds === f);
    if (hidden.length === 0) continue;
    const m = trainProject(p, order.filter((_, i) => i % folds !== f));
    for (const e of hidden) {
      const a = ask(m, e.data, 0);
      if (m.labels[a.best] === e.label) right++;
      else wrong.push({ id: e.id, guess: m.labels[a.best] });
    }
  }
  return { right, total: order.length, wrong };
}

/* ---------- packing a project into a link ---------- */

type Packed = [
  version: 1,
  kind: 0 | 1,
  title: string,
  problem: string,
  by: string,
  theme: number,
  threshold: number,
  fallback: string,
  labels: [name: string, emoji: string, reply: string][],
  /** Messages per label, or one base64 run of 32-byte drawings per label. */
  examples: (string[] | string)[],
];

async function pump(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

export async function pack(p: Project): Promise<string> {
  const examples = p.labels.map((l) => {
    const mine = p.examples.filter((e) => e.label === l.id);
    if (p.kind === "chat") return mine.map((e) => e.data);
    const all = new Uint8Array(mine.length * BYTES);
    mine.forEach((e, i) => all.set(fromBase64(e.data).subarray(0, BYTES), i * BYTES));
    return toBase64(all);
  });
  const packed: Packed = [
    1,
    p.kind === "chat" ? 0 : 1,
    p.title,
    p.problem,
    p.by,
    p.theme,
    Math.round(p.threshold * 100),
    p.fallback,
    p.labels.map((l) => [l.name, l.emoji, l.reply]),
    examples,
  ];
  const bytes = new TextEncoder().encode(JSON.stringify(packed));
  if (typeof CompressionStream === "undefined") return "j" + urlSafe(toBase64(bytes));
  return "z" + urlSafe(toBase64(await pump(bytes, new CompressionStream("deflate-raw"))));
}

export async function unpack(code: string): Promise<Project | null> {
  try {
    const raw = fromBase64(fromUrlSafe(code.slice(1)));
    if (raw.length > 60_000) return null;
    const bytes = code[0] === "z" ? await pump(raw, new DecompressionStream("deflate-raw")) : raw;
    if (bytes.length > 200_000) return null;
    const d = JSON.parse(new TextDecoder().decode(bytes)) as Packed;
    if (d[0] !== 1 || !Array.isArray(d[8]) || !Array.isArray(d[9])) return null;
    const kind: Kind = d[1] === 0 ? "chat" : "draw";
    const labels: Label[] = d[8].slice(0, LIMITS.labels).map(([name, emoji, reply]) => ({
      id: uid(),
      name: clip(name, LIMITS.name),
      emoji: clip(emoji, 8),
      reply: clip(reply, LIMITS.reply),
    }));
    if (labels.length < 2) return null;
    const examples: Example[] = [];
    labels.forEach((l, i) => {
      const group = d[9][i];
      if (kind === "chat" && Array.isArray(group)) {
        for (const t of group) examples.push({ id: uid(), label: l.id, data: clip(t, LIMITS.text) });
      } else if (kind === "draw" && typeof group === "string") {
        const all = fromBase64(group);
        for (let o = 0; o + BYTES <= all.length; o += BYTES) {
          examples.push({ id: uid(), label: l.id, data: toBase64(all.subarray(o, o + BYTES)) });
        }
      }
    });
    return {
      id: uid(),
      kind,
      title: clip(d[2], LIMITS.title) || "Untitled app",
      problem: clip(d[3], LIMITS.problem),
      by: clip(d[4], LIMITS.by),
      theme: Number.isInteger(d[5]) && THEMES[d[5]] ? d[5] : 0,
      threshold: Math.min(0.95, Math.max(0, Number(d[6]) / 100 || 0)),
      fallback: clip(d[7], LIMITS.reply),
      labels,
      examples: examples.slice(0, LIMITS.examples),
      updated: Date.now(),
    };
  } catch {
    return null;
  }
}
