import Image from "next/image";
import { ButtonRow } from "@/components/ui/button-row";
import { SmartLink } from "@/components/ui/smart-link";
import type { BlockProps } from ".";

export function HeroHome({ data }: BlockProps<"hero-home">) {
  return (
    <div className="relative overflow-hidden bg-ink">
      <Image src={data.image.src} alt={data.image.alt} fill preload sizes="100vw" className="object-cover opacity-55" />
      <div className="hero-shade absolute inset-0" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 pb-14 pt-20 lg:grid-cols-[1.25fr_.85fr] lg:gap-14 lg:pb-24 lg:pt-28">
        <div className="flex flex-col items-start gap-6">
          {data.eyebrow && (
            <span className="inline-flex items-center gap-2.5 rounded-full border border-gold/40 bg-gold/10 px-4 py-2 text-sm font-semibold text-white/85">
              <i className="h-2 w-2 rounded-full bg-gold shadow-[0_0_12px_var(--color-gold)]" />
              {data.eyebrow}
            </span>
          )}
          <h1 className="text-[2.4rem] font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.65rem]">
            {data.title}
            <br />
            <span className="text-gradient text-gradient-light">{data.titleAccent}</span>
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-white/75">{data.description}</p>
          <ButtonRow buttons={data.buttons} primary="btn btn-primary" secondary="btn btn-outline-light" />
        </div>
        <div className="rounded-[14px] border border-gold/28 bg-ink/55 p-6 text-white shadow-2xl backdrop-blur-[14px] sm:p-7">
          <span className="block text-[11px] font-bold uppercase tracking-[.18em] text-gold">{data.card.label}</span>
          <b className="mt-1.5 block font-heading text-2xl font-extrabold">{data.card.title}</b>
          <dl className="mt-11 grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
            {data.card.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse justify-end">
                <dt className="text-xs leading-6 text-white/55">{stat.label}</dt>
                <dd className="font-heading text-xl font-extrabold">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="relative border-t border-white/10 bg-black/30 backdrop-blur">
        <div className="mx-auto grid max-w-7xl grid-cols-2 px-6 md:grid-cols-3 lg:grid-cols-4">
          {data.links.map((link) => (
            <SmartLink key={link.href} href={link.href} className="border-l border-t border-white/10 px-4 py-5 transition-colors hover:bg-white/5 lg:border-t-0">
              <b className="block font-heading text-[1.05rem] font-extrabold text-white">{link.title}</b>
              <span className="text-[13px] text-white/55">{link.text}</span>
            </SmartLink>
          ))}
        </div>
      </div>
    </div>
  );
}
