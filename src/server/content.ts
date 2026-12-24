import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { cache } from "react";
import { db } from "@/db/client";
import { navItems, pageBlocks, pages, siteSettings } from "@/db/schema";
import { parseBlock } from "@/lib/blocks";

export type SiteSettings = typeof siteSettings.$inferSelect;
export type NavLink = { label: string; href: string };
export type NavGroup = { label: string; href: string | null; children: NavLink[] };

const SLUG = /^[a-z0-9-]+(\/[a-z0-9-]+)*$/;

/** A published page with its blocks, or null. `cache` avoids asking twice per render. */
export const getPage = cache(async (slug: string) => {
  if (slug !== "" && !SLUG.test(slug)) return null;
  const [page] = await db.select().from(pages).where(and(eq(pages.slug, slug), eq(pages.status, "published")));
  if (!page) return null;
  const rows = await db.select().from(pageBlocks).where(eq(pageBlocks.pageId, page.id)).orderBy(asc(pageBlocks.position));
  return { ...page, blocks: rows.map(parseBlock) };
});

export async function listPublishedPages() {
  return db
    .select({ slug: pages.slug, updatedAt: pages.updatedAt })
    .from(pages)
    .where(eq(pages.status, "published"))
    .orderBy(asc(pages.sortOrder));
}

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const [settings] = await db.select().from(siteSettings);
  if (!settings) throw new Error("No site settings in the database. Run: npm run db:seed");
  return settings;
});

export const getNavigation = cache(async () => {
  const rows = await db.select().from(navItems).orderBy(asc(navItems.position));
  const groups = (location: "header" | "footer"): NavGroup[] =>
    rows
      .filter((row) => row.location === location && !row.parentId)
      .map((group) => ({
        label: group.label,
        href: group.href,
        children: rows
          .filter((row) => row.parentId === group.id)
          .map(({ label, href }) => ({ label, href: href ?? "/" })),
      }));
  return { header: groups("header"), footer: groups("footer") };
});
