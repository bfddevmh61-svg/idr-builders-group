import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { parseBlock } from "./blocks";
import { enquirySchema } from "./enquiry";
import { cleanHtml } from "./html";
import { isInternal, telHref, whatsappHref } from "./links";
import { hashPassword, verifyPassword } from "./password";
import { breadcrumbs } from "./seo";

test("cleanHtml removes anything that can run code", () => {
  assert.equal(cleanHtml('<p onclick="x()">Hi<script>x()</script></p>'), "<p>Hi</p>");
  assert.equal(cleanHtml('<a href="javascript:x()">a</a>'), "<a>a</a>");
  assert.equal(cleanHtml('<a href="/projects">a</a>'), '<a href="/projects">a</a>');
});

test("links", () => {
  assert.equal(telHref("+60 19-504 0171"), "tel:+60195040171");
  assert.equal(whatsappHref("60174262570", "a & b"), "https://wa.me/60174262570?text=a%20%26%20b");
  assert.equal(isInternal("//evil.example"), false);
});

test("breadcrumbs follow the page path", () => {
  assert.deepEqual(breadcrumbs("industry/projects").map((c) => c.href), ["/", "/industry"]);
  assert.deepEqual(breadcrumbs("projects").map((c) => c.href), ["/"]);
});

test("passwords verify only when they match", async () => {
  const hash = await hashPassword("correct horse battery");
  assert.equal(await verifyPassword("correct horse battery", hash), true);
  assert.equal(await verifyPassword("wrong", hash), false);
  assert.equal(await verifyPassword("anything", "broken"), false);
});

test("enquiries are trimmed and checked", () => {
  const base = { name: " Ali ", email: "ali@example.com", phone: "", message: "Hello", sourcePage: "/contact-us" };
  assert.deepEqual(enquirySchema.parse(base), { ...base, name: "Ali", phone: null });
  assert.equal(enquirySchema.safeParse({ ...base, email: "nope" }).success, false);
  assert.equal(enquirySchema.safeParse({ ...base, message: "x".repeat(4001) }).success, false);
  assert.equal(enquirySchema.parse({ ...base, sourcePage: "https://evil.example" }).sourcePage, "/");
});

test("seed content is valid, and every internal link and image exists", async () => {
  const seed = JSON.parse(await readFile("db/seed/content.json", "utf8"));
  const slugs = new Set(seed.pages.map((page: { slug: string }) => `/${page.slug}`));
  for (const page of seed.pages) for (const block of page.blocks) parseBlock({ ...block, id: page.slug });

  const text = JSON.stringify(seed);
  for (const [, href] of text.matchAll(/"href":"(\/[^"]*)"/g)) assert.ok(slugs.has(href), `missing page ${href}`);
  for (const [, href] of text.matchAll(/href=\\"(\/[^"\\]*)/g)) assert.ok(slugs.has(href), `missing page ${href}`);
  for (const [, src] of text.matchAll(/"src":"([^"]+)"/g)) await readFile(`public${src}`);
});
