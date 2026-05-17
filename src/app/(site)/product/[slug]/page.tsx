import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Truck, Sparkles } from "lucide-react";
import { getProductBySlug, getProductsQuery } from "@/server/queries";
import { formatINR } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProductCard } from "@/components/shop/product-card";
import { AddToCart } from "@/components/shop/add-to-cart";
import { ProductGallery } from "@/components/shop/product-gallery";
import { ProductReviews } from "@/components/shop/product-reviews";

export const dynamic = "force-dynamic";

interface Props {
  params: { slug: string };
}

export default function ProductPage({ params }: Props) {
  const product = getProductBySlug(params.slug);
  if (!product) notFound();

  const finalPrice = product.priceInPaise - (product.activeDiscountPaise ?? 0);
  const showStrike =
    (product.activeDiscountPaise ?? 0) > 0
      ? product.priceInPaise
      : product.compareAtPaise && product.compareAtPaise > product.priceInPaise
      ? product.compareAtPaise
      : null;

  const related = getProductsQuery({}).filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="container py-8">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to shop
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        <ProductGallery
          images={(product.images ?? "").split(",").map((s) => s.trim()).filter(Boolean)}
          emoji={product.emoji}
          name={product.name}
        />

        <div className="space-y-5">
          <div className="flex items-center gap-2 flex-wrap">
            {product.isFeatured && <Badge variant="secondary">Bestseller</Badge>}
            {(product.activeDiscountPaise ?? 0) > 0 && (
              <Badge variant="destructive">
                Save {formatINR(product.activeDiscountPaise!)}
              </Badge>
            )}
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-black leading-tight">
            {product.name}
          </h1>
          {product.tagline && (
            <p className="text-lg text-muted-foreground">{product.tagline}</p>
          )}

          <div className="flex items-baseline gap-3">
            <span className="font-display text-4xl font-bold">
              {formatINR(finalPrice)}
            </span>
            {showStrike && (
              <span className="text-lg text-muted-foreground line-through">
                {formatINR(showStrike)}
              </span>
            )}
          </div>

          {product.description && (
            <p className="text-foreground/80 leading-relaxed">
              {product.description}
            </p>
          )}

          <div className="flex items-center gap-3 pt-2">
            <AddToCart
              productId={product.id}
              slug={product.slug}
              name={product.name}
              emoji={product.emoji}
              unitPricePaise={finalPrice}
              originalPricePaise={product.priceInPaise}
              stock={product.stock}
            />
            <Button asChild size="lg" variant="outline">
              <Link href="/checkout">Buy now</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
            <Perk icon={<Truck className="h-4 w-4" />} label="3-4 day delivery" />
            <Perk
              icon={<ShieldCheck className="h-4 w-4" />}
              label="100% authentic"
            />
            <Perk
              icon={<Sparkles className="h-4 w-4" />}
              label="Free shipping ₹999+"
            />
          </div>
        </div>
      </div>

      <ProductReviews productSlug={product.slug} />

      {related.length > 0 && (
        <section className="mt-20">
          <h2 className="font-display text-2xl font-bold mb-6">
            You'll also love
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Perk({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-border bg-card/50 px-3 py-2 text-xs">
      <span className="text-primary">{icon}</span>
      <span className="font-medium">{label}</span>
    </div>
  );
}
