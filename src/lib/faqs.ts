import { PROGRAM, SCHOOL, WEEKEND, rupees } from "./offers";
import { TEACHER_INTRO_CAPS, TRACK_RECORD } from "./team";

// Shown on the pages and copied into their FAQ structured data at build time
// (src/lib/jsonld.ts), so the two can't drift apart.
export type Faq = { q: string; a: string };

const CREDIT = rupees(PROGRAM.price - WEEKEND.price);

export const HOME_FAQS: Faq[] = [
  {
    q: "Does my child need to know coding?",
    a: "No. Students teach an AI with examples, much as you'd teach a person, and the free labs use drag-and-drop blocks. Nobody needs to have typed a line of code before.",
  },
  {
    q: "How much does it cost?",
    a: `The labs and Model Studio are free, with no sign-up. The AI Builder Weekend is ${rupees(WEEKEND.price)} per child, or ${rupees(WEEKEND.groupPrice)} each when two or more book together. The four-week AI Builder Program is ${rupees(PROGRAM.price)}.`,
  },
  {
    q: "Where should we start?",
    a: "Open Model Studio together and spend ten minutes on it. If your child doesn't want to stop, book a weekend. If they finish the weekend with ideas for a bigger project, that's what the program is for.",
  },
  {
    q: "Will this clash with school and tuitions?",
    a: `Weekend classes run ${WEEKEND.time} on Saturday and Sunday. The program meets on weekends too, with an hour or so of project work in between.`,
  },
  {
    q: "Who teaches?",
    a: `${TEACHER_INTRO_CAPS}, with a team of student mentors. ${TRACK_RECORD}`,
  },
  {
    q: "Is it safe for children?",
    a: "Yes. Students build a small AI that knows only what they teach it, so there's no open-ended chatbot involved. Model Studio needs no account, and everything a student makes stays on their own device until they choose to share it.",
  },
];

export const WEEKEND_FAQS: Faq[] = [
  {
    q: "Does my child need to know coding?",
    a: "No. They teach an AI with examples, much as you'd teach a person. Curiosity and a steady internet connection are enough.",
  },
  {
    q: "What do we need at home?",
    a: "A laptop or tablet with Chrome is best, and a phone works too. There's nothing to install. Earphones help if the house is busy.",
  },
  {
    q: "Will my child be chatting with ChatGPT?",
    a: "No. They build their own small AI, and it knows only what they teach it. There are no accounts, no open-ended chatbots, and nothing they make leaves their device until they share it.",
  },
  {
    q: "What if it isn't right for my child?",
    a: "Cancel any time before the weekend starts and we refund everything. If your child doesn't enjoy Saturday's class, tell us that evening and we'll still refund the full fee.",
  },
  {
    q: "What if we can't make one of the days?",
    a: "Tell us and we'll move your seat to another weekend, once, at no cost.",
  },
  {
    q: "Do you record the class?",
    a: "No. We don't record the children or publish pictures of them.",
  },
  {
    q: "What comes after the weekend?",
    a: `Whatever they like: Model Studio stays free. Students who want a bigger project can join the four-week AI Builder Program from ${PROGRAM.starts}. It costs ${rupees(PROGRAM.price)}, or ${CREDIT} if they've done a weekend, because we take the weekend fee off.`,
  },
];

export const SCHOOL_FAQS: Faq[] = [
  {
    q: "How does a school weekend work?",
    a: `You pick a weekend in January and forward our note to parents. Classes run ${SCHOOL.weekendTime} on Saturday and Sunday, online. Parents book on our site at ${rupees(WEEKEND.groupPrice)} per child and pay us directly, so the school handles no money. We run it for ${SCHOOL.weekendMin} students or more. If fewer book, each family chooses between a seat in our open class and a full refund. If ${SCHOOL.freeTrainingFrom} or more join, your teachers get the three-hour session free.`,
  },
  {
    q: "Is this a CBSE course?",
    a: "No. We're an independent company, not affiliated with or endorsed by CBSE. The session is in-house training that your school arranges and records. We give you the agenda, attendance sheet and certificates for your file.",
  },
  {
    q: "What does our computer lab need?",
    a: "Computers with Chrome and an internet connection. Two students can share one. Once Model Studio has opened, it keeps working even if the internet drops. There's nothing to install, and no webcams, admin rights or student logins are needed.",
  },
  {
    q: "What student data do you collect?",
    a: "None. Model Studio runs inside the browser. Students don't sign up, and what they make stays on the computer unless they choose to share a link.",
  },
  {
    q: "We follow ICSE or a state board. Does it still fit?",
    a: "Yes. The lessons follow CBSE's published outcomes for Classes 6 to 8, but the ideas are the same everywhere: data, patterns, testing and fairness.",
  },
  {
    q: "Where can you come in person?",
    a: "Kanpur, Lucknow and Ranchi. Elsewhere we teach live into your computer lab over a video call, with your teacher in the room.",
  },
  {
    q: "How does payment work?",
    a: "Half confirms the date and the other half is due on the day, by UPI or bank transfer. We send an invoice.",
  },
  {
    q: "What if we have more than 60 students?",
    a: `Add ${rupees(SCHOOL.extraStudent)} for each extra student. For more than one lab's worth we run a second session the same day.`,
  },
];
