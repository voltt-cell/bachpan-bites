import type { ReactNode } from "react";

interface Props {
  title: string;
  intro?: string;
  lastUpdated?: string;
  children: ReactNode;
}

export function PolicyShell({ title, intro, lastUpdated, children }: Props) {
  return (
    <div className="container py-14 max-w-3xl">
      <h1 className="font-display text-4xl md:text-5xl font-black tracking-tight">
        {title}
      </h1>
      {intro && (
        <p className="mt-3 text-lg text-muted-foreground">{intro}</p>
      )}
      {lastUpdated && (
        <p className="mt-2 text-xs text-muted-foreground">
          Last updated: {lastUpdated}
        </p>
      )}
      <div className="mt-10 space-y-6 text-foreground/85 leading-relaxed [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:text-foreground [&_p]:text-foreground/85 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1.5 [&_a]:text-primary [&_a:hover]:underline [&_strong]:text-foreground">
        {children}
      </div>
    </div>
  );
}
