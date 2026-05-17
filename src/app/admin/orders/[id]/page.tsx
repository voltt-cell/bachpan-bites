"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, MapPin, Phone, Mail, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatINR } from "@/lib/money";
import { toast } from "@/components/ui/toaster";

interface OrderDetail {
  order: {
    id: number;
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    addressLine1: string;
    addressLine2: string | null;
    city: string;
    state: string;
    pincode: string;
    country: string;
    subtotalPaise: number;
    discountPaise: number;
    couponPaise: number;
    shippingPaise: number;
    totalPaise: number;
    couponCode: string | null;
    paymentStatus: string;
    fulfillmentStatus: string;
    razorpayOrderId: string | null;
    razorpayPaymentId: string | null;
    notes: string | null;
    createdAt: number;
  };
  items: Array<{
    productName: string;
    qty: number;
    unitPricePaise: number;
    lineTotalPaise: number;
    emoji: string | null;
  }>;
}

export default function AdminOrderDetail() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<OrderDetail | null>(null);

  const refresh = async () => {
    const r = await fetch(`/api/admin/orders/${id}`);
    if (r.ok) setData(await r.json());
  };

  useEffect(() => {
    refresh();
  }, [id]);

  const updateStatus = async (
    field: "paymentStatus" | "fulfillmentStatus",
    value: string
  ) => {
    const r = await fetch(`/api/admin/orders/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: value }),
    });
    if (r.ok) {
      toast({ title: "Order updated", variant: "success" });
      refresh();
    }
  };

  if (!data) return <div className="p-8 text-muted-foreground">Loading…</div>;
  const o = data.order;

  return (
    <div className="p-8 space-y-6">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> All orders
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold">{o.orderNumber}</h1>
          <p className="text-sm text-muted-foreground">
            Placed {new Date(o.createdAt * 1000).toLocaleString()}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={
              o.paymentStatus === "paid"
                ? "success"
                : o.paymentStatus === "pending"
                ? "warning"
                : "destructive"
            }
          >
            Payment: {o.paymentStatus}
          </Badge>
          <Badge variant="secondary">Fulfillment: {o.fulfillmentStatus}</Badge>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1fr_360px] gap-6">
        <div className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
              <Package className="h-4 w-4" /> Items
            </h2>
            <div className="space-y-3">
              {data.items.map((it, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-amber-100 flex items-center justify-center text-2xl">
                    {it.emoji ?? "🍬"}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{it.productName}</p>
                    <p className="text-xs text-muted-foreground">
                      Qty {it.qty} × {formatINR(it.unitPricePaise)}
                    </p>
                  </div>
                  <span className="font-semibold">
                    {formatINR(it.lineTotalPaise)}
                  </span>
                </div>
              ))}
            </div>
            <Separator className="my-5" />
            <div className="space-y-1.5 text-sm">
              <Row label="Subtotal" value={formatINR(o.subtotalPaise)} />
              {o.discountPaise > 0 && (
                <Row
                  label="Seasonal discount"
                  value={`− ${formatINR(o.discountPaise)}`}
                  emerald
                />
              )}
              {o.couponPaise > 0 && (
                <Row
                  label={`Coupon ${o.couponCode ?? ""}`}
                  value={`− ${formatINR(o.couponPaise)}`}
                  emerald
                />
              )}
              <Row
                label="Shipping"
                value={
                  o.shippingPaise === 0 ? "Free" : formatINR(o.shippingPaise)
                }
              />
              <Separator className="my-2" />
              <div className="flex items-center justify-between pt-1">
                <span className="font-semibold">Total</span>
                <span className="font-display text-2xl font-bold">
                  {formatINR(o.totalPaise)}
                </span>
              </div>
            </div>
          </div>

          {o.notes && (
            <div className="rounded-2xl border border-border bg-card p-6">
              <h2 className="font-display font-bold text-lg mb-2">
                Customer note
              </h2>
              <p className="text-sm text-muted-foreground">{o.notes}</p>
            </div>
          )}

          {(o.razorpayOrderId || o.razorpayPaymentId) && (
            <div className="rounded-2xl border border-border bg-card p-6 text-xs font-mono space-y-1">
              <h2 className="font-display font-bold text-lg mb-2 font-sans">
                Razorpay
              </h2>
              <p>
                <span className="text-muted-foreground">Order:</span>{" "}
                {o.razorpayOrderId ?? "—"}
              </p>
              <p>
                <span className="text-muted-foreground">Payment:</span>{" "}
                {o.razorpayPaymentId ?? "—"}
              </p>
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold mb-3">Update status</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-muted-foreground">
                  Fulfillment
                </label>
                <select
                  value={o.fulfillmentStatus}
                  onChange={(e) =>
                    updateStatus("fulfillmentStatus", e.target.value)
                  }
                  className="mt-1 flex h-10 w-full rounded-lg border border-input bg-card/60 px-3 text-sm"
                >
                  <option value="placed">Placed</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground">
                  Payment
                </label>
                <select
                  value={o.paymentStatus}
                  onChange={(e) =>
                    updateStatus("paymentStatus", e.target.value)
                  }
                  className="mt-1 flex h-10 w-full rounded-lg border border-input bg-card/60 px-3 text-sm"
                >
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                  <option value="failed">Failed</option>
                  <option value="refunded">Refunded</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="font-semibold mb-3 flex items-center gap-1.5">
              Customer
            </h3>
            <p className="font-medium">{o.customerName}</p>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
              <Mail className="h-3.5 w-3.5" /> {o.customerEmail}
            </p>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
              <Phone className="h-3.5 w-3.5" /> {o.customerPhone}
            </p>
            <Separator className="my-3" />
            <p className="text-sm flex items-start gap-1.5">
              <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0" />
              <span>
                {o.addressLine1}
                {o.addressLine2 ? `, ${o.addressLine2}` : ""}, {o.city},{" "}
                {o.state} {o.pincode}, {o.country}
              </span>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  emerald,
}: {
  label: string;
  value: string;
  emerald?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={emerald ? "text-emerald-600 font-medium" : ""}>
        {value}
      </span>
    </div>
  );
}
