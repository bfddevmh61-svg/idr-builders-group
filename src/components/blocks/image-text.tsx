import Image from "next/image";
import { ButtonRow } from "@/components/ui/button-row";
import type { BlockProps } from ".";

export function ImageText({ data }: BlockProps<"image-text">) {
  return (
    <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      <div data-reveal className="relative">
        <Image
          src={data.image.src}
          alt={data.image.alt}
          width={data.image.width}
          height={data.image.height}
          sizes="(min-width: 1280px) 580px, (min-width: 1024px) 45vw, 100vw"
          className="aspect-[4/4.3] w-full rounded-[14px] object-cover shadow-2xl"
        />
        {data.badge && (
          <div className="absolute bottom-8 left-3 rounded-[6px] border border-gold/35 bg-ink px-5 py-4 text-white shadow-2xl lg:-left-4">
            <strong className="block font-heading text-xl font-extrabold text-gold">{data.badge.title}</strong>
            <span className="text-sm text-white/70">{data.badge.text}</span>
          </div>
        )}
      </div>
      <div data-reveal>
        {data.eyebrow && <span className="eyebrow mb-3">{data.eyebrow}</span>}
        {data.title && <h2 className="text-3xl font-extrabold leading-[1.1] tracking-tight sm:text-4xl">{data.title}</h2>}
        <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-muted-foreground sm:text-lg">{data.text}</p>
        {data.stats.length > 0 && (
          <dl className="mt-8 grid gap-4 sm:grid-cols-2">
            {data.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse justify-end rounded-[6px] border bg-card p-5">
                <dt className="mt-2 font-bold">{stat.label}</dt>
                <dd className="text-gradient text-gradient-brand font-heading text-3xl font-extrabold leading-none">{stat.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <ButtonRow buttons={data.buttons} primary="btn btn-primary" secondary="btn btn-outline" className="mt-8" />
      </div>
    </div>
  );
}
