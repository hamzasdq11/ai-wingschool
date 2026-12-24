import { toGrid, type Stroke } from "./draw.ts";
import { toBase64, uid, type Example, type Kind, type Project } from "./project.ts";

// Starter projects. Lesson plans link straight to these with
// /labs/studio?start=<key>, so keep the keys stable once printed.

export type Starter = {
  key: string;
  kind: Kind;
  title: string;
  blurb: string;
  build: () => Project;
};

type LabelSeed = { name: string; emoji: string; reply: string; examples?: string[]; draw?: Stroke[][] };

function make(
  kind: Kind,
  title: string,
  problem: string,
  labels: LabelSeed[],
  extra: Partial<Pick<Project, "theme" | "threshold" | "fallback">> = {},
): Project {
  const withIds = labels.map((l) => ({ ...l, id: uid() }));
  const examples: Example[] = withIds.flatMap((l) => [
    ...(l.examples ?? []).map((data) => ({ id: uid(), label: l.id, data })),
    ...(l.draw ?? []).map((s) => ({ id: uid(), label: l.id, data: toBase64(toGrid(s)!) })),
  ]);
  return {
    id: uid(),
    kind,
    title,
    problem,
    by: "",
    theme: extra.theme ?? 0,
    threshold: extra.threshold ?? (kind === "chat" ? 0.5 : 0.6),
    fallback:
      extra.fallback ??
      (kind === "chat" ? "I haven't learned about that yet. Try asking another way?" : "Hmm, I'm not sure. Can you draw it again?"),
    labels: withIds.map(({ id, name, emoji, reply }) => ({ id, name, emoji, reply })),
    examples,
    updated: Date.now(),
  };
}

/* Hand-wobbled shapes, generated the same way every time. */
function wobbler(seed: number) {
  let s = seed;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return (amount: number) => (next() - 0.5) * 2 * amount;
}

function polygon(points: [number, number][], j: (a: number) => number, jitter = 0.12): Stroke {
  const corners = points.map(([x, y]) => ({ x: x + j(jitter), y: y + j(jitter) }));
  corners.push({ x: corners[0].x + j(0.05), y: corners[0].y + j(0.05) });
  const out: Stroke = [];
  for (let i = 0; i + 1 < corners.length; i++) {
    for (let t = 0; t < 8; t++) {
      out.push({
        x: corners[i].x + ((corners[i + 1].x - corners[i].x) * t) / 8 + j(0.015),
        y: corners[i].y + ((corners[i + 1].y - corners[i].y) * t) / 8 + j(0.015),
      });
    }
  }
  return out;
}

function ring(j: (a: number) => number): Stroke {
  const rx = 1 + j(0.14);
  const ry = 1 + j(0.14);
  return Array.from({ length: 27 }, (_, i) => {
    const a = (i / 26) * Math.PI * 2;
    return { x: Math.cos(a) * rx + j(0.03), y: Math.sin(a) * ry + j(0.03) };
  });
}

function shapes(count: number, seed: number, draw: (j: (a: number) => number) => Stroke): Stroke[][] {
  return Array.from({ length: count }, (_, i) => [draw(wobbler(seed + i * 7919))]);
}

export const STARTERS: Starter[] = [
  {
    key: "school-helper",
    kind: "chat",
    title: "School helper",
    blurb: "A chatbot that answers the questions the school office hears every day.",
    build: () =>
      make("chat", "School helper", "New students ask the office the same questions every day.", [
        {
          name: "Greeting",
          emoji: "👋",
          reply: "Hello! Ask me about timings, homework or lost things.",
          examples: ["hi", "hello there", "good morning", "namaste", "hey, how are you"],
        },
        {
          name: "Timings",
          emoji: "🕗",
          reply: "School runs 8:00 am to 2:00 pm. The library stays open till 3:30 pm.",
          examples: [
            "what time does school start",
            "when is lunch break",
            "school timings please",
            "what time does the bus leave",
            "library kab tak khuli hai",
          ],
        },
        {
          name: "Homework",
          emoji: "📚",
          reply: "Homework goes up on the class noticeboard by 3 pm. Ask your class teacher if you were absent.",
          examples: [
            "what is the maths homework",
            "I forgot my science homework",
            "when is the assignment due",
            "homework ki last date kya hai",
            "can I get more time for my project",
          ],
        },
        {
          name: "Lost and found",
          emoji: "🎒",
          reply: "Check the lost and found shelf outside the office, or tell the guard what it looks like.",
          examples: [
            "I lost my water bottle",
            "my id card is missing",
            "did anyone find a blue tiffin",
            "mera bag kho gaya",
            "I left my jacket on the bus",
          ],
        },
      ]),
  },
  {
    key: "bin-buddy",
    kind: "chat",
    title: "Bin buddy",
    blurb: "Type any piece of rubbish and it says which bin it belongs in.",
    build: () =>
      make(
        "chat",
        "Bin buddy",
        "Wet and dry waste get mixed because people aren't sure which bin to use.",
        [
          {
            name: "Wet waste",
            emoji: "🟢",
            reply: "Green bin. It rots, so it can become compost.",
            examples: ["banana peel", "leftover rice", "tea leaves", "vegetable peels", "egg shells", "rotten apple"],
          },
          {
            name: "Dry waste",
            emoji: "🔵",
            reply: "Blue bin. Rinse it first so it can be recycled.",
            examples: ["plastic bottle", "old newspaper", "cardboard box", "chips packet", "milk packet", "glass jar"],
          },
          {
            name: "E-waste",
            emoji: "🔋",
            reply: "Neither bin! Keep it aside for an e-waste collection drive.",
            examples: ["dead battery", "old phone charger", "broken earphones", "tube light", "old laptop"],
          },
        ],
        { theme: 2, threshold: 0.45, fallback: "I don't know that one. Ask an adult, then teach me!" },
      ),
  },
  {
    key: "shape-checker",
    kind: "draw",
    title: "Shape checker",
    blurb: "Draw a shape and it tells you which one. Comes with 18 drawings to learn from.",
    build: () =>
      make(
        "draw",
        "Shape checker",
        "Younger children need someone to check the shapes they draw.",
        [
          { name: "Circle", emoji: "⭕", reply: "That's a circle: no corners, no sides.", draw: shapes(6, 101, ring) },
          {
            name: "Triangle",
            emoji: "🔺",
            reply: "A triangle! Its three angles always add up to 180°.",
            draw: shapes(6, 211, (j) => polygon([[0, -1], [1, 0.8], [-1, 0.8]], j)),
          },
          {
            name: "Square",
            emoji: "🟦",
            reply: "Four equal sides and four right angles. Square.",
            draw: shapes(6, 307, (j) => polygon([[-1, -1], [1, -1], [1, 1], [-1, 1]], j)),
          },
        ],
        { theme: 0 },
      ),
  },
  {
    key: "smile-reader",
    kind: "draw",
    title: "Smile reader",
    blurb: "Teach it happy faces from sad ones. You draw every example yourself.",
    build: () =>
      make(
        "draw",
        "Smile reader",
        "Can a machine tell how a drawing feels?",
        [
          { name: "Happy", emoji: "😊", reply: "Someone's having a good day!" },
          { name: "Sad", emoji: "😢", reply: "Oh no. Draw them a friend?" },
        ],
        { theme: 3 },
      ),
  },
  {
    key: "unfair-critic",
    kind: "chat",
    title: "The unfair critic",
    blurb: "A film critic trained on lopsided data. Find out why it's too nice, then fix it.",
    build: () =>
      make(
        "chat",
        "The unfair critic",
        "This model learned from 12 good reviews and only 3 bad ones. What did that do to it?",
        [
          {
            name: "Loved it",
            emoji: "🍿",
            reply: "Sounds like a hit. I'd buy a ticket!",
            examples: [
              "the songs were wonderful",
              "I laughed the whole time",
              "best film of the year",
              "the ending made me cry happy tears",
              "great acting and a clever story",
              "my whole family enjoyed it",
              "the hero was amazing",
              "beautiful music and dancing",
              "I want to watch it again",
              "such a fun movie",
              "the fight scenes were superb",
              "it kept me smiling",
            ],
          },
          {
            name: "Hated it",
            emoji: "🥱",
            reply: "Ouch. I'll stay home, then.",
            examples: ["it was boring", "I fell asleep", "worst film ever"],
          },
        ],
        { theme: 1, threshold: 0, fallback: "I can't tell." },
      ),
  },
];

export const BLANKS: Record<Kind, () => Project> = {
  chat: () =>
    make("chat", "", "", [
      { name: "", emoji: "💬", reply: "" },
      { name: "", emoji: "✨", reply: "" },
    ]),
  draw: () =>
    make("draw", "", "", [
      { name: "", emoji: "🐱", reply: "" },
      { name: "", emoji: "🐟", reply: "" },
    ]),
};
