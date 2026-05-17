import Link from "next/link";
import { ProductCard } from "@/components/shop/product-card";
import { getCategoriesQuery, getProductsQuery } from "@/server/queries";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: { category?: string; q?: string; featured?: string };
}

export default function ShopPage({ searchParams }: Props) {
  const categories = getCategoriesQuery();
  const products = getProductsQuery({
    categorySlug: searchParams.category,
    search: searchParams.q,
    featured: searchParams.featured === "true",
  });

  return (
    <div className="container py-10">
      <div className="mb-6">
        <h1 className="font-display text-4xl md:text-5xl font-black">
          The Snack Stop
        </h1>
        <p className="text-muted-foreground mt-2">
          {products.length} delicious memories waiting for you.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
        <CategoryChip label="All" href="/shop" active={!searchParams.category} />
        {categories.map((c) => (
          <CategoryChip
            key={c.id}
            label={c.name}
            href={`/shop?category=${c.slug}`}
            active={searchParams.category === c.slug}
          />
        ))}
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🤔</div>
          <p className="text-muted-foreground">No snacks match your filter.</p>
          <Link href="/shop" className="text-primary underline mt-2 inline-block">
            Show everything
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryChip({
  label,
  href,
  active,
}: {
  label: string;
  href: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
        active
          ? "bg-primary text-primary-foreground border-primary"
          : "border-border bg-card hover:bg-foreground/5"
      )}
    >
      {label}
    </Link>
  );
}
