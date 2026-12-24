"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";

/** Questions with one answer open at a time. Closed answers stay in the HTML for search engines. */
export function FaqList({ items }: { items: { question: string; answer: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  return (
    <div className="divide-y divide-border">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.question}>
            <button type="button" aria-expanded={isOpen} aria-controls={`${id}-${i}`} onClick={() => setOpen(isOpen ? null : i)} className="flex w-full items-start justify-between gap-4 py-5 text-left font-semibold">
              <span>{item.question}</span>
              <ChevronDown aria-hidden className={`mt-0.5 h-5 w-5 shrink-0 transition-transform ${isOpen ? "rotate-180 text-primary" : "text-muted-foreground"}`} />
            </button>
            <div id={`${id}-${i}`} className={`grid transition-all duration-300 ${isOpen ? "visible grid-rows-[1fr] pb-5" : "invisible grid-rows-[0fr]"}`}>
              <p className="overflow-hidden whitespace-pre-line leading-relaxed text-muted-foreground">{item.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
