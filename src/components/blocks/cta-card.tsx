import { ButtonRow } from "@/components/ui/button-row";
import type { BlockProps } from ".";

export function CtaCard({ data }: BlockProps<"cta-card">) {
  const button = "inline-flex items-center justify-center px-7 py-3.5 text-center text-sm font-semibold transition-all";
  return (
    <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 border bg-card px-10 py-10 md:flex-row">
      <div className="max-w-xl">
        <h2 className="text-2xl font-normal tracking-wide md:text-3xl">{data.title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{data.description}</p>
      </div>
      <ButtonRow buttons={data.buttons} className="shrink-0" primary={`${button} bg-primary text-primary-foreground hover:opacity-90`} secondary={`${button} border-2 border-current hover:bg-muted`} />
    </div>
  );
}
