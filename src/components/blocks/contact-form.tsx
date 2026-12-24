import { Mail, MapPin, Phone, type LucideIcon } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { EnquiryForm } from "@/components/enquiry-form";
import { formatPhone, telHref, whatsappHref } from "@/lib/links";
import type { BlockProps } from ".";

export function ContactForm({ data, context: { settings, slug } }: BlockProps<"contact-form">) {
  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-0">
      <div className="grid items-stretch gap-8 md:grid-cols-2 lg:gap-12 [&>*]:min-w-0">
        <div className="border border-primary/10 bg-primary/[0.06] p-6 sm:p-8">
          <h2 className="mb-3 text-3xl font-bold">{data.title}</h2>
          <p className="mb-8 text-muted-foreground">{data.subtitle}</p>
          <div className="grid gap-5">
            <Detail icon={Phone} label="Call us">
              {settings.phones.map((phone, i) => (
                <Fragment key={phone}>
                  {i > 0 && " / "}
                  <a href={telHref(phone)} className="transition-colors hover:text-primary">{phone}</a>
                </Fragment>
              ))}{" "}
              (<a href={whatsappHref(settings.whatsapp)} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-primary">WhatsApp {formatPhone(settings.whatsapp)}</a>)
            </Detail>
            <Detail icon={Mail} label="Email us">
              <a href={`mailto:${settings.email}`} className="transition-colors hover:text-primary">{settings.email}</a>
            </Detail>
            <Detail icon={MapPin} label="Visit us">{settings.address}</Detail>
          </div>
        </div>
        <div className="border bg-card p-6 shadow-lg sm:p-8">
          <EnquiryForm sourcePage={`/${slug}`} submitLabel={data.submitLabel} successMessage={data.successMessage} />
        </div>
      </div>
    </div>
  );
}

function Detail({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-primary text-primary-foreground shadow-sm">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <span className="block text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</span>
        <span className="block font-medium [overflow-wrap:anywhere]">{children}</span>
      </div>
    </div>
  );
}
