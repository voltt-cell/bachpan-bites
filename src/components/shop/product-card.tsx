"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  const firstImage = product.images
    ?.split(",")
    .map((s) => s.trim())
    .filter(Boolean)[0];

  return (
    <div className="group relative flex flex-col overflow-visible rounded-2xl border-2 border-foreground/10 bg-card shadow-sm bb-card-sticker">
      {/* Washi-tape on featured */}
      {product.isFeatured && (
        <span className="bb-tape bb-tape-pink left-4 -top-2.5" />
      )}

      <Link href={`/product/${product.slug}`} className="block rounded-t-2xl overflow-hidden">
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
            <span aria-hidden className="text-7xl drop-shadow-sm">
              {product.emoji}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        {/* Discount stamp */}
        {discountPct > 0 && (
          <span className="absolute top-3 left-3 bb-stamp text-primary bg-white">
            {discountPct}% off
          </span>
        )}
        {/* Featured stamp */}
        {product.isFeatured && (
          <span className="absolute top-3 right-3 bb-stamp text-accent bg-white">
            ⭐ Bestseller
          </span>
        )}

        <Link href={`/product/${product.slug}`}>
          <h3 className="font-display text-lg font-black leading-tight hover:text-primary">
            {product.name}
          </h3>
        </Link>
        {product.tagline && (
          <p className="font-hand text-xl text-foreground/65 line-clamp-2 mt-0.5 leading-tight">
            {product.tagline}
          </p>
        )}

        <div className="mt-3 flex items-end justify-between">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-xl font-black">
                {formatINR(finalPrice)}
              </span>
              {showStrike && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatINR(showStrike)}
                </span>
              )}
            </div>
            {product.stock > 0 && product.stock < 10 && (
              <p className="font-hand text-base text-amber-700 leading-none mt-0.5">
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
