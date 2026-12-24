import type { BlockProps } from ".";

const columnClass = { 2: "", 3: "lg:grid-cols-3", 4: "lg:grid-cols-4" } as const;

const tones = {
  dark: {
    wrapper: "bg-ink",
    eyebrow: "text-gold",
    title: "text-white",
    subtitle: "text-white/70",
    grid: "gap-4",
    card: "rounded-[6px] border border-gold/20 bg-white/[.03] hover:-translate-y-1",
    number: "text-gold",
    text: "text-white/65",
  },
  light: {
    wrapper: "",
    eyebrow: "",
    title: "text-foreground",
    subtitle: "text-muted-foreground",
    grid: "overflow-hidden rounded-[10px] border bg-card",
    card: "border-b border-r",
    number: "text-primary",
    text: "text-muted-foreground",
  },
} as const;

export function NumberedGrid({ data }: BlockProps<"numbered-grid">) {
  const tone = tones[data.tone];
  return (
    <div className={`px-6 py-16 sm:py-24 ${tone.wrapper}`}>
      <div className="mx-auto max-w-7xl">
        <div data-reveal className="mx-auto mb-12 max-w-3xl text-center">
          {data.eyebrow && <span className={`eyebrow mb-3 ${tone.eyebrow}`}>{data.eyebrow}</span>}
          {data.title && <h2 className={`text-balance text-3xl font-extrabold leading-[1.08] tracking-tight sm:text-4xl lg:text-[2.8rem] ${tone.title}`}>{data.title}</h2>}
          {data.subtitle && <p className={`mt-4 text-pretty text-base leading-relaxed sm:text-lg ${tone.subtitle}`}>{data.subtitle}</p>}
        </div>
        <div className={`grid sm:grid-cols-2 ${columnClass[data.columns]} ${tone.grid}`}>
          {data.items.map((item, i) => (
            <div key={item.title} data-reveal className={`p-6 transition-all sm:p-7 ${tone.card}`}>
              <span className={`font-heading text-sm font-extrabold ${tone.number}`}>{String(i + 1).padStart(2, "0")}</span>
              <h3 className={`mb-2 mt-2 text-lg font-extrabold ${tone.title}`}>{item.title}</h3>
              {item.text && <p className={`text-[15px] ${tone.text}`}>{item.text}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
