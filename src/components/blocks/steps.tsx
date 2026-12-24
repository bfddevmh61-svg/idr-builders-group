import type { BlockProps } from ".";

export function Steps({ data }: BlockProps<"steps">) {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-12 text-center">
        <h2 className="mb-3 text-3xl font-bold">{data.title}</h2>
        {data.subtitle && <p className="text-lg text-muted-foreground">{data.subtitle}</p>}
      </div>
      <div className="relative">
        <div aria-hidden className="absolute bottom-5 left-5 top-5 w-px bg-border" />
        <ol className="space-y-10">
          {data.items.map((item, i) => (
            <li key={item.title} className="relative flex items-start gap-6">
              <div aria-hidden className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground ring-4 ring-background">
                {String(i + 1).padStart(2, "0")}
              </div>
              <div className="flex-1 pt-1.5">
                <h3 className="mb-1 text-lg font-semibold">{item.title}</h3>
                {item.text && <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{item.text}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
