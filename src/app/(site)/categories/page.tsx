import Link from "next/link";
import { getCategoriesQuery } from "@/server/queries";

export const dynamic = "force-dynamic";

export default function CategoriesPage() {
  const cats = getCategoriesQuery();
  const emojis = ["🍭", "🥔", "🍪", "🧊"];
  return (
    <div className="container py-10">
      <h1 className="font-display text-4xl md:text-5xl font-black mb-2">
        Categories
      </h1>
      <p className="text-muted-foreground mb-8">
        Pick a vibe. Take a trip down memory lane.
      </p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
        {cats.map((c, i) => (
          <Link
            key={c.id}
            href={`/shop?category=${c.slug}`}
            className="group relative aspect-square rounded-3xl border border-border bg-gradient-to-br from-amber-100 via-rose-100 to-orange-100 overflow-hidden hover:shadow-xl transition-shadow"
          >
            <div className="absolute inset-0 flex items-center justify-center text-8xl group-hover:scale-110 transition-transform duration-500">
              {emojis[i % emojis.length]}
            </div>
            <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/50 to-transparent">
              <h3 className="font-display font-bold text-white text-2xl">
                {c.name}
              </h3>
              {c.description && (
                <p className="text-white/85 text-sm">{c.description}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
