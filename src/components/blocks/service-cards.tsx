import Image from "next/image";
import { SmartLink } from "@/components/ui/smart-link";
import type { BlockProps } from ".";

export function ServiceCards({ data }: BlockProps<"service-cards">) {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-6">
        {data.eyebrow && <span className="eyebrow mb-2">{data.eyebrow}</span>}
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{data.title}</h2>
      </div>
      {data.subtitle && <p className="-mt-3 mb-6 text-muted-foreground">{data.subtitle}</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((item) => (
          <SmartLink key={item.href} href={item.href} data-reveal className="zoom-image relative block aspect-[4/5] overflow-hidden rounded-[8px] bg-ink">
            <Image src={item.image.src} alt="" fill sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,.88)_0%,rgba(0,0,0,.45)_35%,transparent_62%)]" />
            <span className="absolute inset-x-4 bottom-4 flex flex-col text-white">
              {item.kicker && <small className="mb-1 block text-[10px] font-bold uppercase tracking-[.16em] text-gold">{item.kicker}</small>}
              <h3 className="text-lg font-extrabold leading-tight">{item.title}</h3>
            </span>
          </SmartLink>
        ))}
      </div>
    </div>
  );
}
