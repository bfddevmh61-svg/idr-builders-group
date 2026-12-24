import { ArrowRight } from "lucide-react";
import Image from "next/image";
import { SmartLink } from "@/components/ui/smart-link";
import type { BlockProps } from ".";

/** First tile is large, second is wide, the last one fills the bottom row. */
function tileSize(index: number, total: number) {
  if (index === 0) return "sm:col-span-2 lg:row-span-2";
  if (index === 1) return "sm:col-span-2";
  if (index === total - 1) return "sm:col-span-2 lg:col-span-4";
  return "";
}

export function ServiceBento({ data }: BlockProps<"service-bento">) {
  return (
    <div className="mx-auto max-w-7xl">
      <div data-reveal className="mb-10 grid items-end gap-4 lg:grid-cols-2 lg:gap-10">
        <div>
          {data.eyebrow && <span className="eyebrow mb-3">{data.eyebrow}</span>}
          <h2 className="text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-[2.8rem]">{data.title}</h2>
        </div>
        {data.subtitle && <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">{data.subtitle}</p>}
      </div>
      <div className="grid auto-rows-[240px] grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-[18px] lg:auto-rows-[250px] lg:grid-cols-4">
        {data.items.map((item, i) => (
          <div key={item.href} data-reveal className={tileSize(i, data.items.length)}>
            <SmartLink href={item.href} className="zoom-image relative block h-full overflow-hidden rounded-[10px] bg-ink">
              <Image src={item.image.src} alt="" fill sizes={i < 2 ? "(min-width: 640px) 640px, 100vw" : i === data.items.length - 1 ? "(min-width: 1280px) 1280px, 100vw" : "(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"} className="object-cover" />
              <div className="absolute inset-0 bg-[linear-gradient(to_top,color-mix(in_srgb,var(--color-ink)_96%,transparent)_0%,color-mix(in_srgb,var(--color-ink)_60%,transparent)_55%,color-mix(in_srgb,var(--color-ink)_5%,transparent)_100%)]" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                {item.kicker && <span className="block text-[11px] font-extrabold uppercase tracking-[.18em] text-gold">{item.kicker}</span>}
                <h3 className={`mb-1.5 mt-1 font-extrabold text-white ${i === 0 ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"}`}>{item.title}</h3>
                <p className="max-w-md text-sm leading-relaxed text-white/75">{item.text}</p>
                <span className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-white">
                  {item.linkLabel} <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
              </div>
            </SmartLink>
          </div>
        ))}
      </div>
    </div>
  );
}
