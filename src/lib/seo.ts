import { useEffect } from "react";

export const SITE_URL = "https://www.aiwingschool.com";

export type PageMeta = {
  /** Canonical path, e.g. "/register". */
  path: string;
  title: string;
  description: string;
  noindex?: boolean;
  /** Preview card for WhatsApp and social links; defaults to /og.jpg. */
  image?: string;
  imageAlt?: string;
};

export const PAGE_META = {
  home: {
    path: "/",
    title: "AI Wingschool: Teenagers Learning to Think and Build with AI",
    description:
      "Students in Classes 6 to 12 train their own AI and turn it into an app. Free labs, a live online weekend for ₹999, and AI sessions for schools.",
  },
  weekend: {
    path: "/weekend",
    title: "AI Builder Weekend: Your Child Builds an AI App, ₹999 | AI Wingschool",
    description:
      "Two live online mornings for Classes 6 to 12. Your child picks a problem, trains an AI, and sends you a link to a working app. January 2027 dates, ₹999.",
    image: "/og/weekend.jpg",
    imageAlt: "This weekend, your child builds an AI app. Live online, Classes 6 to 12, ₹999.",
  },
  schools: {
    path: "/schools",
    title: "AI Training for Teachers and Students, Classes 6 to 8 | AI Wingschool",
    description:
      "A live 3-hour session for your teachers, six ready-to-run AI lessons for Classes 6 to 8, and an AI Build Day for students. From ₹9,999 per school.",
    image: "/og/schools.jpg",
    imageAlt: "AI lessons your teachers can run on Monday. Teacher sessions and student Build Days for schools.",
  },
  pay: {
    path: "/pay",
    title: "Pay for your booking | AI Wingschool",
    description: "Pay for an AI Wingschool booking by UPI.",
    noindex: true,
  },
  register: {
    path: "/register",
    title: "AI Builder Program: Four Weeks, Classes 6–10 | AI Wingschool",
    description:
      "Four weeks of live weekend classes for Classes 6 to 10, from 6 February 2027. Understand how AI works and build a project of your own with a mentor. ₹4,999.",
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy | AI Wingschool",
    description:
      "How AI Wingschool collects, uses and protects the information families and schools share when they book, enrol or use the free labs.",
  },
  terms: {
    path: "/terms",
    title: "Terms of Use | AI Wingschool",
    description:
      "The terms for using aiwingschool.com, the free labs, and our paid weekends, program and school sessions, including refunds.",
  },
  labs: {
    path: "/labs",
    title: "Free AI & Coding Labs for Classes 6 to 12 | AI Wingschool",
    description:
      "Free, hands-on labs for Classes 6 to 12: train an AI and publish it as an app, guide a plane with block code, draw with loops, and build a spam filter.",
  },
  labFlightPath: {
    path: "/labs/flight-path",
    title: "Flight Path: Block Coding Puzzles | AI Wingschool Labs",
    description: "Guide a paper plane to the airport with drag-and-drop code. Six puzzles covering sequences, loops and conditionals.",
  },
  labSkySketch: {
    path: "/labs/sky-sketch",
    title: "Sky Sketch: Draw with Code | AI Wingschool Labs",
    description: "Program a pen to draw squares, stars and flowers with block code, and learn the geometry of turns.",
  },
  labSpamFilter: {
    path: "/labs/spam-filter",
    title: "Spam Filter: Build Your First AI Classifier | AI Wingschool Labs",
    description: "Write rules that sort spam from safe messages, then test them on new data to see how AI models learn and generalise.",
  },
  labStudio: {
    path: "/labs/studio",
    title: "Model Studio: Train an AI and Share It as an App | AI Wingschool Labs",
    description:
      "Teach an AI with your own examples, test it, and publish it as a chatbot or drawing app with a link. Free, no sign-up, and nothing leaves your device.",
  },
  play: {
    path: "/play",
    title: "An AI app built by a student | AI Wingschool",
    description: "A student trained this AI in Model Studio. Try to fool it, then build your own for free.",
    noindex: true,
  },
  notFound: {
    path: "/",
    title: "Page Not Found | AI Wingschool",
    description: "That page doesn't exist. Everything worth finding is on the home page.",
    noindex: true,
  },
  // Internal, key-gated; never prerendered (scripts/prerender.mjs lists
  // its routes explicitly) and never indexed.
  stats: {
    path: "/stats",
    title: "Registrations (internal) | AI Wingschool",
    description: "Internal registration counter.",
    noindex: true,
  },
} satisfies Record<string, PageMeta>;

function upsertMeta(selector: string, create: () => HTMLElement, value: string) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  el.setAttribute("content", value);
}

function namedMeta(name: string, value: string) {
  upsertMeta(`meta[name="${name}"]`, () => {
    const m = document.createElement("meta");
    m.setAttribute("name", name);
    return m;
  }, value);
}

function propertyMeta(property: string, value: string) {
  upsertMeta(`meta[property="${property}"]`, () => {
    const m = document.createElement("meta");
    m.setAttribute("property", property);
    return m;
  }, value);
}

/**
 * Keeps the document head in sync on client-side navigation. On first load
 * the prerendered HTML already carries the right tags; this only matters
 * when the user (or Google's renderer) navigates within the SPA.
 */
export function usePageMeta(meta: PageMeta) {
  useEffect(() => {
    const url = `${SITE_URL}${meta.path === "/" ? "/" : meta.path}`;

    document.title = meta.title;
    namedMeta("description", meta.description);
    namedMeta(
      "robots",
      meta.noindex
        ? "noindex"
        : "index, follow, max-image-preview:large, max-snippet:-1",
    );
    namedMeta("twitter:title", meta.title);
    namedMeta("twitter:description", meta.description);
    propertyMeta("og:title", meta.title);
    propertyMeta("og:description", meta.description);
    propertyMeta("og:url", url);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (meta.noindex) {
      canonical?.remove();
    } else {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.setAttribute("rel", "canonical");
        document.head.appendChild(canonical);
      }
      canonical.setAttribute("href", url);
    }
  }, [meta]);
}
