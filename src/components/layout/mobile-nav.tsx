"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { NavGroup } from "@/server/content";

export function MobileNav({ items }: { items: NavGroup[] }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);
  const Icon = open ? X : Menu;

  return (
    <div className="md:hidden">
      <button ref={toggle} type="button" aria-label="Toggle menu" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)} className="block p-2 transition-colors hover:bg-current/10">
        <Icon className="h-5 w-5" aria-hidden />
      </button>
      {open && (
        <>
          <div className="absolute inset-x-0 top-full z-40 h-screen bg-black/40" onClick={close} />
          <div id="mobile-menu" className="absolute inset-x-0 top-full z-50 border-t bg-card text-foreground shadow-2xl">
            <ul className="max-h-[80vh] space-y-1 overflow-y-auto px-4 py-4">
              {items.map((item) => {
                const isExpanded = expanded === item.label;
                return (
                  <li key={item.label}>
                    <div className="flex items-center">
                      <Link href={item.href ?? "/"} onClick={close} className="block flex-1 px-3.5 py-3 text-[0.95rem] font-medium transition-colors hover:bg-muted">
                        {item.label}
                      </Link>
                      <button type="button" aria-label={`Show ${item.label} links`} aria-expanded={isExpanded} onClick={() => setExpanded(isExpanded ? null : item.label)} className="px-3 py-3 text-muted-foreground hover:bg-muted">
                        <ChevronDown aria-hidden className={`h-4 w-4 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                      </button>
                    </div>
                    {isExpanded && (
                      <ul className="ml-4 mt-1 space-y-0.5 border-l-2 pb-2 pl-3">
                        {item.children.map((child) => (
                          <li key={child.href}>
                            <Link href={child.href} onClick={close} className="block px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                              {child.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
              <li className="pt-3">
                <Link href="/contact-us" onClick={close} className="flex items-center justify-center rounded-full bg-linear-135 from-primary to-gold px-4 py-3 text-[0.95rem] font-semibold text-white shadow-[0_8px_20px_-6px_hsl(38_63%_36%/0.45)]">
                  Free Consultation
                </Link>
              </li>
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
