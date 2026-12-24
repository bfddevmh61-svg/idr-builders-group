import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { ButtonRow } from "@/components/ui/button-row";
import { breadcrumbs } from "@/lib/seo";
import type { BlockProps } from ".";

export function HeroBanner({ data, context }: BlockProps<"hero-banner">) {
  return (
    <div className="relative overflow-hidden bg-ink">
      <Image src={data.image.src} alt={data.image.alt} fill preload sizes="100vw" className="object-cover opacity-58" />
      <div className="hero-shade absolute inset-0" />
      <div className="relative mx-auto max-w-7xl px-6 py-20 lg:py-28">
        <nav aria-label="Breadcrumb" className="mb-5 text-sm text-white/55">
          {breadcrumbs(context.slug).map((crumb) => (
            <Fragment key={crumb.href}>
              <Link href={crumb.href} className="hover:text-white">{crumb.label}</Link>
              <i aria-hidden className="mx-1.5 not-italic opacity-60">/</i>
            </Fragment>
          ))}
          <span aria-current="page" className="font-semibold text-white">{data.title}</span>
        </nav>
        {data.eyebrow && <span className="eyebrow mb-3 text-gold">{data.eyebrow}</span>}
        <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[4.2rem]">{data.title}</h1>
        {data.description && <p className="mb-8 mt-4 max-w-2xl text-lg leading-relaxed text-white/75">{data.description}</p>}
        <ButtonRow buttons={data.buttons} primary="btn btn-primary" secondary="btn btn-outline-light" />
      </div>
    </div>
  );
}
