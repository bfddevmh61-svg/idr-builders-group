import type { ReactNode } from "react";
import { FloatingContact } from "@/components/layout/floating-contact";
import { RevealObserver } from "@/components/layout/reveal-observer";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getNavigation, getSettings } from "@/server/content";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [settings, navigation] = await Promise.all([getSettings(), getNavigation()]);
  return (
    <>
      <noscript><style>{"[data-reveal]{opacity:1;transform:none}"}</style></noscript>
      <a href="#content" className="sr-only z-[60] bg-white px-4 py-2 focus:not-sr-only focus:fixed focus:left-2 focus:top-2">Skip to content</a>
      <SiteHeader settings={settings} items={navigation.header} />
      <main id="content">{children}</main>
      <SiteFooter settings={settings} columns={navigation.footer} />
      <FloatingContact siteName={settings.siteName} phone={settings.phones[0] ?? ""} whatsapp={settings.whatsapp} />
      <RevealObserver />
    </>
  );
}
