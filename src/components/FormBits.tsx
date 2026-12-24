import type { ReactNode } from "react";
import { cleanPhone } from "../lib/booking";

export function Labelled({ label, htmlFor, note, children }: { label: string; htmlFor: string; note?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between gap-3 text-[0.85rem] text-[#3a3a3a]">
        {label}
        {note && <span className="text-[0.75rem] text-[#8a8a8a]">{note}</span>}
      </label>
      {children}
    </div>
  );
}

export function PhoneInput({ id, value, onChange }: { id: string; value: string; onChange: (digits: string) => void }) {
  return (
    <div className="ui-input-group">
      <span aria-hidden style={{ color: "rgba(15,15,15,0.55)", paddingRight: "0.6rem", borderRight: "1px solid #e2dfd5" }}>
        +91
      </span>
      <input
        id={id}
        required
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        pattern="[6-9][0-9]{4} [0-9]{5}"
        title="A 10-digit mobile number"
        placeholder="98765 43210"
        value={value.length > 5 ? `${value.slice(0, 5)} ${value.slice(5)}` : value}
        onChange={(e) => onChange(cleanPhone(e.target.value))}
      />
    </div>
  );
}

/** Hidden from people; anything that fills it in is a bot. */
export function Trap({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px", overflow: "hidden" }}>
      <label htmlFor={id}>Leave this field empty</label>
      <input id={id} type="text" name="website" tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
