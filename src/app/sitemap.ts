import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { listPublishedPages } from "@/server/content";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await listPublishedPages()).map(({ slug, updatedAt }) => ({
    url: slug ? `${env.SITE_URL}/${slug}` : env.SITE_URL,
    lastModified: updatedAt,
  }));
}
