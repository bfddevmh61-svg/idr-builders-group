import Image from "next/image";
import { SmartLink } from "@/components/ui/smart-link";
import type { BlockProps } from ".";

export function ServiceTiles({ data }: BlockProps<"service-tiles">) {
  return (
    <div className="mx-auto max-w-[1280px] px-6 text-ink">
      <h2 className="heading-quiet mb-10 text-center text-[26px] uppercase">{data.title}</h2>
      {data.subtitle && <p className="mb-10 text-center text-[16px] font-medium sm:mb-14">{data.subtitle}</p>}
      <div className="mx-auto grid max-w-[1168px] gap-9 sm:grid-cols-2 lg:gap-[70px]">
        {data.items.map((item) => (
          <div key={item.href} className="text-center">
            <SmartLink href={item.href} aria-hidden tabIndex={-1}>
              <Image src={item.image.src} alt="" width={item.image.width} height={item.image.height} sizes="(min-width: 1168px) 550px, (min-width: 640px) 50vw, 100vw" className="aspect-[605/412] w-full object-cover" />
            </SmartLink>
            <h3 className="heading-quiet mt-3 text-[26px] uppercase">{item.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{item.text}</p>
            <SmartLink href={item.href} className="btn-pill mt-5" aria-label={`${item.linkLabel}: ${item.title}`}>{item.linkLabel}</SmartLink>
          </div>
        ))}
      </div>
    </div>
  );
}
