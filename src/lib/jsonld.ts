import { HOME_FAQS, SCHOOL_FAQS, WEEKEND_FAQS, type Faq } from "./faqs";
import { BATCHES, PROGRAM, SCHOOL, WEEKEND } from "./offers";
import { SITE_URL } from "./seo";
import { TEACHER_NAME } from "./team";

// Per-page structured data, written into the static HTML by
// scripts/prerender.mjs. Site-wide blocks live in index.html.

const ORG = { "@id": `${SITE_URL}/#organization` };

const faqPage = (faqs: Faq[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
});

const nextDay = (iso: string) => {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
};

export const JSON_LD: Record<string, object[]> = {
  "/": [faqPage(HOME_FAQS)],
  "/weekend": [
    {
      "@context": "https://schema.org",
      "@type": "Course",
      name: WEEKEND.name,
      description:
        "A live online weekend for Classes 6 to 12. Each student picks a problem, trains an AI on examples they collect, tests it on things it has never seen, and publishes it as an app with its own link.",
      url: `${SITE_URL}/weekend`,
      provider: ORG,
      educationalLevel: WEEKEND.classes,
      inLanguage: ["en-IN", "hi-IN"],
      teaches: ["How machines learn from examples", "Collecting fair data", "Testing and improving an AI model", "Publishing an app"],
      offers: {
        "@type": "Offer",
        category: "Paid",
        price: String(WEEKEND.price),
        priceCurrency: "INR",
        url: `${SITE_URL}/weekend#book`,
        availability: "https://schema.org/InStock",
      },
      hasCourseInstance: BATCHES.map((b) => ({
        "@type": "CourseInstance",
        courseMode: "Online",
        startDate: b.starts.slice(0, 10),
        endDate: nextDay(b.starts),
        courseWorkload: "PT5H",
        ...(TEACHER_NAME ? { instructor: { "@type": "Person", name: TEACHER_NAME } } : {}),
      })),
    },
    faqPage(WEEKEND_FAQS),
  ],
  "/schools": [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "AI sessions for schools",
      serviceType: "Teacher training and student AI workshops",
      url: `${SITE_URL}/schools`,
      provider: ORG,
      areaServed: { "@type": "Country", name: "India" },
      offers: [
        { "@type": "Offer", name: "School weekend, per student, paid by parents, from 25 students", price: String(WEEKEND.groupPrice), priceCurrency: "INR" },
        { "@type": "Offer", name: "Teacher session, 3 hours live online, up to 60 teachers", price: String(SCHOOL.teacherSession), priceCurrency: "INR" },
        { "@type": "Offer", name: "AI Build Day, up to 60 students of Classes 6 to 9", price: String(SCHOOL.buildDay), priceCurrency: "INR" },
        { "@type": "Offer", name: "Teacher session and AI Build Day", price: String(SCHOOL.both), priceCurrency: "INR" },
      ],
    },
    faqPage(SCHOOL_FAQS),
  ],
  "/register": [
    {
      "@context": "https://schema.org",
      "@type": "Course",
      name: PROGRAM.name,
      description:
        "Four weeks of live online classes for Classes 6 to 10. Students learn how AI models work and build a project of their own with a mentor, ending with an online showcase for families.",
      url: `${SITE_URL}/register`,
      provider: ORG,
      educationalLevel: "Classes 6 to 10",
      inLanguage: ["en-IN", "hi-IN"],
      offers: { "@type": "Offer", category: "Paid", price: String(PROGRAM.price), priceCurrency: "INR" },
      hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", startDate: "2027-02-06", courseWorkload: "Four weeks of live weekend classes" },
    },
  ],
};
