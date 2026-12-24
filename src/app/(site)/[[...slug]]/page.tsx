import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageBlocks } from "@/components/blocks";
import { JsonLd } from "@/components/ui/json-ld";
import { env } from "@/lib/env";
import { breadcrumbs } from "@/lib/seo";
import { getPage, getSettings, listPublishedPages } from "@/server/content";

/** Pages are built ahead of time and refreshed from the database at most once an hour. */
export const revalidate = 3600;

/** Only pages known at build time exist, so made-up addresses cost no database work or disk space. */
export const dynamicParams = false;

type Props = { params: Promise<{ slug?: string[] }> };

const pagePath = async (params: Props["params"]) => ((await params).slug ?? []).join("/");

export async function generateStaticParams() {
  return (await listPublishedPages()).map(({ slug }) => ({ slug: slug ? slug.split("/") : [] }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = await pagePath(params);
  const [page, settings] = await Promise.all([getPage(slug), getSettings()]);
  if (!page) notFound();

  const hero = page.blocks.find((block) => block.type === "hero-home" || block.type === "hero-banner");
  const url = `/${slug}`;
  return {
    title: page.seoTitle,
    description: page.seoDescription,
    alternates: { canonical: url },
    openGraph: { type: "website", url, title: page.seoTitle, description: page.seoDescription, siteName: settings.siteName, images: hero && [hero.data.image.src] },
    twitter: { card: "summary_large_image" },
    verification: settings.googleSiteVerification ? { google: settings.googleSiteVerification } : undefined,
  };
}

export default async function Page({ params }: Props) {
  const slug = await pagePath(params);
  const [page, settings] = await Promise.all([getPage(slug), getSettings()]);
  if (!page) notFound();

  const url = (path: string) => `${env.SITE_URL}${path}`;
  const structuredData = slug
    ? {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [...breadcrumbs(slug), { label: page.title, href: `/${slug}` }].map((crumb, i) => ({
          "@type": "ListItem", position: i + 1, name: crumb.label, item: url(crumb.href),
        })),
      }
    : {
        "@context": "https://schema.org",
        "@type": "LocalBusiness",
        name: settings.siteName,
        description: settings.description,
        url: env.SITE_URL,
        logo: url("/images/idr-builder-logo-1-86857.png"),
        image: url("/images/idr-builder-logo-1-86857.png"),
        telephone: settings.phones[0],
        email: settings.email,
        address: settings.address,
      };

  return (
    <>
      <JsonLd data={structuredData} />
      <PageBlocks blocks={page.blocks} context={{ slug, settings }} />
    </>
  );
}
