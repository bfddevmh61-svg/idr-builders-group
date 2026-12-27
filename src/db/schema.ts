import { sql } from "drizzle-orm";
import {
  check, index, integer, jsonb, pgEnum, pgTable, smallint, text, timestamp, uniqueIndex, uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const updatedAt = () =>
  timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date());

// Row level security is on for every table and no policy exists, so Supabase's public
// Data API cannot read them. The site connects as the tables' owner, which is not affected.

/* ---------- Website content ---------- */

export const pageStatus = pgEnum("page_status", ["draft", "published"]);

export const pages = pgTable("pages", {
  id: uuid("id").primaryKey().defaultRandom(),
  /** Path without leading slash. The home page is the empty string. */
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  seoTitle: text("seo_title").notNull(),
  seoDescription: text("seo_description").notNull(),
  status: pageStatus("status").notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}).enableRLS();

/** The sections of a page, top to bottom. `data` is checked by src/lib/blocks.ts. */
export const pageBlocks = pgTable(
  "page_blocks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    pageId: uuid("page_id").notNull().references(() => pages.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    type: text("type").notNull(),
    background: text("background").notNull().default("white"),
    paddingY: smallint("padding_y").notNull().default(104),
    data: jsonb("data").notNull(),
  },
  (t) => [uniqueIndex("page_blocks_page_position").on(t.pageId, t.position)],
).enableRLS();

export const navLocation = pgEnum("nav_location", ["header", "footer"]);

export const navItems = pgTable(
  "nav_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    location: navLocation("location").notNull(),
    parentId: uuid("parent_id").references((): AnyPgColumn => navItems.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    href: text("href"),
    position: integer("position").notNull(),
  },
  (t) => [index("nav_items_parent").on(t.parentId)],
).enableRLS();

/** Company details used across the site. Always exactly one row. */
export const siteSettings = pgTable(
  "site_settings",
  {
    id: smallint("id").primaryKey().default(1),
    siteName: text("site_name").notNull(),
    tagline: text("tagline").notNull(),
    description: text("description").notNull(),
    registrationNo: text("registration_no").notNull(),
    email: text("email").notNull(),
    phones: text("phones").array().notNull(),
    /** Digits only, with country code. */
    whatsapp: text("whatsapp").notNull(),
    whatsappGreeting: text("whatsapp_greeting").notNull(),
    address: text("address").notNull(),
    areaLabel: text("area_label").notNull(),
    mapUrl: text("map_url").notNull(),
    hours: text("hours").notNull(),
    hoursShort: text("hours_short").notNull(),
    googleSiteVerification: text("google_site_verification"),
    updatedAt: updatedAt(),
  },
  (t) => [check("site_settings_single_row", sql`${t.id} = 1`)],
).enableRLS();

/* ---------- Contact form ---------- */

export const enquiryStatus = pgEnum("enquiry_status", ["new", "read", "archived"]);

export const enquiries = pgTable(
  "enquiries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    message: text("message").notNull(),
    sourcePage: text("source_page").notNull(),
    status: enquiryStatus("status").notNull().default("new"),
    createdAt: createdAt(),
  },
  (t) => [index("enquiries_status_created").on(t.status, t.createdAt.desc())],
).enableRLS();

/* ---------- Admin and abuse protection ---------- */

export const adminUsers = pgTable("admin_users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: createdAt(),
}).enableRLS();

/** Only a hash of the session token is stored, so a leaked table cannot be used to sign in. */
export const adminSessions = pgTable(
  "admin_sessions",
  {
    tokenHash: text("token_hash").primaryKey(),
    userId: uuid("user_id").notNull().references(() => adminUsers.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("admin_sessions_user").on(t.userId)],
).enableRLS();

/** Keys are HMACs, so no IP addresses are stored. */
export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  hits: integer("hits").notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
}).enableRLS();
