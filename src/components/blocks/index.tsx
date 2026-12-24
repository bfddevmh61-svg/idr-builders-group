import type { ComponentType } from "react";
import type { Block, BlockData, BlockType } from "@/lib/blocks";
import type { SiteSettings } from "@/server/content";
import { ContactForm } from "./contact-form";
import { CtaBanner } from "./cta-banner";
import { CtaCard } from "./cta-card";
import { Faq } from "./faq";
import { Gallery } from "./gallery";
import { HeroBanner } from "./hero-banner";
import { HeroHome } from "./hero-home";
import { ImageText } from "./image-text";
import { Logos } from "./logos";
import { NumberedGrid } from "./numbered-grid";
import { Overview } from "./overview";
import { Pills } from "./pills";
import { Section } from "./section";
import { ServiceBento } from "./service-bento";
import { ServiceCards } from "./service-cards";
import { ServiceTiles } from "./service-tiles";
import { Stats } from "./stats";
import { Steps } from "./steps";
import { Columns, RichTextBlock } from "./text";
import { VisitMap } from "./visit-map";

export type PageContext = { slug: string; settings: SiteSettings };
export type BlockProps<T extends BlockType> = { data: BlockData<T>; context: PageContext };

const components: { [T in BlockType]: ComponentType<BlockProps<T>> } = {
  "hero-home": HeroHome,
  "hero-banner": HeroBanner,
  pills: Pills,
  logos: Logos,
  "image-text": ImageText,
  "numbered-grid": NumberedGrid,
  overview: Overview,
  columns: Columns,
  "rich-text": RichTextBlock,
  "cta-banner": CtaBanner,
  "cta-card": CtaCard,
  "visit-map": VisitMap,
  "contact-form": ContactForm,
  faq: Faq,
  gallery: Gallery,
  steps: Steps,
  stats: Stats,
  "service-cards": ServiceCards,
  "service-tiles": ServiceTiles,
  "service-bento": ServiceBento,
};

/** Renders the sections of a page in order. */
export function PageBlocks({ blocks, context }: { blocks: Block[]; context: PageContext }) {
  return blocks.map((block) => {
    const Component = components[block.type] as ComponentType<{ data: Block["data"]; context: PageContext }>;
    // The photo banner paints its own background edge to edge, so it handles its spacing itself.
    const paddingY = block.type === "cta-banner" ? 0 : block.paddingY;
    return (
      <Section key={block.id} type={block.type} background={block.background} paddingY={paddingY}>
        <Component data={block.data} context={context} />
      </Section>
    );
  });
}
