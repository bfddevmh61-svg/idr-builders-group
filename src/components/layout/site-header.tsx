import { Clock, Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { WhatsAppIcon } from "@/components/ui/icons";
import { telHref, whatsappHref } from "@/lib/links";
import type { NavGroup, SiteSettings } from "@/server/content";
import { DesktopNav } from "./desktop-nav";
import { MobileNav } from "./mobile-nav";

export function SiteHeader({ settings, items }: { settings: SiteSettings; items: NavGroup[] }) {
  return (
    <header className="contents">
      <TopBar settings={settings} />
      <nav aria-label="Main" className="sticky top-0 z-50 w-full border-b border-border/60 bg-white text-[#1c1e21] shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex h-[4.5rem] min-w-0 items-center gap-2 sm:gap-4">
            <Link href="/" className="flex min-w-0 shrink items-center gap-2">
              <Image src="/images/idr-builder-logo-1-86857.png" alt={settings.siteName} width={58} height={58} loading="eager" className="h-[58px] w-auto min-w-0" />
            </Link>
            <DesktopNav items={items} />
            <div className="ml-auto flex shrink-0 items-center gap-2">
              <Link href="/contact-us" className="hidden items-center rounded-full bg-primary px-5 py-2.5 text-[0.9rem] font-semibold text-primary-foreground shadow-[0_8px_20px_-6px_hsl(38_63%_36%/0.45)] transition-all hover:-translate-y-0.5 md:inline-flex">
                Free Consultation
              </Link>
              <MobileNav items={items} />
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}

function TopBar({ settings }: { settings: SiteSettings }) {
  const phone = settings.phones[0];
  const item = "hidden min-w-0 items-center gap-1.5 whitespace-nowrap md:inline-flex";
  const icon = "h-3.5 w-3.5 shrink-0";
  return (
    <div className="w-full bg-ink text-[12.5px] text-[#e9e4da]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:gap-4 sm:px-6">
        <div className="hidden min-w-0 items-center gap-5 overflow-hidden md:flex">
          <a href={`mailto:${settings.email}`} className={`${item} opacity-90 hover:opacity-100`}>
            <Mail className={icon} aria-hidden />
            <span className="truncate">{settings.email}</span>
          </a>
          <a href={settings.mapUrl} target="_blank" rel="noopener noreferrer" className={`${item} opacity-90 hover:opacity-100`}>
            <MapPin className={icon} aria-hidden />
            <span className="truncate">{settings.areaLabel}</span>
          </a>
        </div>
        <div className="ms-auto flex min-w-0 items-center justify-end gap-3 sm:shrink-0 sm:gap-5">
          <span className={item}>
            <Clock className={icon} aria-hidden />
            <span className="truncate">{settings.hoursShort}</span>
          </span>
          {phone && (
            <a href={telHref(phone)} className="hidden items-center gap-1.5 whitespace-nowrap sm:inline-flex">
              <Phone className="h-3.5 w-3.5" aria-hidden />
              {telHref(phone).slice(4)}
            </a>
          )}
          <a
            href={whatsappHref(settings.whatsapp, settings.whatsappGreeting)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-whatsapp px-3 py-1 font-bold text-white max-[379px]:px-2"
          >
            <WhatsAppIcon className="h-3.5 w-3.5" />
            <span className="whitespace-nowrap max-[379px]:hidden">WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
