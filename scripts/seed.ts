/** Fills an empty database with the website content. `--force` replaces existing content. */
import "./load-env";
import { readFile } from "node:fs/promises";
import { count } from "drizzle-orm";
import { navItems, pageBlocks, pages, siteSettings } from "@/db/schema";
import { parseBlock } from "@/lib/blocks";

const { db, sqlClient } = await import("@/db/client");

type SeedLink = { label: string; href?: string; children?: SeedLink[] };
type Seed = {
  settings: typeof siteSettings.$inferInsert;
  navigation: Record<"header" | "footer", SeedLink[]>;
  pages: (Pick<typeof pages.$inferInsert, "slug" | "title" | "seoTitle" | "seoDescription"> & {
    blocks: { type: string; background: string; paddingY: number; data: unknown }[];
  })[];
};

const seed: Seed = JSON.parse(await readFile("db/seed/content.json", "utf8"));
const force = process.argv.includes("--force");

try {
  const [existing] = await db.select({ total: count() }).from(pages);
  if (existing?.total && !force) {
    console.log("The database already has pages, so nothing was changed.");
    console.log("To replace all pages, menus and settings with the seed file: npm run db:seed -- --force");
  } else {
    await db.transaction(async (tx) => {
      await tx.delete(pages);
      await tx.delete(navItems);
      await tx.delete(siteSettings);
      await tx.insert(siteSettings).values({ ...seed.settings, id: 1 });

      for (const location of ["header", "footer"] as const) {
        for (const [position, group] of seed.navigation[location].entries()) {
          const [parent] = await tx
            .insert(navItems)
            .values({ location, label: group.label, href: group.href, position })
            .returning({ id: navItems.id });
          const children = (group.children ?? []).map((child, index) => ({
            location, parentId: parent!.id, label: child.label, href: child.href, position: index,
          }));
          if (children.length) await tx.insert(navItems).values(children);
        }
      }

      for (const [sortOrder, { blocks, ...page }] of seed.pages.entries()) {
        blocks.forEach((block, i) => parseBlock({ ...block, id: `${page.slug || "home"}#${i}` }));
        const [row] = await tx
          .insert(pages)
          .values({ ...page, sortOrder, status: "published" })
          .returning({ id: pages.id });
        await tx.insert(pageBlocks).values(blocks.map((block, position) => ({ ...block, pageId: row!.id, position })));
      }
    });
    console.log(`Added ${seed.pages.length} pages, the menus and the site settings.`);
  }
} finally {
  await sqlClient.end();
}
