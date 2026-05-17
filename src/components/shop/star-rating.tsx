"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  /** 0-5, can be fractional for display */
  value: number;
  size?: "sm" | "md" | "lg";
  /** If provided, the component is interactive (1-5 click) */
  onChange?: (rating: number) => void;
  className?: string;
}

const SIZES = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-6 w-6",
};

export function StarRating({ value, size = "md", onChange, className }: Props) {
  const interactive = Boolean(onChange);
  const cls = SIZES[size];
  return (
    <div
      className={cn("inline-flex items-center gap-0.5", className)}
      role={interactive ? "radiogroup" : "img"}
      aria-label={`${value.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const fill = Math.max(0, Math.min(1, value - (n - 1)));
        return (
          <button
            key={n}
            type="button"
            disabled={!interactive}
            onClick={() => onChange?.(n)}
            className={cn(
              "relative",
              interactive ? "cursor-pointer hover:scale-110 transition-transform" : "cursor-default"
            )}
            aria-label={`${n} stars`}
          >
            {/* Background outline star */}
            <Star className={cn(cls, "text-amber-300")} />
            {/* Filled overlay */}
            {fill > 0 && (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <Star className={cn(cls, "fill-amber-400 text-amber-400")} />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
