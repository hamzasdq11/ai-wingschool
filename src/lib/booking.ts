import { getAttribution } from "./analytics";

export type WeekendBooking = {
  kind: "weekend";
  batch: string;
  children: number;
  child: string;
  grade: number;
  name: string;
  phone: string;
  email: string;
  /** The school whose link this came from, if any. */
  group: string;
};

export type SchoolEnquiry = {
  kind: "school";
  school: string;
  city: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  interest: string;
  note: string;
};

export type BookingResult = { ok: true; code: string } | { ok: false; error: string };

export async function sendBooking(booking: WeekendBooking | SchoolEnquiry, trap: string): Promise<BookingResult> {
  try {
    const res = await fetch("/api/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...booking, website: trap, attribution: getAttribution() }),
    });
    const data = (await res.json()) as { ok?: boolean; code?: string; error?: string };
    return data.ok && data.code ? { ok: true, code: data.code } : { ok: false, error: data.error ?? "server" };
  } catch {
    return { ok: false, error: "network" };
  }
}

/** From a school's own link, /weekend?group=School+Name&batch=9-jan. */
export function readGroup(): { group: string; batch: string } {
  const q = new URLSearchParams(window.location.search);
  const group = (q.get("group") ?? "").replace(/[^\p{L}\p{M}\p{N} .,'&()-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 80);
  return { group, batch: q.get("batch") ?? "" };
}

/** Ten digits, however it was typed: +91, 0-prefixed, spaced or dashed. */
export function cleanPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) return digits.slice(2, 12);
  if (digits.length > 10 && digits.startsWith("0")) return digits.slice(1, 11);
  return digits.slice(0, 10);
}

export const validPhone = (digits: string) => /^[6-9]\d{9}$/.test(digits);
