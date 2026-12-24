"use client";

import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { NavGroup } from "@/server/content";

export function DesktopNav({ items }: { items: NavGroup[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  function show(label: string | null, delay = 0) {
    clearTimeout(timer.current);
    if (delay) timer.current = setTimeout(setOpen, delay, label);
    else setOpen(label);
  }

  return (
    <ul className="ml-4 hidden flex-1 items-center gap-0.5 md:flex">
      {items.map((item) => (
        <li
          key={item.label}
          className="relative"
          onMouseEnter={() => show(item.label)}
          onMouseLeave={() => show(null, 150)}
          onFocus={() => show(item.label)}
          onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && show(null)}
          onKeyDown={(event) => event.key === "Escape" && show(null)}
          onClick={() => show(null)}
        >
          <Link
            href={item.href ?? "/"}
            aria-haspopup="true"
            aria-expanded={open === item.label}
            className="relative flex items-center gap-1 whitespace-nowrap px-3.5 py-2 text-[0.9rem] font-medium opacity-85 transition-colors hover:bg-current/5"
          >
            {item.label}
            <ChevronDown aria-hidden className={`h-3.5 w-3.5 transition-transform duration-200 ${open === item.label ? "rotate-180" : ""}`} />
          </Link>
          {open === item.label && (
            <div className="absolute left-0 top-full z-50 pt-2.5">
              <ul className="max-h-[70vh] min-w-[220px] overflow-y-auto border bg-white p-1.5 shadow-lg">
                {item.children.map((child) => (
                  <li key={child.href}>
                    <Link href={child.href} className="block px-3.5 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
                      {child.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
