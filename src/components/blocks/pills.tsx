import { Check } from "lucide-react";
import type { BlockProps } from ".";

export function Pills({ data }: BlockProps<"pills">) {
  return (
    <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-2">
      {data.items.map((item) => (
        <li key={item} className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3.5 py-2 text-sm transition-colors hover:border-primary/50">
          <Check className="h-3.5 w-3.5 text-primary" aria-hidden />
          <span className="text-wrap font-medium">{item}</span>
        </li>
      ))}
    </ul>
  );
}
