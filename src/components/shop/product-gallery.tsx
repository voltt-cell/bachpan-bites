"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface Props {
  images: string[];
  emoji: string;
  name: string;
}

export function ProductGallery({ images, emoji, name }: Props) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <div className="aspect-square rounded-3xl bg-gradient-to-br from-amber-100 via-rose-100 to-orange-100 flex items-center justify-center text-[16rem] shadow-md">
        {emoji}
      </div>
    );
  }

  return (
    <div>
      <div className="aspect-square rounded-3xl bg-gradient-to-br from-amber-100 via-rose-100 to-orange-100 overflow-hidden shadow-md">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={images[active]}
          alt={name}
          className="h-full w-full object-cover"
        />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => setActive(i)}
              className={cn(
                "relative h-20 w-20 shrink-0 rounded-xl overflow-hidden border-2 transition-all",
                i === active
                  ? "border-primary"
                  : "border-transparent opacity-70 hover:opacity-100"
              )}
              aria-label={`View image ${i + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt=""
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
