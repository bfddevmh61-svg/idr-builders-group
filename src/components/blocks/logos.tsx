import Image from "next/image";
import type { BlockProps } from ".";

export function Logos({ data }: BlockProps<"logos">) {
  return (
    <div className="mx-auto max-w-6xl">
      {data.title && <h2 className="mb-10 text-center text-3xl font-bold">{data.title}</h2>}
      <ul className="flex flex-wrap items-start justify-center gap-6">
        {data.items.map(({ label, image }) => (
          <li key={label} className="w-[calc(50%-12px)] sm:w-[calc(33.333%-16px)]">
            <div className="flex h-24 items-center justify-center border border-border/60 bg-white p-4 shadow-sm sm:h-28">
              <Image src={image.src} alt="" width={image.width} height={image.height} sizes="160px" className="max-h-full w-auto max-w-full object-contain" />
            </div>
            <p className="mt-3 text-center text-sm font-semibold">{label}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
