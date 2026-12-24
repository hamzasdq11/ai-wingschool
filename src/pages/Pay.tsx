import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { PaymentPanel } from "../components/PaymentPanel";
import { WHATSAPP_URL } from "../lib/contact";
import { useHydrated } from "../lib/hydrated";
import { rupees } from "../lib/offers";
import { PAGE_META, usePageMeta } from "../lib/seo";

function readBill(): { code: string; amount: number } | null {
  const q = new URLSearchParams(window.location.search);
  const code = (q.get("code") ?? "").toUpperCase();
  const amount = Number(q.get("amount"));
  const fine = /^[A-Z]-[A-Z0-9]{3,8}$/.test(code) && Number.isInteger(amount) && amount > 0 && amount <= 200_000;
  return fine ? { code, amount } : null;
}

/** The link we send people who still owe us: /pay?code=W-7K3QX&amount=999.
 *  The payee is always ours, whatever the link says. */
export function Pay() {
  usePageMeta(PAGE_META.pay);
  const hydrated = useHydrated();
  const bill = hydrated ? readBill() : undefined;

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-2xl px-6 pt-16 pb-10 sm:pt-20">
        {bill && (
          <>
            <p className="text-[0.95rem] text-[#1335b8]">Booking {bill.code}</p>
            <h1 className="section-heading mt-2 mb-9">Pay {rupees(bill.amount)}</h1>
            <div className="ui-card p-6 sm:p-8">
              <PaymentPanel code={bill.code} amount={bill.amount} />
            </div>
          </>
        )}
        {bill === null && (
          <>
            <h1 className="section-heading">That payment link is incomplete.</h1>
            <p className="section-body mt-5">Open it again from our message, or ask us for a new one.</p>
            <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="ui-button mt-7">
              WhatsApp us
            </a>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
