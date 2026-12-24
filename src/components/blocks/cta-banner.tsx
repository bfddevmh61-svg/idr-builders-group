import Image from "next/image";
import type { CSSProperties } from "react";
import { ButtonRow } from "@/components/ui/button-row";
import type { BlockProps } from ".";

export function CtaBanner({ data }: BlockProps<"cta-banner">) {
  // The taller banner also has slightly more padding, as in the original design.
  const style = { minHeight: `${data.minHeight}vh`, "--section-y": data.minHeight > 40 ? "120px" : "112px" } as CSSProperties;
  return (
    <div className="section section-tall relative flex flex-col justify-center overflow-hidden bg-ink" style={style}>
      <Image src={data.image.src} alt="" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-ink/80" />
      <div className="relative px-4 text-center text-white">
        {data.eyebrow && <span className="mb-4 block text-[11px] uppercase tracking-[4px] opacity-90">{data.eyebrow}</span>}
        <h2 className="heading-quiet mx-auto max-w-3xl text-[26px] sm:text-[34px]">{data.title}</h2>
        <p className="mx-auto mt-4 max-w-[34rem] whitespace-pre-line text-[15px] leading-relaxed opacity-90">{data.description}</p>
        <ButtonRow buttons={data.buttons} primary="btn-pill" secondary="btn-pill btn-pill-outline" className="mt-8 justify-center" />
      </div>
    </div>
  );
}
