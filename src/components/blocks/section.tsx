import type { CSSProperties, ReactNode } from "react";
import type { Background } from "@/lib/blocks";

const backgrounds: Record<Background, string> = { white: "bg-white", sand: "bg-sand", none: "" };

/** Background and spacing around a block. Zero padding means the block fills the full width itself. */
export function Section({ type, background, paddingY, children }: {
  type: string;
  background: Background;
  paddingY: number;
  children: ReactNode;
}) {
  const spacing = paddingY === 0 ? "" : paddingY >= 96 ? "section section-tall" : "section";
  return (
    <section data-block={type} className={`w-full ${backgrounds[background]} ${spacing}`} style={paddingY ? ({ "--section-y": `${paddingY}px` } as CSSProperties) : undefined}>
      {children}
    </section>
  );
}
