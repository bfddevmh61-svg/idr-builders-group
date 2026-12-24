import type { BlockProps } from ".";

export function Stats({ data }: BlockProps<"stats">) {
  return (
    <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-1 bg-border sm:grid-cols-4">
      {data.items.map((stat) => (
        <div key={stat.label} className="flex flex-col-reverse items-center justify-end bg-card p-8 text-center">
          <dt className="mt-2 text-pretty text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">{stat.label}</dt>
          <dd className={`font-black text-primary ${stat.value.length > 4 ? "text-3xl sm:text-4xl md:text-5xl" : "text-5xl"}`}>{stat.value}</dd>
        </div>
      ))}
    </dl>
  );
}
