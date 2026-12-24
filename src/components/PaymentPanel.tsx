import { useState } from "react";
import { rupees } from "../lib/offers";
import { RAZORPAY_URL, UPI_ID, askForLinkMessage, paidMessage, upiLink } from "../lib/payments";
import { Qr } from "./Qr";

/** How to pay for a booking. Shown right after booking and on /pay. */
export function PaymentPanel({ code, amount }: { code: string; amount: number }) {
  const [copied, setCopied] = useState(false);
  const link = upiLink(amount, code);

  if (!link && !RAZORPAY_URL) {
    return (
      <div>
        <p className="ui-body-sm" style={{ fontSize: "0.95rem" }}>
          We&apos;ll send your payment link for {rupees(amount)} on WhatsApp shortly. To get it sooner, message us now.
        </p>
        <a href={askForLinkMessage(code, amount)} target="_blank" rel="noreferrer" className="ui-button mt-4">
          Get the payment link
        </a>
      </div>
    );
  }

  return (
    <div>
      {link && (
        <div className="grid gap-5 sm:grid-cols-[13rem_1fr] sm:items-center">
          <div className="max-sm:hidden">
            <Qr text={link} label="UPI payment QR code" className="aspect-square w-full max-w-[13rem]" />
          </div>
          <div>
            <p className="text-[1rem] text-[#0a0a0a] max-sm:hidden">Scan with any UPI app</p>
            {/* Wrapped, because .ui-button's own display would beat sm:hidden. */}
            <div className="sm:hidden">
              <a href={link} className="ui-button w-full">
                Pay {rupees(amount)} with a UPI app
              </a>
            </div>
            <p className="ui-body-sm mt-3">
              Or pay this UPI ID and write <b className="font-medium text-[#0a0a0a]">{code}</b> in the note:
            </p>
            <div className="mt-2 flex items-center gap-2 rounded-[0.9rem] border border-[#e2dfd5] bg-white py-2 pr-2 pl-3.5">
              <span className="min-w-0 flex-1 truncate text-[0.95rem] text-[#0a0a0a]">{UPI_ID}</span>
              <button
                type="button"
                onClick={() =>
                  void navigator.clipboard.writeText(UPI_ID ?? "").then(() => {
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  })
                }
                className="cursor-pointer rounded-full bg-[#eef1fb] px-3 py-1.5 text-[0.82rem] text-[#1335b8]"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        </div>
      )}
      {RAZORPAY_URL && (
        <a href={RAZORPAY_URL} target="_blank" rel="noreferrer" className={link ? "mt-4 inline-block text-[0.92rem] text-[#1335b8] underline underline-offset-4" : "ui-button"}>
          Pay by card or netbanking
        </a>
      )}
      <div className="mt-6 border-t border-black/8 pt-5">
        <p className="ui-body-sm" style={{ fontSize: "0.95rem" }}>
          Then send us the payment screenshot. We reply with your confirmation and joining link.
        </p>
        <a href={paidMessage(code, amount)} target="_blank" rel="noreferrer" className="ui-button-secondary mt-3" style={{ background: "#fff" }}>
          I&apos;ve paid, send screenshot
        </a>
      </div>
    </div>
  );
}
