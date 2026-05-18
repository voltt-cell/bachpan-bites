"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Package, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { formatINR } from "@/lib/money";

interface Customer {
  email: string;
  name: string;
  phone: string | null;
}

interface Order {
  id: number;
  orderNumber: string;
  totalPaise: number;
  paymentStatus: string;
  fulfillmentStatus: string;
  createdAt: number;
}

export default function AccountPage() {
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null | undefined>(
    undefined
  );
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        setCustomer(d.customer);
        if (!d.customer) router.replace("/account/login");
      });
  }, [router]);

  useEffect(() => {
    if (!customer) return;
    fetch("/api/auth/orders")
      .then((r) => (r.ok ? r.json() : { orders: [] }))
      .then((d) => setOrders(d.orders ?? []));
  }, [customer]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/");
    router.refresh();
  };

  if (customer === undefined)
    return (
      <div className="container py-16 text-center text-muted-foreground">
        Loading…
      </div>
    );
  if (!customer) return null;

  return (
    <div className="container py-12 max-w-3xl">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-black">
            Hi, {customer.name.split(" ")[0]} 👋
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your account and track your nostalgia.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={logout}>
          <LogOut className="h-3.5 w-3.5" /> Sign out
        </Button>
      </div>

      <div className="grid md:grid-cols-2 gap-5 mb-10">
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-2 font-semibold mb-3">
            <User className="h-4 w-4 text-primary" /> Profile
          </div>
          <div className="space-y-1 text-sm">
            <p>
              <span className="text-muted-foreground">Name:</span>{" "}
              <span className="font-medium">{customer.name}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Email:</span>{" "}
              <span className="font-medium">{customer.email}</span>
            </p>
            <p>
              <span className="text-muted-foreground">Phone:</span>{" "}
              <span className="font-medium">
                {customer.phone ?? "—"}
              </span>
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-2 font-semibold mb-3">
            <Package className="h-4 w-4 text-primary" /> Orders
          </div>
          <p className="text-sm text-muted-foreground">
            {orders.length === 0
              ? "You haven't placed any orders yet."
              : `${orders.length} order${orders.length === 1 ? "" : "s"} on file.`}
          </p>
          <Button asChild variant="ghost" size="sm" className="mt-2">
            <Link href="/shop">Continue shopping →</Link>
          </Button>
        </div>
      </div>

      <h2 className="font-display text-2xl font-bold mb-4">Order history</h2>
      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">
          Your past orders will appear here.
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card overflow-hidden overflow-x-auto">
          <table className="w-full text-sm min-w-[500px]">
            <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="p-3 font-medium">Order</th>
                <th className="p-3 font-medium">Date</th>
                <th className="p-3 font-medium">Status</th>
                <th className="p-3 font-medium text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-border hover:bg-muted/30 cursor-pointer" onClick={() => router.push(`/orders/${o.orderNumber}`)}>
                  <td className="p-3 font-mono font-bold text-primary">{o.orderNumber}</td>
                  <td className="p-3 text-muted-foreground">
                    {new Date(o.createdAt * 1000).toLocaleDateString()}
                  </td>
                  <td className="p-3 space-x-1">
                    <Badge
                      variant={
                        o.paymentStatus === "paid"
                          ? "success"
                          : o.paymentStatus === "pending"
                          ? "warning"
                          : "destructive"
                      }
                    >
                      {o.paymentStatus}
                    </Badge>
                    <Badge variant="outline">{o.fulfillmentStatus}</Badge>
                  </td>
                  <td className="p-3 text-right font-semibold">
                    {formatINR(o.totalPaise)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Separator className="my-10" />
      <p className="text-xs text-center text-muted-foreground">
        Need a hand?{" "}
        <Link href="/contact" className="text-primary hover:underline">
          Contact support
        </Link>
        .
      </p>
    </div>
  );
}
