"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Download, ExternalLink, Package, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatINR } from "@/lib/money";

interface OrderData {
  order: {
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    addressLine1: string;
    addressLine2: string | null;
    city: string;
    state: string;
    pincode: string;
    subtotalPaise: number;
    discountPaise: number;
    couponPaise: number;
    shippingPaise: number;
    totalPaise: number;
    couponCode: string | null;
    paymentStatus: string;
    fulfillmentStatus: string;
    trackingId: string | null;
    trackingCarrier: string | null;
    trackingLink: string | null;
    createdAt: number;
  };
  items: Array<{
    productName: string;
    productSlug: string;
    qty: number;
    unitPricePaise: number;
    unitDiscountPaise: number;
    lineTotalPaise: number;
    emoji: string | null;
  }>;
}

export default function OrderDetailPage() {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const [data, setData] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber) return;
    fetch(`/api/orders/${orderNumber}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [orderNumber]);

  if (loading) return <div className="container py-16 text-center text-muted-foreground">Loading…</div>;
  if (!data) return (
    <div className="container py-16 text-center">
      <h1 className="text-2xl font-bold mb-2">Order Not Found</h1>
      <p className="text-muted-foreground mb-4">We couldn&apos;t find order {orderNumber}.</p>
      <Button asChild><Link href="/shop">Continue Shopping</Link></Button>
    </div>
  );

  const { order, items } = data;
  const orderDate = new Date(order.createdAt * 1000);

  return (
    <div className="container py-8 md:py-12 max-w-3xl">
      <Link href="/account" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to account
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-black">Order {order.orderNumber}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Placed on {orderDate.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant={order.paymentStatus === "paid" ? "success" : order.paymentStatus === "pending" ? "warning" : "destructive"}>
            {order.paymentStatus}
          </Badge>
          <Badge variant="outline">{order.fulfillmentStatus}</Badge>
        </div>
      </div>

      {/* Tracking */}
      {(order.trackingId || order.trackingLink) && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 mb-6">
          <div className="flex items-center gap-2 font-semibold text-sm mb-2">
            <Truck className="h-4 w-4 text-primary" /> Tracking Information
          </div>
          {order.trackingId && (
            <p className="text-sm">
              <span className="text-muted-foreground">Tracking ID:</span>{" "}
              <span className="font-mono font-bold">{order.trackingId}</span>
              {order.trackingCarrier && <span className="text-muted-foreground"> ({order.trackingCarrier})</span>}
            </p>
          )}
          {order.trackingLink && (
            <Button asChild size="sm" className="mt-2">
              <a href={order.trackingLink} target="_blank" rel="noopener noreferrer">
                Track Package <ExternalLink className="h-3.5 w-3.5 ml-1" />
              </a>
            </Button>
          )}
        </div>
      )}

      {/* Items */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden mb-6">
        <div className="p-4 border-b border-border bg-muted/30">
          <h2 className="font-semibold flex items-center gap-2"><Package className="h-4 w-4" /> Items</h2>
        </div>
        <div className="divide-y divide-border">
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-3 p-4">
              <span className="text-2xl">{item.emoji || "🍬"}</span>
              <div className="flex-1 min-w-0">
                <Link href={`/product/${item.productSlug}`} className="font-medium text-sm hover:text-primary truncate block">
                  {item.productName}
                </Link>
                <p className="text-xs text-muted-foreground">Qty: {item.qty}</p>
              </div>
              <span className="font-semibold text-sm whitespace-nowrap">{formatINR(item.lineTotalPaise)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Summary */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold text-sm mb-3">Order Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>{formatINR(order.subtotalPaise)}</span></div>
            {order.discountPaise > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Discount</span><span className="text-green-600">-{formatINR(order.discountPaise)}</span></div>}
            {order.couponPaise > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Coupon ({order.couponCode})</span><span className="text-green-600">-{formatINR(order.couponPaise)}</span></div>}
            <div className="flex justify-between"><span className="text-muted-foreground">Shipping</span><span>{order.shippingPaise === 0 ? "FREE" : formatINR(order.shippingPaise)}</span></div>
            <Separator />
            <div className="flex justify-between font-bold text-base"><span>Total</span><span>{formatINR(order.totalPaise)}</span></div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-semibold text-sm mb-3">Shipping Address</h3>
          <div className="text-sm text-muted-foreground space-y-1">
            <p className="font-medium text-foreground">{order.customerName}</p>
            <p>{order.addressLine1}</p>
            {order.addressLine2 && <p>{order.addressLine2}</p>}
            <p>{order.city}, {order.state} — {order.pincode}</p>
            <p>{order.customerPhone}</p>
          </div>
        </div>
      </div>

      <div className="mt-8 text-center">
        <Button asChild variant="outline">
          <Link href="/shop">Continue Shopping →</Link>
        </Button>
      </div>
    </div>
  );
}
