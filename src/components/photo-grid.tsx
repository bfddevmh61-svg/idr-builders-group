"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { BlockImage } from "@/lib/blocks";

/** The mosaic shows this many photos; the viewer still steps through all of them. */
const MOSAIC_PHOTOS = 5;

export function PhotoGrid({ images, layout }: { images: BlockImage[]; layout: "masonry" | "mosaic" }) {
  const [current, setCurrent] = useState<number | null>(null);
  const tile = (index: number, className: string, sizes: string, fill: boolean) => {
    const image = images[index]!;
    return (
      <button key={image.src} type="button" aria-label={`Open photo ${index + 1}: ${image.alt}`} onClick={() => setCurrent(index)} className={`relative block overflow-hidden ${className}`}>
        {fill ? (
          <Image src={image.src} alt={image.alt} fill sizes={sizes} className="object-cover" />
        ) : (
          <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} className="h-auto w-full" />
        )}
      </button>
    );
  };

  return (
    <>
      {layout === "mosaic" ? (
        <div className="grid gap-2 md:grid-cols-2">
          {tile(0, "aspect-[4/3] md:aspect-auto", "(min-width: 768px) 640px, 100vw", true)}
          <div className="grid grid-cols-2 gap-2">
            {images.slice(1, MOSAIC_PHOTOS).map((_, i) => tile(i + 1, "aspect-square", "(min-width: 768px) 320px, 50vw", true))}
          </div>
        </div>
      ) : (
        <div className="columns-2 gap-3 md:columns-3">
          {images.map((_, i) => tile(i, "mb-3 w-full break-inside-avoid", "(min-width: 1280px) 420px, (min-width: 768px) 33vw, 50vw", false))}
        </div>
      )}
      {current !== null && <Viewer images={images} index={current} onChange={setCurrent} onClose={() => setCurrent(null)} />}
    </>
  );
}

function Viewer({ images, index, onChange, onClose }: {
  images: BlockImage[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  // showModal() keeps focus inside, closes on Escape and returns focus afterwards.
  useEffect(() => dialog.current?.showModal(), []);

  const image = images[index]!;
  const hasPrevious = index > 0;
  const hasNext = index < images.length - 1;
  const control = "absolute z-10 p-2 text-white hover:bg-white/10";

  return (
    <dialog
      ref={dialog}
      aria-label="Photo viewer"
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" && hasPrevious) onChange(index - 1);
        if (event.key === "ArrowRight" && hasNext) onChange(index + 1);
      }}
      className="fixed inset-0 m-0 flex h-full max-h-none w-full max-w-none items-center justify-center bg-black/95"
    >
      <button type="button" aria-label="Close" onClick={onClose} className={`${control} right-4 top-4`}><X className="h-6 w-6" /></button>
      {hasPrevious && <button type="button" aria-label="Previous photo" onClick={() => onChange(index - 1)} className={`${control} left-4`}><ChevronLeft className="h-8 w-8" /></button>}
      <div className="pointer-events-none relative h-full max-h-[85vh] w-full max-w-4xl">
        <Image key={image.src} src={image.src} alt={image.alt} fill sizes="(min-width: 896px) 896px, 100vw" loading="eager" className="object-contain" />
      </div>
      {hasNext && <button type="button" aria-label="Next photo" onClick={() => onChange(index + 1)} className={`${control} right-4`}><ChevronRight className="h-8 w-8" /></button>}
      <p aria-live="polite" className="absolute bottom-4 text-sm text-white/60">{index + 1} / {images.length}</p>
    </dialog>
  );
}
