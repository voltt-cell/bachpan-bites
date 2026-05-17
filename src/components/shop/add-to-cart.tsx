"use client";

import { useState } from "react";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/store/cart";
import { toast } from "@/components/ui/toaster";
import { formatINR } from "@/lib/money";

export function AddToCart(props: {
  productId: number;
  slug: string;
  name: string;
  emoji: string;
  unitPricePaise: number;
  originalPricePaise: number;
  stock: number;
}) {
  const [qty, setQty] = useState(1);
  const add = useCart((s) => s.add);
  const oos = props.stock <= 0;

  return (
    <div className="flex items-center gap-3">
      <div className="inline-flex items-center rounded-full border border-border bg-card">
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 rounded-full"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          disabled={oos}
        >
          <Minus className="h-4 w-4" />
        </Button>
        <span className="w-8 text-center font-semibold">{qty}</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-10 w-10 rounded-full"
          onClick={() => setQty((q) => Math.min(99, q + 1))}
          disabled={oos}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
      <Button
        size="lg"
        disabled={oos}
        onClick={() => {
          add(
            {
              productId: props.productId,
              slug: props.slug,
              name: props.name,
              emoji: props.emoji,
              unitPricePaise: props.unitPricePaise,
              originalPricePaise: props.originalPricePaise,
            },
            qty
          );
          toast({
            title: "Added to cart",
            description: `${qty} × ${props.name} • ${formatINR(
              props.unitPricePaise * qty
            )}`,
            variant: "success",
          });
        }}
      >
        <ShoppingBag className="h-4 w-4" />
        {oos ? "Out of stock" : `Add to cart`}
      </Button>
    </div>
  );
}
