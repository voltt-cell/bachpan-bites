"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CreditCard, Lock, MapPin, User } from "lucide-react";
import { useCart } from "@/store/cart";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { formatINR } from "@/lib/money";
import { toast } from "@/components/ui/toaster";

interface Pricing {
  lines: Array<{
    productId: number;
    name: string;
    emoji: string;
    qty: number;
    unitPricePaise: number;
    lineTotalPaise: number;
  }>;
  subtotalPaise: number;
  discountPaise: number;
  couponPaise: number;
  shippingPaise: number;
  totalPaise: number;
  appliedCoupon?: { code: string; description?: string | null };
  couponError?: string;
}

interface Address {
  name: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
}

const EMPTY: Address = {
  name: "",
  email: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
  notes: "",
};

declare global {
  interface Window {
    Razorpay: new (options: object) => { open: () => void };
  }
}

export default function CheckoutClient() {
  const params = useSearchParams();
  const router = useRouter();
  const { items, clear } = useCart();
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [address, setAddress] = useState<Address>(EMPTY);
  const [coupon, setCoupon] = useState((params.get("coupon") ?? "").toUpperCase());
  const [appliedCoupon, setAppliedCoupon] = useState(coupon);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (items.length === 0) return;
    const run = async () => {
      const res = await fetch("/api/cart/price", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
          couponCode: appliedCoupon || null,
        }),
      });
      if (res.ok) setPricing(await res.json());
    };
    run();
  }, [items, appliedCoupon]);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!address.name.trim()) e.name = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email))
      e.email = "Enter a valid email";
    if (!/^\+?\d{7,15}$/.test(address.phone.replace(/\s/g, "")))
      e.phone = "Enter a valid phone";
    if (!address.addressLine1.trim()) e.addressLine1 = "Required";
    if (!address.city.trim()) e.city = "Required";
    if (!address.state.trim()) e.state = "Required";
    if (!/^\d{6}$/.test(address.pincode)) e.pincode = "6-digit pincode";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePay = async () => {
    if (!validate()) {
      toast({
        title: "Please fix the errors",
        description: "Some required fields are missing.",
        variant: "destructive",
      });
      return;
    }
    if (!pricing) return;

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
          couponCode: appliedCoupon || null,
          customer: {
            name: address.name,
            email: address.email,
            phone: address.phone,
            addressLine1: address.addressLine1,
            addressLine2: address.addressLine2 || null,
            city: address.city,
            state: address.state,
            pincode: address.pincode,
            notes: address.notes || null,
          },
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error ?? "Failed to create order");
      }
      const { order } = await res.json();

      // Dev fallback if Razorpay isn't configured
      if (
        !order.razorpayOrderId ||
        !order.keyId ||
        order.keyId.includes("xxxxxx")
      ) {
        const verify = await fetch("/api/orders/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderNumber: order.orderNumber,
            razorpay_order_id: "dev_" + order.orderNumber,
            razorpay_payment_id: "dev_pay_" + order.orderNumber,
            razorpay_signature: "dev_signature",
          }),
        });
        if (verify.ok) {
          clear();
          router.push(`/checkout/success?order=${order.orderNumber}`);
        } else {
          toast({ title: "Payment failed (dev)", variant: "destructive" });
        }
        return;
      }

      // Real Razorpay flow
      const options = {
        key: order.keyId,
        amount: order.totalPaise,
        currency: "INR",
        name: "Bachpan Bites",
        description: `Order ${order.orderNumber}`,
        order_id: order.razorpayOrderId,
        prefill: {
          name: address.name,
          email: address.email,
          contact: address.phone,
        },
        theme: { color: "#e84a16" },
        handler: async (rsp: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          const verify = await fetch("/api/orders/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderNumber: order.orderNumber,
              ...rsp,
            }),
          });
          if (verify.ok) {
            clear();
            router.push(`/checkout/success?order=${order.orderNumber}`);
          } else {
            toast({
              title: "Payment verification failed",
              variant: "destructive",
            });
          }
        },
        modal: {
          ondismiss: () =>
            toast({
              title: "Payment cancelled",
              description: "You can try again — your cart is safe.",
            }),
        },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast({
        title: "Something went wrong",
        description: (err as Error).message,
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container py-20 text-center max-w-md">
        <div className="text-6xl mb-4">🛒</div>
        <h1 className="font-display text-3xl font-bold mb-2">
          Your cart is empty
        </h1>
        <p className="text-muted-foreground mb-6">
          Add a few snacks before heading to checkout.
        </p>
        <Button asChild>
          <Link href="/shop">Browse the shop</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
      />
      <div className="container py-10">
        <Link
          href="/shop"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-4 w-4" /> Continue shopping
        </Link>

        <h1 className="font-display text-3xl md:text-4xl font-black mb-8">
          Secure checkout
        </h1>

        <div className="grid lg:grid-cols-[1fr_420px] gap-8">
          <div className="space-y-6">
            <Section icon={<User className="h-5 w-5" />} title="Contact details">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field
                  label="Full name"
                  value={address.name}
                  onChange={(v) => setAddress({ ...address, name: v })}
                  error={errors.name}
                />
                <Field
                  label="Phone"
                  value={address.phone}
                  onChange={(v) => setAddress({ ...address, phone: v })}
                  error={errors.phone}
                />
                <Field
                  label="Email"
                  type="email"
                  value={address.email}
                  onChange={(v) => setAddress({ ...address, email: v })}
                  error={errors.email}
                  className="sm:col-span-2"
                />
              </div>
              <p className="text-xs text-muted-foreground mt-3">
                We'll email your order confirmation. No account needed —
                checkout as guest.
              </p>
            </Section>

            <Section
              icon={<MapPin className="h-5 w-5" />}
              title="Shipping address"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <Field
                  label="Address line 1"
                  value={address.addressLine1}
                  onChange={(v) => setAddress({ ...address, addressLine1: v })}
                  error={errors.addressLine1}
                  className="sm:col-span-2"
                />
                <Field
                  label="Apartment / Landmark (optional)"
                  value={address.addressLine2}
                  onChange={(v) => setAddress({ ...address, addressLine2: v })}
                  className="sm:col-span-2"
                />
                <Field
                  label="City"
                  value={address.city}
                  onChange={(v) => setAddress({ ...address, city: v })}
                  error={errors.city}
                />
                <Field
                  label="State"
                  value={address.state}
                  onChange={(v) => setAddress({ ...address, state: v })}
                  error={errors.state}
                />
                <Field
                  label="Pincode"
                  value={address.pincode}
                  onChange={(v) => setAddress({ ...address, pincode: v })}
                  error={errors.pincode}
                />
              </div>
              <div className="mt-4">
                <Label>Order notes (optional)</Label>
                <Textarea
                  rows={3}
                  className="mt-1.5"
                  placeholder="Anything special we should know?"
                  value={address.notes}
                  onChange={(e) =>
                    setAddress({ ...address, notes: e.target.value })
                  }
                />
              </div>
            </Section>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-border bg-card p-5 sticky top-20">
              <h3 className="font-display font-bold text-lg mb-4">
                Order summary
              </h3>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {items.map((it) => (
                  <div key={it.productId} className="flex gap-3 text-sm">
                    <div className="h-10 w-10 shrink-0 rounded-lg bg-gradient-to-br from-amber-100 to-rose-100 flex items-center justify-center text-xl">
                      {it.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{it.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Qty {it.qty} • {formatINR(it.unitPricePaise)}
                      </p>
                    </div>
                    <span className="font-semibold">
                      {formatINR(it.unitPricePaise * it.qty)}
                    </span>
                  </div>
                ))}
              </div>

              <Separator className="my-4" />

              <div className="flex gap-2 mb-3">
                <Input
                  placeholder="Coupon code"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value.toUpperCase())}
                />
                {appliedCoupon ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCoupon("");
                      setAppliedCoupon("");
                    }}
                  >
                    Remove
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    onClick={() => setAppliedCoupon(coupon.trim())}
                    disabled={!coupon.trim()}
                  >
                    Apply
                  </Button>
                )}
              </div>
              {pricing?.couponError && (
                <p className="text-xs text-destructive mb-2">
                  {pricing.couponError}
                </p>
              )}
              {pricing?.appliedCoupon && (
                <p className="text-xs text-emerald-700 mb-2">
                  ✓ {pricing.appliedCoupon.code} applied
                </p>
              )}

              {pricing && (
                <div className="space-y-1.5 text-sm">
                  <Row label="Subtotal" value={formatINR(pricing.subtotalPaise)} />
                  {pricing.discountPaise > 0 && (
                    <Row
                      label="Seasonal discount"
                      value={`− ${formatINR(pricing.discountPaise)}`}
                      discount
                    />
                  )}
                  {pricing.couponPaise > 0 && (
                    <Row
                      label={`Coupon ${pricing.appliedCoupon?.code ?? ""}`}
                      value={`− ${formatINR(pricing.couponPaise)}`}
                      discount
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
                  <Separator className="my-2" />
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-semibold">Total</span>
                    <span className="font-display text-2xl font-bold">
                      {formatINR(pricing.totalPaise)}
                    </span>
                  </div>
                </div>
              )}

              <Button
                size="lg"
                className="w-full mt-5"
                disabled={submitting || !pricing}
                onClick={handlePay}
              >
                <CreditCard className="h-4 w-4" />
                {submitting
                  ? "Processing…"
                  : `Pay ${pricing ? formatINR(pricing.totalPaise) : ""}`}
              </Button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                <Lock className="h-3 w-3" />
                Secure payments by Razorpay • UPI, Cards, Netbanking, Wallets
              </p>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-border bg-card p-6">
      <h2 className="flex items-center gap-2 font-display font-bold text-xl mb-4">
        <span className="text-primary">{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  type = "text",
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label>{label}</Label>
      <Input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5"
      />
      {error && <p className="text-xs text-destructive mt-1">{error}</p>}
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
