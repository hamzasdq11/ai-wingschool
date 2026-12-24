import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY } from "../lib/contact";
import { PAGE_META, usePageMeta } from "../lib/seo";

const sections = [
  {
    title: "What we collect",
    body: "When you ask for a call: a name, a WhatsApp number and the child's class. When you book a weekend: the child's first name and class, and the parent's name, WhatsApp number and, if you give it, email. When a school writes to us: the school, city, and the contact's name, role, phone and email. When a student enrols in the AI Builder Program: their name, class, city, phone, an email we confirm with a one-time code, and what they'd like to build.",
  },
  {
    title: "Children",
    body: "Weekend bookings are made by a parent or guardian, who agrees to us using the child's details to run the class. We ask for as little about a child as we can. We don't record classes or publish pictures of students.",
  },
  {
    title: "The free labs",
    body: "The labs need no account. What you make in them, including everything in Model Studio, is saved on your own device and isn't sent to us. When you publish a project, it is packed into the link itself, in a part of the address that browsers don't send to our server. The only people who can see it are the ones you share the link with, and whoever they share it with.",
  },
  {
    title: "Payments",
    body: "You pay in your own UPI app or on our payment provider's page. We never see your card or bank login details. We keep the payment reference or screenshot you send us, to match it to your booking.",
  },
  {
    title: "How we use it",
    body: "To reply to you, run the class you booked, and tell you about Wingschool classes you've asked about. If you message us on WhatsApp, WhatsApp's own terms and privacy policy also apply.",
  },
  {
    title: "How you found us",
    body: "If you arrive from a link that carries campaign or referral tags, or from another website, we record that source with your booking or enrolment and count page views, so we know which of our own links are working. We don't use tracking cookies, and we don't sell this or share it for anyone else's marketing.",
  },
  {
    title: "Who handles it",
    body: "The Wingschool team, and the services that run this site for us: Vercel hosts it, Supabase stores bookings and enrolments, and Resend delivers our emails. We never sell your information or pass it to anyone for their marketing.",
  },
  {
    title: "Your choices",
    body: `You can ask us to show you, correct or delete your details, or to stop contacting you, at any time. Message us on WhatsApp or email ${CONTACT_EMAIL} and we'll do it.`,
  },
];

export function Privacy() {
  usePageMeta(PAGE_META.privacy);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="section-shell relative z-10">
        <div className="mx-auto max-w-3xl">
          <p className="section-kicker mb-4">Legal</p>
          <h1 className="section-heading mb-4">Privacy Policy.</h1>
          <p className="ui-caption mb-12">Last updated: December 2026</p>

          <p className="section-body mb-12">
            Wingschool exists to teach students, not to harvest data. This
            page explains, in plain language, what information this website
            collects and what we do with it.
          </p>

          <div className="flex flex-col gap-10">
            {sections.map((s) => (
              <div key={s.title}>
                <h2 className="ui-h3 mb-3">{s.title}</h2>
                <p className="ui-body">{s.body}</p>
              </div>
            ))}

            <div>
              <h2 className="ui-h3 mb-3">Questions</h2>
              <p className="ui-body">
                Anything unclear? Write to{" "}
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
