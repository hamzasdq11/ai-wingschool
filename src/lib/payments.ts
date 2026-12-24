import { whatsappUrl } from "./contact";
import { rupees } from "./offers";

// Where money goes. Set in Vercel (Project Settings → Environment Variables)
// and redeploy. With nothing set, the site offers to send a payment link on
// WhatsApp instead, so bookings keep working either way.
//   VITE_UPI_ID        e.g. aiwingschool@okhdfcbank (a business UPI ID is best)
//   VITE_UPI_NAME      the name payers see, exactly as the bank has it
//   VITE_RAZORPAY_URL  optional Razorpay payment page, for cards and netbanking
export const UPI_ID = (import.meta.env.VITE_UPI_ID as string | undefined)?.trim() || null;
export const UPI_NAME = (import.meta.env.VITE_UPI_NAME as string | undefined)?.trim() || "AI Wingschool";
export const RAZORPAY_URL = (import.meta.env.VITE_RAZORPAY_URL as string | undefined)?.trim() || null;

export function upiLink(amount: number, code: string): string | null {
  if (!UPI_ID) return null;
  const q = new URLSearchParams({ pa: UPI_ID, pn: UPI_NAME, am: amount.toFixed(2), cu: "INR", tn: `Wingschool ${code}` });
  // UPI apps expect %20, not +, for spaces, and a plain @ in the payee.
  return `upi://pay?${q.toString().replaceAll("+", "%20").replace("%40", "@")}`;
}

export const paidMessage = (code: string, amount: number) =>
  whatsappUrl(`Hi Wingschool! I've paid ${rupees(amount)} for booking ${code}. Here's the screenshot.`);

export const askForLinkMessage = (code: string, amount: number) =>
  whatsappUrl(`Hi Wingschool! Please send me the payment link for booking ${code} (${rupees(amount)}).`);
