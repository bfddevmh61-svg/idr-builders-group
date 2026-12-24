import { RichText } from "@/components/ui/rich-text";
import type { BlockProps } from ".";

export function RichTextBlock({ data }: BlockProps<"rich-text">) {
  return <RichText html={data.html} className={`mx-auto max-w-5xl ${data.align === "center" ? "text-center" : ""}`} />;
}

export function Columns({ data }: BlockProps<"columns">) {
  return (
    <div className={`mx-auto grid max-w-7xl items-start gap-12 ${data.columns.length > 1 ? "sm:grid-cols-2" : ""}`}>
      {data.columns.map((html, i) => (
        <RichText key={i} html={html} />
      ))}
    </div>
  );
}
