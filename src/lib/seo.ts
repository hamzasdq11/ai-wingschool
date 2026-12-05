import { useEffect } from "react";

export const SITE_URL = "https://www.aiwingschool.com";
export const SITE_NAME = "AI Wingschool";

export type PageMeta = {
  /** Canonical path, e.g. "/register". */
  path: string;
  title: string;
  description: string;
  noindex?: boolean;
};

export const PAGE_META = {
  home: {
    path: "/",
    title: "AI Wingschool: Teenagers Learning to Think and Build with AI",
    description:
      "Free block-coding labs for Classes 6–10, plus a live AI Builder Program where students build a real AI project and present it on stage. Mentored by IIT & IIM graduates.",
  },
  register: {
    path: "/register",
    title: "Enrol: AI Builder Program, Classes 6–10 | AI Wingschool",
    description:
      "Enrol in the AI Builder Program: four weeks of live, hands-on classes for Classes 6–10, a real AI project of your own, and Flagship Expo Day. No coding needed to start.",
  },
  privacy: {
    path: "/privacy",
    title: "Privacy Policy | AI Wingschool",
    description:
      "How AI Wingschool collects, uses, and protects the information families share through AI Builder Program enrolments and mentor-call bookings.",
  },
  terms: {
    path: "/terms",
    title: "Terms of Use | AI Wingschool",
    description:
      "The terms that govern use of aiwingschool.com, the free coding labs, and participation in the AI Builder Program.",
  },
  labs: {
    path: "/labs",
    title: "Free Coding & AI Labs for Classes 6–10 | AI Wingschool",
    description:
      "Free, hands-on block-coding labs for Classes 6–10: guide a plane with loops and conditionals, draw with code, and build a spam filter to see how AI learns.",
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
