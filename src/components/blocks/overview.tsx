import { Check } from "lucide-react";
import Image from "next/image";
import { WhatsAppIcon } from "@/components/ui/icons";
import { SmartLink } from "@/components/ui/smart-link";
import type { BlockProps } from ".";

export function Overview({ data }: BlockProps<"overview">) {
  const { card } = data;
  return (
    <div className="mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-[1.25fr_1fr]">
      <div data-reveal>
        {data.eyebrow && <span className="eyebrow mb-3">{data.eyebrow}</span>}
        <h2 className="mb-4 text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-4xl">{data.title}</h2>
        <p className="whitespace-pre-line text-base leading-relaxed text-muted-foreground sm:text-lg">{data.text}</p>
        <ul className="mt-7 flex flex-wrap gap-2.5">
          {data.tags.map((tag) => (
            <li key={tag} className="flex items-center gap-2 bg-primary/10 px-3.5 py-2 text-sm font-semibold">
              <Check className="h-4 w-4 text-primary" aria-hidden />
              {tag}
            </li>
          ))}
        </ul>
      </div>
      <aside data-reveal className="overflow-hidden rounded-[10px] border bg-card shadow-xl lg:sticky lg:top-28">
        <Image src={card.image.src} alt={card.image.alt} width={card.image.width} height={card.image.height} sizes="(min-width: 1024px) 560px, 100vw" className="aspect-[16/10] w-full object-cover" />
        <div className="p-6">
          <strong className="block font-heading text-xl font-extrabold">{card.title}</strong>
          <p className="mb-5 mt-2 leading-relaxed text-muted-foreground">{card.text}</p>
          <SmartLink href={card.button.href} className="btn btn-primary">
            {card.button.href.startsWith("https://wa.me/") && <WhatsAppIcon className="h-4 w-4" />}
            {card.button.label}
          </SmartLink>
        </div>
      </aside>
    </div>
  );
}
