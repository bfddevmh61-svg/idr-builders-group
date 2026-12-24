import { FaqList } from "@/components/faq-list";
import { JsonLd } from "@/components/ui/json-ld";
import type { BlockProps } from ".";

export function Faq({ data }: BlockProps<"faq">) {
  return (
    <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <h2 className="mb-3 text-3xl font-bold">{data.title}</h2>
        {data.subtitle && <p className="leading-relaxed text-muted-foreground">{data.subtitle}</p>}
      </div>
      <FaqList items={data.items} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: data.items.map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        }}
      />
    </div>
  );
}
