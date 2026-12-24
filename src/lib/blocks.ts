import { z } from "zod";

/**
 * Every kind of page section and the content it needs. A new section needs an
 * entry here and a component in src/components/blocks.
 */
const href = z.string().regex(/^(\/(?!\/)|https:\/\/|tel:|mailto:)/, "must be a site path, https, tel or mailto link");
const image = z.object({
  src: z.string().startsWith("/images/"),
  alt: z.string(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
});
const button = z.object({ label: z.string(), href });
const stat = z.object({ value: z.string(), label: z.string() });
const heading = {
  eyebrow: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
};
const service = z.object({
  title: z.string(),
  kicker: z.string().optional(),
  text: z.string().optional(),
  href,
  linkLabel: z.string().default("View service"),
  image,
});

const dataSchemas = {
  "hero-home": z.object({
    ...heading,
    titleAccent: z.string(),
    description: z.string(),
    image,
    buttons: z.array(button),
    card: z.object({ label: z.string(), title: z.string(), stats: z.array(stat) }),
    links: z.array(z.object({ href, title: z.string(), text: z.string() })),
  }),
  "hero-banner": z.object({ ...heading, title: z.string(), description: z.string(), image, buttons: z.array(button) }),
  pills: z.object({ items: z.array(z.string()) }),
  logos: z.object({ ...heading, items: z.array(z.object({ label: z.string(), image })) }),
  "image-text": z.object({
    ...heading,
    text: z.string(),
    image,
    badge: z.object({ title: z.string(), text: z.string() }).optional(),
    stats: z.array(stat),
    buttons: z.array(button),
  }),
  "numbered-grid": z.object({
    ...heading,
    tone: z.enum(["light", "dark"]),
    columns: z.union([z.literal(2), z.literal(3), z.literal(4)]),
    items: z.array(z.object({ title: z.string(), text: z.string() })),
  }),
  overview: z.object({
    ...heading,
    text: z.string(),
    tags: z.array(z.string()),
    card: z.object({ title: z.string(), text: z.string(), image, button }),
  }),
  columns: z.object({ columns: z.array(z.string()).min(1).max(2) }),
  "rich-text": z.object({ html: z.string(), align: z.enum(["left", "center"]) }),
  "cta-banner": z.object({
    ...heading,
    description: z.string(),
    image,
    /** Percent of the screen height. */
    minHeight: z.number().min(0).max(100),
    buttons: z.array(button),
  }),
  "cta-card": z.object({ ...heading, description: z.string(), buttons: z.array(button) }),
  "visit-map": z.object({ ...heading, description: z.string(), buttons: z.array(button) }),
  "contact-form": z.object({ ...heading, submitLabel: z.string(), successMessage: z.string() }),
  faq: z.object({ ...heading, items: z.array(z.object({ question: z.string(), answer: z.string() })) }),
  gallery: z.object({ ...heading, layout: z.enum(["masonry", "mosaic"]), images: z.array(image).min(1) }),
  steps: z.object({ ...heading, items: z.array(z.object({ title: z.string(), text: z.string() })) }),
  stats: z.object({ items: z.array(stat) }),
  "service-cards": z.object({ ...heading, items: z.array(service) }),
  "service-tiles": z.object({ ...heading, items: z.array(service) }),
  "service-bento": z.object({ ...heading, items: z.array(service) }),
} as const;

export type BlockType = keyof typeof dataSchemas;
export type BlockData<T extends BlockType> = z.infer<(typeof dataSchemas)[T]>;
export type Background = "white" | "sand" | "none";
export type BlockImage = z.infer<typeof image>;
export type BlockButton = z.infer<typeof button>;

export type Block = {
  [T in BlockType]: { id: string; type: T; background: Background; paddingY: number; data: BlockData<T> };
}[BlockType];

const backgroundSchema = z.enum(["white", "sand", "none"]);

/** Turns a database row into a typed block, or throws an error that names the bad field. */
export function parseBlock(row: { id: string; type: string; background: string; paddingY: number; data: unknown }): Block {
  const schema = dataSchemas[row.type as BlockType];
  if (!schema) throw new Error(`Unknown block type "${row.type}" (block ${row.id})`);
  const data = schema.safeParse(row.data);
  if (!data.success) throw new Error(`Invalid ${row.type} block ${row.id}:\n${z.prettifyError(data.error)}`);
  return {
    id: row.id,
    type: row.type,
    background: backgroundSchema.parse(row.background),
    paddingY: row.paddingY,
    data: data.data,
  } as Block;
}
