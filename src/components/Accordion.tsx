import { useId, useState } from "react";
import type { Faq } from "../lib/faqs";

export function Accordion({ items }: { items: Faq[] }) {
  const ids = useId();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="flex flex-col gap-3">
      {items.map((item, i) => {
        const shown = open === i;
        return (
          <div key={item.q} className="ui-card rounded-[1.4rem]">
            <h3>
              <button
                type="button"
                aria-expanded={shown}
                aria-controls={`${ids}-${i}`}
                onClick={() => setOpen(shown ? null : i)}
                className="flex w-full cursor-pointer items-start justify-between gap-4 px-6 py-5 text-left text-[1.02rem] leading-snug text-[#0a0a0a]"
              >
                {item.q}
                <span
                  aria-hidden
                  className="shrink-0 text-[1.35rem] leading-none text-[#1335b8] transition-transform duration-200"
                  style={{ transform: shown ? "rotate(45deg)" : "none" }}
                >
                  +
                </span>
              </button>
            </h3>
            {/* grid-rows animates to the answer's real height, however long. */}
            <div id={`${ids}-${i}`} className="grid transition-[grid-template-rows] duration-300" style={{ gridTemplateRows: shown ? "1fr" : "0fr" }}>
              <div className="overflow-hidden" inert={!shown}>
                <p className="ui-body px-6 pb-6 pr-12" style={{ fontSize: "0.95rem" }}>
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
