import { Clock, MapPin, Phone } from "lucide-react";
import { Fragment } from "react";
import { ButtonRow } from "@/components/ui/button-row";
import { mapEmbedUrl, telHref } from "@/lib/links";
import type { BlockProps } from ".";

export function VisitMap({ data, context: { settings } }: BlockProps<"visit-map">) {
  const icon = "mt-1 h-4 w-4 shrink-0 text-gold";
  return (
    <div className="bg-[linear-gradient(160deg,color-mix(in_srgb,var(--color-ink)_82%,var(--color-primary)),var(--color-ink))] px-6 py-16 sm:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div data-reveal>
          {data.eyebrow && <span className="eyebrow mb-3 text-gold">{data.eyebrow}</span>}
          <h2 className="text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-4xl lg:text-[2.8rem]">{data.title}</h2>
          <p className="mt-4 text-lg leading-relaxed text-white/70">{data.description}</p>
          <ul className="my-7 grid gap-3 text-white/80">
            <li className="flex items-start gap-3"><MapPin className={icon} aria-hidden />{settings.address}</li>
            <li className="flex items-start gap-3">
              <Phone className={icon} aria-hidden />
              <span className="font-bold text-white">
                {settings.phones.map((phone, i) => (
                  <Fragment key={phone}>
                    {i > 0 && " / "}
                    <a href={telHref(phone)}>{phone}</a>
                  </Fragment>
                ))}
              </span>
            </li>
            <li className="flex items-start gap-3"><Clock className={icon} aria-hidden />{settings.hours}</li>
          </ul>
          <ButtonRow buttons={data.buttons} primary="btn btn-primary" secondary="btn btn-outline-light" />
        </div>
        <div data-reveal className="aspect-[4/3] overflow-hidden rounded-[14px] border border-gold/30 shadow-2xl">
          <iframe src={mapEmbedUrl(settings.address)} title="Map" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-full w-full border-0" />
        </div>
      </div>
    </div>
  );
}
