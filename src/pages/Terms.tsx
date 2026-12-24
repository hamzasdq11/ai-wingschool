import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY } from "../lib/contact";
import { PROGRAM, SCHOOL, WEEKEND, rupees } from "../lib/offers";
import { PAGE_META, usePageMeta } from "../lib/seo";

const sections = [
  {
    title: "About Wingschool",
    body: "Wingschool runs live online AI classes for school students, runs sessions for schools and their teachers, and publishes free browser-based labs.",
  },
  {
    title: "The free labs",
    body: "The labs on this site are free, need no account and run in your browser. They are provided as they are, for learning, and we may add, change or retire one at any time. When you publish a Model Studio project, the whole project travels inside the link. Anyone who has the link can open it, so leave out names, phone numbers and anything private.",
  },
  {
    title: "Booking a weekend",
    body: `A parent or guardian must make the booking. The price is ${rupees(WEEKEND.price)} per child, or ${rupees(WEEKEND.groupPrice)} each when two or more children are booked together. We hold a seat for 24 hours; it's confirmed once we've received the payment and told you so.`,
  },
  {
    title: "Refunds for weekends",
    body: `Cancel before the first class starts and we refund everything. If your child attends on Saturday and it isn't right for them, tell us by 9 pm that day and we still refund everything. You can move a booking to another weekend once, at no cost, if you tell us before it starts. If we cancel a class, you choose between a full refund and another date. A weekend for one school needs ${SCHOOL.weekendMin} students. If fewer book, you choose between a seat in the open class and a full refund. Refunds go back the way you paid, within seven days.`,
  },
  {
    title: "The AI Builder Program",
    body: `The program costs ${rupees(PROGRAM.price)}. If your child has done a weekend, we take the weekend fee off. We confirm the seat, the dates and the fee with you before any payment is due. You can have a full refund until the end of the first weekend of classes. After that the fee isn't refundable unless we cancel.`,
  },
  {
    title: "Sessions for schools",
    body: "Half the fee confirms the date and the rest is due on the day. A school can move its date once, at no cost, with three working days' notice. If a school cancels a week or more before the date, we refund the advance; closer than that, it carries over to a new date.",
  },
  {
    title: "In class",
    body: "Parents are welcome to sit in at any time. We don't record classes, and we ask families not to either, because other people's children are in them. We expect everyone to be kind; if a student makes the class unsafe or unpleasant for others, we'll speak to the parent and may end their place.",
  },
  {
    title: "Content on this site",
    body: "We keep dates, prices and descriptions current, but they may change between batches; what we confirm to you when you book is what applies. The Wingschool name, logo and site content belong to AI Wingschool. What a student makes belongs to the student.",
  },
];

export function Terms() {
  usePageMeta(PAGE_META.terms);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="section-shell relative z-10">
        <div className="mx-auto max-w-3xl">
          <p className="section-kicker mb-4">Legal</p>
          <h1 className="section-heading mb-4">Terms of Use.</h1>
          <p className="ui-caption mb-12">Last updated: December 2026</p>

          <p className="section-body mb-12">
            The short version: the labs are free, you can cancel a weekend
            for a full refund, and what your child makes is theirs. Here's
            the longer version.
          </p>

          <div className="flex flex-col gap-10">
            {sections.map((s) => (
              <div key={s.title}>
                <h2 className="ui-h3 mb-3">{s.title}</h2>
                <p className="ui-body">{s.body}</p>
              </div>
            ))}

            <div>
              <h2 className="ui-h3 mb-3">Contact</h2>
              <p className="ui-body">
                Questions about these terms? Write to{" "}
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="underline"
                  style={{ color: "#1335b8" }}
                >
                  {CONTACT_EMAIL}
                </a>{" "}
                or call {CONTACT_PHONE_DISPLAY}.
              </p>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
