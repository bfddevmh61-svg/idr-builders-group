import Image from "next/image";
import Link from "next/link";
import { WhatsAppIcon } from "@/components/ui/icons";
import { SmartLink } from "@/components/ui/smart-link";
import { whatsappHref } from "@/lib/links";
import type { NavGroup, SiteSettings } from "@/server/content";

export function SiteFooter({ settings, columns }: { settings: SiteSettings; columns: NavGroup[] }) {
  return (
    <footer className="relative w-full overflow-hidden bg-ink text-stone/80">
      <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-gold opacity-[0.12] blur-3xl" />
      <div className="relative mx-auto max-w-7xl px-6 py-14">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3 lg:grid-cols-5">
          <div className="col-span-2 md:col-span-3 lg:col-auto">
            <Link href="/" className="mb-4 inline-flex items-center gap-2">
              <Image src="/images/idr-builder-logo-1-86857.png" alt={settings.siteName} width={80} height={80} className="h-20 w-auto" />
            </Link>
            <p className="mb-2 max-w-xs text-sm leading-relaxed">{settings.tagline}</p>
            <p className="mb-5 text-xs">Reg. No. {settings.registrationNo}</p>
            <a href={whatsappHref(settings.whatsapp)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="mt-4 flex h-9 w-9 items-center justify-center rounded-full bg-gold/10 text-gold transition-all hover:-translate-y-0.5">
              <WhatsAppIcon className="h-4 w-4" />
            </a>
          </div>
          {columns.map((column) => (
            <div key={column.label}>
              <h3 className="mb-4 text-sm font-bold uppercase tracking-wider text-gold">{column.label}</h3>
              <ul className="space-y-2.5">
                {column.children.map((link) => (
                  <li key={link.label}>
                    <SmartLink href={link.href} prefetch={false} className="text-sm transition-colors hover:text-white">
                      {link.label}
                    </SmartLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
      <div className="relative border-t border-stone/15">
        <p className="mx-auto max-w-7xl px-6 py-5 text-center text-xs sm:text-left">
          © {new Date().getFullYear()} {settings.siteName}. All rights reserved. Reg. No. {settings.registrationNo}
          <span className="mx-2 opacity-50">·</span>Powered by{" "}
          <a href="https://passivecoder.com" target="_blank" rel="noopener" className="font-semibold text-stone transition-opacity hover:opacity-80">
            Passive Coder
          </a>
        </p>
      </div>
    </footer>
  );
}
