import { PhotoGrid } from "@/components/photo-grid";
import type { BlockProps } from ".";

export function Gallery({ data }: BlockProps<"gallery">) {
  return (
    <>
      <div data-reveal className="mx-auto mb-10 max-w-2xl text-center">
        {data.eyebrow && <div className="mb-3"><span className="inline-block text-xs font-semibold uppercase tracking-[0.18em] text-primary">{data.eyebrow}</span></div>}
        {data.title && <h2 className="text-balance text-3xl font-bold tracking-tight sm:text-4xl">{data.title}</h2>}
        {data.subtitle && <p className="mt-4 text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">{data.subtitle}</p>}
      </div>
      <div className="mx-auto max-w-7xl">
        <PhotoGrid images={data.images} layout={data.layout} />
      </div>
    </>
  );
}
