import { contributions, predict, train, type Features, type History, type Net, type Sample } from "./model.ts";

// Words plus overlapping three-letter pieces, so "timings" still helps when the
// examples only said "timing". Works for any script, including Devanagari.

export function words(text: string): string[] {
  return (
    text
      .normalize("NFC")
      .toLowerCase()
      .match(/[\p{L}\p{M}\p{N}]+/gu) ?? []
  ).slice(0, 60);
}

function pieces(word: string): string[] {
  const padded = `^${word}$`;
  const chars = Array.from(padded);
  if (chars.length <= 3) return [];
  const out: string[] = [];
  for (let i = 0; i + 3 <= chars.length; i++) out.push(chars.slice(i, i + 3).join(""));
  return out;
}

export type TextModel = { net: Net; history: History; vocab: Map<string, number>; rarity: Float64Array };

// Everyday glue words carry little meaning; they start with less say.
const COMMON = new Set(
  "a an the is are am was be to of in on at for and or it this that i my me you your we us our do does did can could will would please with from have has had hai ka ki ke ko se mein main aur kya".split(" "),
);

function wordFeatures(word: string): [string, number][] {
  const weight = COMMON.has(word) ? 0.25 : 1;
  const parts = pieces(word);
  const out: [string, number][] = [[`w:${word}`, weight]];
  for (const p of parts) out.push([`p:${p}`, (weight * 0.75) / Math.sqrt(parts.length)]);
  return out;
}

function vectorise(text: string, vocab: Map<string, number>, rarity: Float64Array): Features {
  const x = new Map<number, number>();
  for (const word of words(text)) {
    for (const [name, value] of wordFeatures(word)) {
      const id = vocab.get(name);
      if (id !== undefined) x.set(id, Math.max(x.get(id) ?? 0, value * rarity[id]));
    }
  }
  let norm = 0;
  for (const v of x.values()) norm += v * v;
  // Long messages shouldn't shout louder than short ones, but a message made
  // mostly of unknown words should stay quiet, so the floor matters.
  const scale = 2.4 / Math.max(Math.sqrt(norm), 1);
  return { ids: [...x.keys()], values: [...x.values()].map((v) => v * scale) };
}

export type TextRow = { text: string; y: number };

export function trainText(rows: TextRow[], classes: number): TextModel {
  const vocab = new Map<string, number>();
  const seenIn: number[] = [];
  for (const r of rows) {
    const names = new Set(words(r.text).flatMap((w) => wordFeatures(w).map(([n]) => n)));
    for (const n of names) {
      let id = vocab.get(n);
      if (id === undefined) {
        id = vocab.size;
        vocab.set(n, id);
      }
      seenIn[id] = (seenIn[id] ?? 0) + 1;
    }
  }
  const rarity = Float64Array.from(seenIn, (n) => 0.6 + 0.4 * Math.log((1 + rows.length) / (1 + n)));
  const samples: Sample[] = rows.map((r) => ({ x: vectorise(r.text, vocab, rarity), y: r.y }));
  const { net, history } = train(samples, classes, vocab.size, { epochs: 180, rate: 1.6, decay: 0.002 });
  return { net, history, vocab, rarity };
}

export function askText(m: TextModel, text: string): { probs: number[]; known: number; total: number } {
  const ws = words(text);
  const known = ws.filter((w) => m.vocab.has(`w:${w}`)).length;
  return { probs: predict(m.net, vectorise(text, m.vocab, m.rarity)), known, total: ws.length };
}

/** Exact per-word push toward `label` (positive) or away from it (negative). */
export function explainText(m: TextModel, text: string, label: number): { word: string; push: number; known: boolean }[] {
  const x = vectorise(text, m.vocab, m.rarity);
  const push = contributions(m.net, x, label);
  const seen = new Set<string>();
  const out: { word: string; push: number; known: boolean }[] = [];
  for (const word of words(text)) {
    if (seen.has(word)) continue;
    seen.add(word);
    let sum = 0;
    for (const [name] of wordFeatures(word)) {
      const id = m.vocab.get(name);
      if (id !== undefined) sum += push.get(id) ?? 0;
    }
    out.push({ word, push: sum, known: m.vocab.has(`w:${word}`) });
  }
  return out;
}
