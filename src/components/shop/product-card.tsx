"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/store/cart";
import { formatINR } from "@/lib/money";
import { toast } from "@/components/ui/toaster";

export interface ProductCardProduct {
  id: number;
  slug: string;
  name: string;
  tagline: string | null;
  emoji: string;
  images?: string;
  priceInPaise: number;
  compareAtPaise: number | null;
  activeDiscountPaise?: number;
  isFeatured?: boolean;
  stock: number;
}

export function ProductCard({ product }: { product: ProductCardProduct }) {
  const add = useCart((s) => s.add);
  const finalPrice =
    product.priceInPaise - (product.activeDiscountPaise ?? 0);
  const showStrike =
    product.activeDiscountPaise && product.activeDiscountPaise > 0
      ? product.priceInPaise
      : product.compareAtPaise && product.compareAtPaise > product.priceInPaise
      ? product.compareAtPaise
      : null;
  const discountPct = showStrike
    ? Math.round(((showStrike - finalPrice) / showStrike) * 100)
    : 0;
  const firstImage = product.images?.split(",").map((s) => s.trim()).filter(Boolean)[0];

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all hover:shadow-lg hover:-translate-y-0.5">
      <Link href={`/product/${product.slug}`} className="block">
        <div className="aspect-[4/3] flex items-center justify-center bg-gradient-to-br from-amber-100 via-rose-100 to-orange-100 select-none transition-transform group-hover:scale-105 overflow-hidden">
          {firstImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={firstImage}
              alt={product.name}
              className="h-full w-full object-cover"
              loading="lazy"
            />
          ) : (
            <span aria-hidden className="text-7xl">
              {product.emoji}
            </span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        {discountPct > 0 && (
          <Badge variant="destructive" className="absolute top-3 left-3">
            {discountPct}% off
          </Badge>
        )}
        {product.isFeatured && (
          <Badge variant="secondary" className="absolute top-3 right-3">
            Bestseller
          </Badge>
        )}
        <Link href={`/product/${product.slug}`}>
          <h3 className="font-display text-lg font-bold leading-tight hover:text-primary">
            {product.name}
          </h3>
        </Link>
        {product.tagline && (
          <p className="text-xs text-muted-foreground line-clamp-2 mt-1">
            {product.tagline}
          </p>
        )}
        <div className="mt-3 flex items-end justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold">
                {formatINR(finalPrice)}
              </span>
              {showStrike && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatINR(showStrike)}
                </span>
              )}
            </div>
            {product.stock > 0 && product.stock < 10 && (
              <p className="text-[10px] text-amber-700 mt-0.5">
                Only {product.stock} left!
              </p>
            )}
          </div>
          <Button
            size="sm"
            disabled={product.stock <= 0}
            onClick={() => {
              add({
                productId: product.id,
                slug: product.slug,
                name: product.name,
                emoji: product.emoji,
                unitPricePaise: finalPrice,
                originalPricePaise: product.priceInPaise,
              });
              toast({
                title: "Added to cart",
                description: `${product.name} • ${formatINR(finalPrice)}`,
                variant: "success",
              });
            }}
          >
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
