// Vercel Function: AI Builder Weekend seats (/weekend) and school
// enquiries (/schools).
//
//   POST { kind: "weekend" | "school", ... } → { ok, code }
//
// Each booking gets a short code (W-7K3QX, S-4MPRT) that the parent quotes
// when paying. It is saved to `bookings` and emailed to the team with a
// ready-to-send WhatsApp reply. Either one is enough to count as recorded:
// if the table hasn't been created yet, or the email service is down, the
// other still catches the lead. Only when both fail does the form tell the
// visitor to use WhatsApp.
//
// Customers get a confirmation email only when the row was saved, because
// the per-hour caps that stop abuse are counted from the table.
//
// Env vars are the ones api/register.ts already uses:
//   SUPABASE_URL (or VITE_SUPABASE_URL), SUPABASE_SERVICE_ROLE_KEY,
//   RESEND_API_KEY. Optional: NOTIFY_EMAIL, NOTIFY_FROM.

import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { randomInt } from "node:crypto";

const CONTACT_EMAIL = "connect@aiwingschool.com";
const SITE_URL = "https://www.aiwingschool.com";
const WHATSAPP = "https://wa.me/917355080850";
const FONT = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

// Keep in step with src/lib/offers.ts.
const WEEKEND_PRICE = 999;
const WEEKEND_GROUP_PRICE = 799;
const WEEKEND_TIME = "11:00 am to 1:30 pm";
const SCHOOL_WEEKEND_TIME = "3:30 to 6:00 pm";
const BATCHES: Record<string, { label: string; starts: string }> = {
  "2-jan": { label: "2 and 3 January", starts: "2027-01-02T11:00:00+05:30" },
  "9-jan": { label: "9 and 10 January", starts: "2027-01-09T11:00:00+05:30" },
  "16-jan": { label: "16 and 17 January", starts: "2027-01-16T11:00:00+05:30" },
  "23-jan": { label: "23 and 24 January", starts: "2027-01-23T11:00:00+05:30" },
  "30-jan": { label: "30 and 31 January", starts: "2027-01-30T11:00:00+05:30" },
};
const INTERESTS: Record<string, string> = {
  weekend: "School weekend (parents pay ₹799 each)",
  teachers: "Teacher session (₹9,999)",
  students: "AI Build Day (₹24,999)",
  both: "Teacher session + AI Build Day (₹29,999)",
  unsure: "Not sure yet",
};

// Generous per IP so a school or a family on one connection isn't locked out.
const IP_HOURLY_CAP = 25;
const EMAIL_HOURLY_CAP = 4;

type Row = {
  code: string;
  kind: "weekend" | "school";
  name: string;
  phone: string;
  email: string | null;
  batch: string | null;
  children: number | null;
  child: string | null;
  grade: number | null;
  school: string | null;
  city: string | null;
  role: string | null;
  interest: string | null;
  note: string | null;
  amount: number | null;
};

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// Names end up in emails we send to whatever address was typed in, so make
// sure nobody can use them to deliver a link: "evil.com/x" → "evil. com x".
const named = (v: unknown, max: number) =>
  text(typeof v === "string" ? v.replace(/[<>/\\@:]/g, " ").replace(/\.(?=\S)/g, ". ").replace(/\s+/g, " ") : "", max);

function validate(raw: Record<string, unknown>, now: number): Omit<Row, "code"> | null {
  const name = named(raw.name, 80);
  const phone = text(raw.phone, 10);
  const email = text(raw.email, 254).toLowerCase();
  if (!name || !/^[6-9][0-9]{9}$/.test(phone)) return null;
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  const base = {
    name,
    phone,
    email: email || null,
    batch: null,
    children: null,
    child: null,
    grade: null,
    school: null,
    city: null,
    role: null,
    interest: null,
    note: null,
    amount: null,
  };

  if (raw.kind === "weekend") {
    const batch = text(raw.batch, 20);
    const child = named(raw.child, 60);
    const grade = Number(raw.grade);
    const children = Number(raw.children);
    if (!BATCHES[batch] || new Date(BATCHES[batch].starts).getTime() < now) return null;
    if (!child || !Number.isInteger(grade) || grade < 6 || grade > 12) return null;
    if (!Number.isInteger(children) || children < 1 || children > 5) return null;
    // Set when a school shared its own link: everyone gets the group price.
    const group = named(raw.group, 80);
    const amount = group || children >= 2 ? children * WEEKEND_GROUP_PRICE : WEEKEND_PRICE;
    return { ...base, kind: "weekend", batch, child, grade, children, amount, school: group || null };
  }

  if (raw.kind === "school") {
    const school = named(raw.school, 140);
    const city = named(raw.city, 80);
    const role = named(raw.role, 60);
    const interest = text(raw.interest, 20);
    if (!school || !city || !INTERESTS[interest]) return null;
    return { ...base, kind: "school", school, city, role: role || null, interest, note: text(raw.note, 600) || null };
  }

  return null;
}

function attribution(raw: unknown) {
  const a = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  return {
    utm_source: text(a.utm_source, 160) || null,
    utm_medium: text(a.utm_medium, 160) || null,
    utm_campaign: text(a.utm_campaign, 160) || null,
    ref: text(a.ref, 160) || null,
    referrer: text(a.referrer, 300) || null,
  };
}

// No 0/O, 1/I/L or 5/S: these get read out over the phone.
const ALPHABET = "2346789ABCDEFGHJKMNPQRTUVWXYZ";
const makeCode = (kind: Row["kind"]) =>
  `${kind === "weekend" ? "W" : "S"}-${Array.from({ length: 5 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

async function countLastHour(db: SupabaseClient, column: "ip" | "email", value: string): Promise<number> {
  const { count, error } = await db
    .from("bookings")
    .select("id", { count: "exact", head: true })
    .eq(column, value)
    .gte("created_at", new Date(Date.now() - 3_600_000).toISOString());
  if (error) throw error;
  return count ?? 0;
}

/** A double-tapped button shouldn't make two bookings. */
async function recentTwin(db: SupabaseClient, row: Omit<Row, "code">): Promise<string | null> {
  let q = db
    .from("bookings")
    .select("code")
    .eq("kind", row.kind)
    .eq("phone", row.phone)
    .eq("status", "new")
    .gte("created_at", new Date(Date.now() - 24 * 3_600_000).toISOString());
  q =
    row.kind === "weekend"
      ? q.eq("batch", row.batch).eq("child", row.child).eq("children", row.children)
      : q.eq("school", row.school).eq("interest", row.interest);
  const { data, error } = await q.limit(1).maybeSingle();
  if (error) throw error;
  return (data as { code: string } | null)?.code ?? null;
}

/* ------------------------------------------------------------- emails */

const esc = (v: unknown) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const classTime = (row: Row) => (row.school ? SCHOOL_WEEKEND_TIME : WEEKEND_TIME);
const payUrl = (row: Row) => `${SITE_URL}/pay?code=${row.code}&amount=${row.amount}`;
const firstName = (name: string) => name.split(/\s+/)[0] ?? "";

function table(rows: [string, unknown][]): string {
  return `<table cellpadding="0" cellspacing="0" border="0">${rows
    .filter(([, v]) => v !== null && v !== "")
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 18px 4px 0;color:#666;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:4px 0">${esc(v)}</td></tr>`,
    )
    .join("")}</table>`;
}

const button = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#1335b8;color:#fff;text-decoration:none;border-radius:999px;padding:12px 22px;font-weight:600;font-size:14px">${esc(label)}</a>`;

function teamEmail(row: Row, source: ReturnType<typeof attribution>, saved: boolean) {
  const weekend = row.kind === "weekend";
  const batch = row.batch ? BATCHES[row.batch].label : "";
  const reply = weekend
    ? `Hi ${firstName(row.name)}, this is AI Wingschool. ${row.child}'s seat for the AI Builder Weekend (${batch}, ${classTime(row)}) is on hold. Booking ${row.code}, ${rupees(row.amount ?? 0)}. You can pay here: ${payUrl(row)} and send me the screenshot. Any questions, just ask.`
    : `Hello ${row.name}, thank you for writing to AI Wingschool about ${row.school}. When would be a good time for a 10-minute call today or tomorrow?`;
  const cameFrom = [source.ref && `ref ${source.ref}`, source.utm_source, source.utm_campaign, source.referrer].filter(Boolean).join(", ");
  const rows: [string, unknown][] = weekend
    ? [
        ["Booking", row.code],
        ["Weekend", `${batch}, ${classTime(row)}`],
        ["With school", row.school],
        ["Child", `${row.child}, Class ${row.grade}`],
        ["Children", row.children],
        ["To collect", rupees(row.amount ?? 0)],
        ["Parent", row.name],
        ["WhatsApp", `+91 ${row.phone}`],
        ["Email", row.email],
        ["Came from", cameFrom],
      ]
    : [
        ["Enquiry", row.code],
        ["School", row.school],
        ["City", row.city],
        ["Wants", INTERESTS[row.interest ?? "unsure"]],
        ["Contact", [row.name, row.role].filter(Boolean).join(", ")],
        ["Phone", `+91 ${row.phone}`],
        ["Email", row.email],
        ["Note", row.note],
        ["Came from", cameFrom],
      ];
  return {
    subject: weekend
      ? `Weekend booking ${row.code}: ${row.child}, ${batch}, ${rupees(row.amount ?? 0)}`
      : `School enquiry ${row.code}: ${row.school}, ${row.city}`,
    html:
      `<div style="font-family:${FONT};font-size:15px;line-height:1.6;color:#0a0a0a;max-width:560px">${table(rows)}` +
      `<p style="margin:22px 0 0">${button(`https://wa.me/91${row.phone}?text=${encodeURIComponent(reply)}`, "Reply on WhatsApp")}</p>` +
      `<p style="margin:14px 0 0;color:#666;font-size:13px">The message is already written. ${weekend ? "It holds the seat and links to payment." : "Call if they don't reply within an hour."}</p>` +
      (saved ? "" : `<p style="margin:14px 0 0;color:#b3261e;font-size:13px">This one is not in the database, so keep this email. Run supabase/schema.sql in Supabase to start saving bookings.</p>`) +
      `</div>`,
  };
}

function customerEmail(row: Row) {
  const weekend = row.kind === "weekend";
  const batch = row.batch ? BATCHES[row.batch].label : "";
  const heading = weekend ? `${row.child}'s seat is on hold.` : "Thank you. We'll call you.";
  const body = weekend
    ? [
        `The AI Builder Weekend runs live online on ${batch}, ${classTime(row)} on both days.`,
        `Please pay ${rupees(row.amount ?? 0)} within 24 hours to keep the seat, and send us the screenshot on WhatsApp. We'll reply with your confirmation and the joining link.`,
        `You'll need a laptop, tablet or phone with Chrome, and a steady internet connection. Nothing to install.`,
        `If plans change before the weekend starts, tell us and we'll refund you in full.`,
      ]
    : [
        `We've received your enquiry for ${row.school}. Someone from the team will call +91 ${row.phone} within one working day.`,
        `Until then, you can try the tool your teachers and students would use. It's free and needs no sign-up: ${SITE_URL}/labs/studio?start=unfair-critic`,
      ];
  const cta: [string, string] = weekend ? [payUrl(row), `Pay ${rupees(row.amount ?? 0)}`] : [`${SITE_URL}/labs/studio?start=unfair-critic`, "Try the Model Studio"];
  return {
    subject: weekend ? `Your seat is on hold: AI Builder Weekend, ${batch}` : `AI Wingschool: we've got your enquiry`,
    text: [heading, "", ...body, "", weekend ? `Pay here: ${cta[0]}` : "", `Reference: ${row.code}`, `WhatsApp: ${WHATSAPP}`, `Email: ${CONTACT_EMAIL}`]
      .filter((l, i, all) => !(l === "" && all[i - 1] === ""))
      .join("\n"),
    html:
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f3ee"><tr><td align="center" style="padding:36px 16px">` +
      `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:560px;background:#fff;border-radius:16px"><tr><td style="padding:36px 38px;font-family:${FONT};font-size:15px;line-height:1.65;color:#3c3c3c">` +
      `<p style="margin:0;font-size:12px;letter-spacing:1px;color:#1335b8">AI Wingschool · ${esc(row.code)}</p>` +
      `<h1 style="margin:14px 0 18px;font-size:27px;line-height:1.15;font-weight:600;letter-spacing:-0.5px;color:#0a0a0a">${esc(heading)}</h1>` +
      body.map((p) => `<p style="margin:0 0 14px">${esc(p)}</p>`).join("") +
      `<p style="margin:24px 0 0">${button(cta[0], cta[1])}</p>` +
      `<p style="margin:26px 0 0;padding-top:20px;border-top:1px solid #eceadf;font-size:13px;color:#5a5a5a">Questions? <a href="${WHATSAPP}" style="color:#1335b8">WhatsApp us</a> or write to <a href="mailto:${CONTACT_EMAIL}" style="color:#1335b8">${CONTACT_EMAIL}</a>.</p>` +
      `</td></tr></table></td></tr></table>`,
  };
}

async function send(apiKey: string, to: string, email: { subject: string; html: string; text?: string }, replyTo?: string | null) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.NOTIFY_FROM || "AI Wingschool <notifications@aiwingschool.com>",
      to: [to],
      ...email,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

/* ------------------------------------------------------------ handler */

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) throw new Error("not an object");
    body = parsed as Record<string, unknown>;
  } catch {
    return Response.json({ error: "invalid" }, { status: 400 });
  }

  const kind = body.kind === "school" ? "school" : "weekend";
  // Bots that fill the hidden field get a believable answer and no booking.
  if (text(body.website, 200)) return Response.json({ ok: true, code: makeCode(kind) });

  const details = validate(body, Date.now());
  if (!details) return Response.json({ error: "invalid" }, { status: 400 });

  const source = attribution(body.attribution);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const resendKey = process.env.RESEND_API_KEY;

  let row: Row = { ...details, code: makeCode(details.kind) };
  let saved = false;
  let mayEmailCustomer = false;

  if (url && serviceKey) {
    const db = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    try {
      if (ip !== "unknown" && (await countLastHour(db, "ip", ip)) >= IP_HOURLY_CAP) {
        return Response.json({ error: "too_many" }, { status: 429 });
      }
      const twin = await recentTwin(db, details);
      if (twin) return Response.json({ ok: true, code: twin });
      mayEmailCustomer = details.email !== null && (await countLastHour(db, "email", details.email)) < EMAIL_HOURLY_CAP;

      for (let attempt = 0; attempt < 3 && !saved; attempt++) {
        const { error } = await db.from("bookings").insert({ ...row, ...source, ip });
        if (!error) saved = true;
        else if (error.code === "23505") row = { ...row, code: makeCode(row.kind) }; // code taken, draw again
        else throw error;
      }
    } catch (err) {
      console.error("book: not saved to the database:", err);
    }
  }

  let alerted = false;
  if (resendKey) {
    const [team, customer] = await Promise.allSettled([
      send(resendKey, process.env.NOTIFY_EMAIL || CONTACT_EMAIL, teamEmail(row, source, saved), row.email),
      saved && mayEmailCustomer && row.email ? send(resendKey, row.email, customerEmail(row), CONTACT_EMAIL) : Promise.resolve(),
    ]);
    alerted = team.status === "fulfilled";
    if (team.status === "rejected") console.error("book: team email failed:", team.reason);
    if (customer.status === "rejected") console.error("book: customer email failed:", customer.reason);
  }

  if (!saved && !alerted) return Response.json({ error: "not_recorded" }, { status: 502 });
  return Response.json({ ok: true, code: row.code });
}
