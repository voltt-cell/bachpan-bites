"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/store/cart";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { formatINR } from "@/lib/money";

export function CartDrawer() {
  const { items, isOpen, close, update, remove } = useCart();
  const [coupon, setCoupon] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [pricing, setPricing] = useState<{
    subtotalPaise: number;
    discountPaise: number;
    couponPaise: number;
    shippingPaise: number;
    totalPaise: number;
    couponError?: string;
    appliedCoupon?: { code: string; description?: string | null };
  } | null>(null);
  const [loading, setLoading] = useState(false);

  // Re-price whenever items or applied coupon changes (debounced)
  useEffect(() => {
    if (items.length === 0) {
      setPricing(null);
      return;
    }
    const ctl = new AbortController();
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch("/api/cart/price", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
            couponCode: appliedCoupon || null,
          }),
          signal: ctl.signal,
        });
        if (res.ok) {
          const data = await res.json();
          setPricing(data);
        }
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => {
      ctl.abort();
      clearTimeout(t);
    };
  }, [items, appliedCoupon]);

  return (
    <Dialog open={isOpen} onOpenChange={(v) => !v && close()}>
      <DialogContent side="right" className="p-0">
        <div className="flex items-center justify-between p-5 border-b">
          <DialogTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Your Cart
          </DialogTitle>
        </div>
        <DialogDescription className="sr-only">
          Items currently in your cart.
        </DialogDescription>

        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 && (
            <div className="text-center py-12 space-y-3">
              <div className="text-6xl">🛍️</div>
              <p className="text-muted-foreground">Your cart is empty.</p>
              <Button asChild onClick={close}>
                <Link href="/shop">Start shopping</Link>
              </Button>
            </div>
          )}

          {items.map((item) => (
            <div
              key={item.productId}
              className="flex gap-3 rounded-xl border border-border p-3"
            >
              <div className="h-16 w-16 shrink-0 rounded-lg bg-gradient-to-br from-amber-100 to-rose-100 flex items-center justify-center text-3xl">
                {item.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  {formatINR(item.unitPricePaise)}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => update(item.productId, item.qty - 1)}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-6 text-center text-sm font-medium">
                    {item.qty}
                  </span>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => update(item.productId, item.qty + 1)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 ml-auto text-muted-foreground hover:text-destructive"
                    onClick={() => remove(item.productId)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <div className="font-semibold text-sm">
                {formatINR(item.unitPricePaise * item.qty)}
              </div>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="border-t bg-muted/40 p-5 space-y-3">
            <div className="flex gap-2">
              <Input
                placeholder="Coupon code (e.g. BACHPAN10)"
                value={coupon}
                onChange={(e) => setCoupon(e.target.value.toUpperCase())}
              />
              {appliedCoupon ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setAppliedCoupon("");
                    setCoupon("");
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  onClick={() => setAppliedCoupon(coupon.trim().toUpperCase())}
                  disabled={!coupon.trim()}
                >
                  Apply
                </Button>
              )}
            </div>
            {pricing?.couponError && (
              <p className="text-xs text-destructive">{pricing.couponError}</p>
            )}
            {pricing?.appliedCoupon && (
              <p className="text-xs text-emerald-700">
                ✓ {pricing.appliedCoupon.code} applied —{" "}
                {pricing.appliedCoupon.description}
              </p>
            )}

            <Separator />

            {pricing && (
              <div className="space-y-1.5 text-sm">
                <Row label="Subtotal" value={formatINR(pricing.subtotalPaise)} />
                {pricing.discountPaise > 0 && (
                  <Row
                    label="Seasonal discount"
                    value={`− ${formatINR(pricing.discountPaise)}`}
                    variant="discount"
                  />
                )}
                {pricing.couponPaise > 0 && (
                  <Row
                    label={`Coupon ${pricing.appliedCoupon?.code ?? ""}`}
                    value={`− ${formatINR(pricing.couponPaise)}`}
                    variant="discount"
                  />
                )}
                <Row
                  label="Shipping"
                  value={
                    pricing.shippingPaise === 0
                      ? "Free"
                      : formatINR(pricing.shippingPaise)
                  }
                />
                <Separator />
                <div className="flex items-center justify-between pt-1">
                  <span className="font-semibold">Total</span>
                  <span className="font-display text-xl font-bold">
                    {formatINR(pricing.totalPaise)}
                  </span>
                </div>
              </div>
            )}

            <Button asChild className="w-full" size="lg">
              <Link
                href={
                  appliedCoupon
                    ? `/checkout?coupon=${encodeURIComponent(appliedCoupon)}`
                    : "/checkout"
                }
                onClick={close}
              >
                Checkout {pricing ? `• ${formatINR(pricing.totalPaise)}` : ""}
              </Link>
            </Button>
            <p className="text-[11px] text-center text-muted-foreground">
              {loading ? "Updating prices…" : "Free shipping on orders over ₹999."}
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Row({
  label,
  value,
  variant,
}: {
  label: string;
  value: string;
  variant?: "discount";
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={
          variant === "discount" ? "text-emerald-600 font-medium" : ""
        }
      >
        {value}
      </span>
    </div>
  );
}
