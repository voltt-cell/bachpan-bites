"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Mail, MessageCircle, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatINR } from "@/lib/money";
import { siteConfig, whatsappUrl } from "@/lib/site-config";

interface OrderResp {
  order: {
    orderNumber: string;
    customerName: string;
    customerEmail: string;
    addressLine1: string;
    city: string;
    state: string;
    pincode: string;
    subtotalPaise: number;
    discountPaise: number;
    couponPaise: number;
    shippingPaise: number;
    totalPaise: number;
    paymentStatus: string;
    fulfillmentStatus: string;
  };
  items: Array<{
    productName: string;
    qty: number;
    lineTotalPaise: number;
    emoji: string | null;
  }>;
}

export default function SuccessClient() {
  const params = useSearchParams();
  const orderNumber = params.get("order");
  const [data, setData] = useState<OrderResp | null>(null);

  useEffect(() => {
    if (!orderNumber) return;
    fetch(`/api/orders/${orderNumber}`)
      .then((r) => r.json())
      .then(setData);
  }, [orderNumber]);

  if (!orderNumber)
    return (
      <div className="container py-20 text-center">
        <p>No order specified.</p>
      </div>
    );

  return (
    <div className="container py-12 max-w-2xl">
      <div className="text-center mb-10">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500 text-white mb-4 shadow-lg">
          <CheckCircle2 className="h-10 w-10" />
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-black mb-2">
          Yay! Order placed.
        </h1>
        <p className="text-muted-foreground">
          We're packing your bachpan with care. You'll get a confirmation email
          shortly.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 mb-4">
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-xs text-muted-foreground">Order number</p>
            <p className="font-display font-bold text-xl">{orderNumber}</p>
          </div>
          {data && (
            <span className="rounded-full bg-emerald-50 text-emerald-700 px-3 py-1 text-xs font-semibold border border-emerald-200">
              {data.order.paymentStatus.toUpperCase()}
            </span>
          )}
        </div>

        {data && (
          <>
            <div className="space-y-2">
              {data.items.map((it, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <div className="h-9 w-9 rounded-lg bg-amber-100 flex items-center justify-center text-lg">
                    {it.emoji ?? "🍬"}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{it.productName}</p>
                    <p className="text-xs text-muted-foreground">
                      Qty {it.qty}
                    </p>
                  </div>
                  <span>{formatINR(it.lineTotalPaise)}</span>
                </div>
              ))}
            </div>
            <Separator className="my-4" />
            <div className="space-y-1.5 text-sm">
              <Row label="Subtotal" value={formatINR(data.order.subtotalPaise)} />
              {data.order.discountPaise > 0 && (
                <Row
                  label="Seasonal discount"
                  value={`− ${formatINR(data.order.discountPaise)}`}
                  discount
                />
              )}
              {data.order.couponPaise > 0 && (
                <Row
                  label="Coupon"
                  value={`− ${formatINR(data.order.couponPaise)}`}
                  discount
                />
              )}
              <Row
                label="Shipping"
                value={
                  data.order.shippingPaise === 0
                    ? "Free"
                    : formatINR(data.order.shippingPaise)
                }
              />
              <Separator className="my-2" />
              <div className="flex items-center justify-between pt-1">
                <span className="font-semibold">Total paid</span>
                <span className="font-display text-2xl font-bold">
                  {formatINR(data.order.totalPaise)}
                </span>
              </div>
            </div>

            <Separator className="my-4" />
            <div className="text-sm">
              <p className="font-semibold mb-1 flex items-center gap-2">
                <Package className="h-4 w-4 text-primary" />
                Shipping to
              </p>
              <p className="text-muted-foreground">
                {data.order.customerName}, {data.order.addressLine1},{" "}
                {data.order.city}, {data.order.state} {data.order.pincode}
              </p>
            </div>
          </>
        )}
      </div>

      {/* What's next — tracking + support */}
      <div className="rounded-2xl border border-dashed border-border bg-muted/30 p-5 mb-6 text-sm">
        <p className="font-semibold mb-2">What happens next?</p>
        <ul className="space-y-1.5 text-muted-foreground list-disc pl-5">
          <li>
            We'll dispatch your parcel within 24 hours.
          </li>
          <li>
            You'll get a tracking number from{" "}
            <strong>{siteConfig.tracking.carrierName}</strong> by email — use it
            on our{" "}
            <Link
              href="/track-order"
              className="text-primary hover:underline"
            >
              track order
            </Link>{" "}
            page or the email link directly.
          </li>
          <li>
            Delivery typically takes{" "}
            <strong>{siteConfig.shipping.deliveryDays}</strong> across{" "}
            {siteConfig.shipping.coverage}.
          </li>
        </ul>
      </div>

      <div className="flex flex-wrap justify-center gap-3 mb-4">
        <Button asChild variant="outline">
          <Link href="/track-order">Track order</Link>
        </Button>
        <Button asChild variant="outline">
          <a href={`mailto:${siteConfig.contact.supportEmail}?subject=Order%20${orderNumber}`}>
            <Mail className="h-4 w-4" />
            Email support
          </a>
        </Button>
        <Button asChild variant="outline">
          <a
            href={whatsappUrl(
              `Hi! I have a question about my order ${orderNumber}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp us
          </a>
        </Button>
      </div>

      <div className="flex justify-center gap-3">
        <Button asChild variant="ghost">
          <Link href="/shop">Keep shopping</Link>
        </Button>
        <Button asChild>
          <Link href="/">Back home</Link>
        </Button>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  discount,
}: {
  label: string;
  value: string;
  discount?: boolean;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={discount ? "text-emerald-600 font-medium" : ""}>
        {value}
      </span>
    </div>
  );
}
