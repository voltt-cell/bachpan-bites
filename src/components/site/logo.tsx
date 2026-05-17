"use client";

import { cn } from "@/lib/utils";
import { siteConfig } from "@/lib/site-config";

interface Props {
  variant?: "full" | "icon";
  className?: string;
  /** Size of the icon (px). The wordmark scales with the parent text size. */
  size?: number;
}

/** Inline SVG candy icon — used by both <Logo /> and other places. */
export function CandyIcon({ size = 36, className }: { size?: number; className?: string }) {
  const id = "logo-candy";
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fb923c" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#e11d48" />
        </linearGradient>
      </defs>
      {/* left wrapper twist */}
      <path
        d="M 19 32 L 6 22 Q 4 32 6 42 Z"
        fill={`url(#${id})`}
        stroke="#7c2d12"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* right wrapper twist */}
      <path
        d="M 45 32 L 58 22 Q 60 32 58 42 Z"
        fill={`url(#${id})`}
        stroke="#7c2d12"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* candy body */}
      <ellipse
        cx="32"
        cy="32"
        rx="14"
        ry="11"
        fill={`url(#${id})`}
        stroke="#7c2d12"
        strokeWidth="2.4"
      />
      <path
        d="M 22 32 Q 27 27 32 32 T 42 32"
        stroke="#fff5d8"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        opacity="0.7"
      />
      <ellipse cx="27" cy="28" rx="3.5" ry="1.8" fill="#fff" opacity="0.7" />
    </svg>
  );
}

export function Logo({ variant = "full", className, size = 36 }: Props) {
  const [first, ...rest] = siteConfig.name.split(" ");
  const second = rest.join(" ");

  if (variant === "icon") {
    return <CandyIcon size={size} className={className} />;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-display font-black leading-none",
        className
      )}
    >
      <CandyIcon size={size} className="bb-wiggle" />
      <span className="flex flex-col -space-y-1">
        <span className="text-foreground">{first}</span>
        <span className="bb-text-gradient italic">{second}</span>
      </span>
    </span>
  );
}
