// Vercel Function: receives Supabase Database Webhooks (INSERT on
// registrations / demo_requests) and sends email via Resend: an
// internal alert for every submission, plus a confirmation to the
// applicant for registrations.
//
// Required Vercel env vars (Project Settings → Environment Variables):
//   RESEND_API_KEY           Resend API key (domain must be verified there)
//   SUPABASE_WEBHOOK_SECRET  random string; the Supabase webhook sends it
//                            as the x-webhook-secret header
// Optional:
//   NOTIFY_EMAIL  internal recipient  (default connect@aiwingschool.com)
//   NOTIFY_FROM   sender              (default AI Wingschool <notifications@aiwingschool.com>)
//
// Setup steps live in README.md ("Email notifications").

import { timingSafeEqual } from "node:crypto";

type WebhookPayload = {
  type?: string;
  table?: string;
  schema?: string;
  record?: Record<string, unknown> | null;
  old_record?: Record<string, unknown> | null;
};

type Email = {
  to: string;
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
};

const CONTACT_EMAIL = "connect@aiwingschool.com";
const SITE_URL = "https://www.aiwingschool.com";
const LOGO_URL_LIGHT = `${SITE_URL}/email/logo-onlight.png`; // #0a0a0a wordmark (light-mode clients)
const LOGO_URL_DARK = `${SITE_URL}/email/logo-ondark.png`; //  #ffffff wordmark (dark-mode clients)
const LOGO_URL_FALLBACK = `${SITE_URL}/email/logo-gray.png`; // #8a8a8a; Gmail (no theme swap), visible on both
const BRAND_BLUE = "#1335b8";
const FONT_STACK =
  "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const WHATSAPP_LINK =
  "https://wa.me/917355080850?text=" +
  encodeURIComponent(
    "Hi Wingschool! I have a question about my AI Builder Program enrolment.",
  );

const JOURNEY = [
  {
    number: "01",
    title: "Live classes",
    desc: "Four weeks of live, hands-on sessions in a small cohort, starting from zero and taught by IIT/IIM graduates.",
  },
  {
    number: "02",
    title: "Your own AI project",
    desc: "You pick a problem worth solving and build a real AI project around it, mentored one-on-one, with a hardware kit shipped to your door.",
  },
  {
    number: "03",
    title: "Flagship Expo Day",
    desc: "You present your project live before IIT/IIM mentors and a panel of industry experts, and collect your certificate on stage.",
  },
];

function secretsMatch(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function detailRows(record: Record<string, unknown>, fields: [string, string][]) {
  return fields
    .map(
      ([label, key]) =>
        `<tr><td style="padding:4px 16px 4px 0;color:#666;white-space:nowrap;vertical-align:top">${label}</td>` +
        `<td style="padding:4px 0">${escapeHtml(record[key])}</td></tr>`,
    )
    .join("");
}

function wrap(body: string) {
  return (
    `<div style="font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif;` +
    `font-size:15px;line-height:1.6;color:#0a0a0a;max-width:560px">${body}</div>`
  );
}

// Branded applicant confirmation. Table layout + inline styles only, because
// email clients strip <style>, flexbox and web fonts; the brand carries
// through color, the hosted logo PNG and structure instead.
function confirmationHtml(firstName: string): string {
  const greeting = firstName ? `You&rsquo;re in, ${escapeHtml(firstName)}.` : "You&rsquo;re in.";
  const journeyRows = JOURNEY.map(
    (step) =>
      `<tr>` +
      `<td width="40" valign="top" style="padding:0 0 20px;">` +
      `<span style="display:inline-block;width:34px;height:34px;line-height:34px;text-align:center;border:1px solid #e2dfd5;border-radius:999px;font-family:${FONT_STACK};font-size:12px;font-weight:600;color:${BRAND_BLUE};">${step.number}</span>` +
      `</td>` +
      `<td valign="top" style="padding:2px 0 20px 14px;">` +
      `<p style="margin:0;font-family:${FONT_STACK};font-size:16px;font-weight:600;color:#0a0a0a;">${step.title}</p>` +
      `<p style="margin:4px 0 0;font-family:${FONT_STACK};font-size:13px;line-height:1.55;color:#6b6b6b;">${step.desc}</p>` +
      `</td>` +
      `</tr>`,
  ).join("");

  return (
    `<div style="display:none;max-height:0;overflow:hidden;">Your AI Builder Program enrolment has been received. We will be in touch with your cohort details.</div>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f3ee;margin:0;">` +
    `<tr><td align="center" style="padding:36px 16px;">` +
    // No width attribute on the card: it acts as a min-width in the
    // table algorithm and breaks narrow phones; Outlook (which ignores
    // max-width) gets a fixed 600 via the MSO conditional instead.
    `<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->` +
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#ffffff;border-radius:16px;">` +
    // Header: wordmark only, no band. Clients that support <picture> +
    // prefers-color-scheme (Apple Mail, Outlook, Samsung Mail) get the
    // black wordmark in light mode and the white one in dark. Gmail
    // ignores the <source>s and never recolors images, so it always
    // shows the <img> fallback: a mid-gray wordmark legible on both a
    // light and a dark card (a black one vanishes on Gmail's dark card).
    // All PNGs are transparent; band-free.
    `<tr><td style="padding:30px 44px 24px;border-bottom:1px solid #eceadf;">` +
    `<picture>` +
    `<source srcset="${LOGO_URL_DARK}" media="(prefers-color-scheme: dark)">` +
    `<source srcset="${LOGO_URL_LIGHT}" media="(prefers-color-scheme: light)">` +
    `<img src="${LOGO_URL_FALLBACK}" width="141" height="40" alt="ai wingschool &middot; ad meliora" style="display:block;border:0;outline:none;">` +
    `</picture>` +
    `</td></tr>` +
    // Chip
    `<tr><td style="padding:38px 44px 0;">` +
    `<span style="display:inline-block;background-color:#e9edf9;color:${BRAND_BLUE};font-family:${FONT_STACK};font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:7px 14px;border-radius:999px;">Enrolment received</span>` +
    `</td></tr>` +
    // Heading
    `<tr><td style="padding:22px 44px 0;">` +
    `<h1 style="margin:0;font-family:${FONT_STACK};font-size:30px;line-height:1.15;letter-spacing:-0.5px;font-weight:600;color:#0a0a0a;">${greeting}</h1>` +
    `</td></tr>` +
    // Body copy
    `<tr><td style="padding:18px 44px 0;font-family:${FONT_STACK};font-size:15px;line-height:1.65;color:#3c3c3c;">` +
    `<p style="margin:0 0 14px;">Your enrolment in the <b>AI Builder Program</b> has been received.</p>` +
    `<p style="margin:0;">Every update about your seat will arrive at this address, so keep an eye on it.</p>` +
    `</td></tr>` +
    // Journey
    `<tr><td style="padding:34px 44px 0;">` +
    `<p style="margin:0 0 18px;font-family:${FONT_STACK};font-size:11px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:${BRAND_BLUE};">How the program runs</p>` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${journeyRows}</table>` +
    `</td></tr>` +
    // Key date panel
    `<tr><td style="padding:6px 44px 0;">` +
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>` +
    `<td style="background-color:#eef1fb;border-radius:12px;padding:18px 22px;font-family:${FONT_STACK};font-size:14px;line-height:1.6;color:#0a0a0a;">` +
    `<b style="color:${BRAND_BLUE};">A mentor will reach out shortly.</b> We will confirm your cohort start date, share the joining details and answer anything you want to ask before you begin.` +
    `</td></tr></table>` +
    `</td></tr>` +
    // WhatsApp button
    `<tr><td style="padding:28px 44px 38px;">` +
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>` +
    `<td style="background-color:${BRAND_BLUE};border-radius:10px;">` +
    `<a href="${WHATSAPP_LINK}" style="display:inline-block;padding:13px 26px;font-family:${FONT_STACK};font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">Questions? Message us on WhatsApp</a>` +
    `</td></tr></table>` +
    `</td></tr>` +
    // Footer text kept at #5a5a5a / #6b6b6b (not lighter greys): Gmail
    // dark mode turns light-grey text into dark-on-dark and it vanishes,
    // whereas these mid-greys invert to a visible light grey.
    `<tr><td style="padding:24px 44px 30px;border-top:1px solid #eceadf;font-family:${FONT_STACK};font-size:12px;line-height:1.7;color:#5a5a5a;">` +
    `<p style="margin:0;"><a href="mailto:${CONTACT_EMAIL}" style="color:${BRAND_BLUE};text-decoration:none;">${CONTACT_EMAIL}</a></p>` +
    `<p style="margin:2px 0 0;color:#5a5a5a;">+91 73550 80850</p>` +
    `<p style="margin:14px 0 0;color:#6b6b6b;">You&rsquo;re receiving this because this address was used to enrol in the AI Builder Program.</p>` +
    `</td></tr>` +
    `</table>` +
    `<!--[if mso]></td></tr></table><![endif]-->` +
    `</td></tr></table>`
  );
}

function confirmationText(firstName: string): string {
  return [
    firstName ? `You're in, ${firstName}.` : "You're in.",
    "",
    "Your enrolment in the AI Builder Program has been received. Every update about your seat will arrive at this address.",
    "",
    "HOW THE PROGRAM RUNS",
    ...JOURNEY.map((s) => `${s.number}. ${s.title}: ${s.desc}`),
    "",
    "A mentor will reach out shortly to confirm your cohort start date, share the joining details and answer anything you want to ask before you begin.",
    "",
    `Questions? Message us on WhatsApp: https://wa.me/917355080850 or write to ${CONTACT_EMAIL}.`,
    "",
    CONTACT_EMAIL,
    "+91 73550 80850",
    "",
    "You're receiving this because this address was used to enrol in the AI Builder Program.",
  ].join("\n");
}

function buildEmails(table: string, record: Record<string, unknown>, notifyEmail: string): Email[] {
  if (table === "registrations") {
    const student = String(record.student ?? "");
    const internal: Email = {
      to: notifyEmail,
      subject: `New Builder Program enrolment: ${student} (Class ${record.grade}, ${record.city})`,
      replyTo: String(record.email ?? "") || undefined,
      html: wrap(
        `<p><b>New AI Builder Program enrolment</b></p><table>` +
          detailRows(record, [
            ["Student", "student"],
            ["Class", "grade"],
            ["City", "city"],
            ["Email", "email"],
            ["Phone", "phone"],
            ["Interest", "interest"],
          ]) +
          `</table>`,
      ),
    };
    const applicantEmail = String(record.email ?? "");
    const firstName = student.trim().split(" ")[0] ?? "";
    const confirmation: Email = {
      to: applicantEmail,
      subject: "Your AI Builder Program enrolment is in",
      replyTo: CONTACT_EMAIL,
      html: confirmationHtml(firstName),
      text: confirmationText(firstName),
    };
    return applicantEmail ? [internal, confirmation] : [internal];
  }

  if (table === "demo_requests") {
    return [
      {
        to: notifyEmail,
        subject: `New demo call request: ${record.name} (Class ${record.grade})`,
        html: wrap(
          `<p><b>New demo call request</b></p><table>` +
            detailRows(record, [
              ["Name", "name"],
              ["WhatsApp", "phone"],
              ["Class", "grade"],
            ]) +
            `</table><p style="color:#666">They expect a WhatsApp reply within 2 hours.</p>`,
        ),
      },
    ];
  }

  return [];
}

async function sendEmail(apiKey: string, from: string, email: Email) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email.to],
      subject: email.subject,
      html: email.html,
      ...(email.text ? { text: email.text } : {}),
      ...(email.replyTo ? { reply_to: email.replyTo } : {}),
    }),
  });
  if (!res.ok) {
    throw new Error(`Resend ${res.status}: ${await res.text()}`);
  }
}

export async function POST(request: Request) {
  const apiKey = process.env.RESEND_API_KEY;
  const secret = process.env.SUPABASE_WEBHOOK_SECRET;
  if (!apiKey || !secret) {
    return Response.json({ error: "Notifications not configured" }, { status: 500 });
  }

  // Accept the shared secret from either the x-webhook-secret header or a
  // ?secret= query param. The query param is easier to configure reliably
  // in the Supabase webhook (the URL field isn't masked on edit, unlike
  // custom headers) at the cost of appearing in request logs, acceptable
  // here since the secret only gates sending notification emails.
  const provided =
    request.headers.get("x-webhook-secret") ??
    new URL(request.url).searchParams.get("secret") ??
    "";
  if (!secretsMatch(provided, secret)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: WebhookPayload;
  try {
    payload = (await request.json()) as WebhookPayload;
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!payload.record || !payload.table) {
    return Response.json({ ignored: true });
  }

  // Registrations are inserted unverified by api/register.ts and only
  // become real applications when verified_at flips, so their webhook
  // fires on INSERT *and* UPDATE, and emails go out exactly once: on an
  // insert already verified (manual/dashboard) or on the null→set
  // transition. Field edits on unverified rows and any later updates to
  // verified rows stay silent. demo_requests remain INSERT-only.
  if (payload.table === "registrations") {
    const verifiedNow = Boolean(payload.record.verified_at);
    const verifiedBefore = Boolean(payload.old_record?.verified_at);
    const shouldSend =
      (payload.type === "INSERT" && verifiedNow) ||
      (payload.type === "UPDATE" && verifiedNow && !verifiedBefore);
    if (!shouldSend) {
      return Response.json({ ignored: true });
    }
  } else if (payload.type !== "INSERT") {
    return Response.json({ ignored: true });
  }

  const notifyEmail = process.env.NOTIFY_EMAIL || CONTACT_EMAIL;
  const from = process.env.NOTIFY_FROM || "AI Wingschool <notifications@aiwingschool.com>";
  const emails = buildEmails(payload.table, payload.record, notifyEmail);
  if (emails.length === 0) {
    return Response.json({ ignored: true });
  }

  const results = await Promise.allSettled(emails.map((e) => sendEmail(apiKey, from, e)));
  const failures = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");
  for (const f of failures) {
    console.error("notify: email failed:", f.reason);
  }
  if (failures.length === results.length) {
    return Response.json({ error: "All emails failed" }, { status: 502 });
  }
  return Response.json({ sent: results.length - failures.length });
}
