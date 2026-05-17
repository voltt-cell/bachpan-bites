"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatINR } from "@/lib/money";
import { Badge } from "@/components/ui/badge";

interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  city: string;
  totalPaise: number;
  paymentStatus: string;
  fulfillmentStatus: string;
  createdAt: number;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    fetch("/api/admin/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders));
  }, []);

  const filtered =
    filter === "all"
      ? orders
      : orders.filter((o) => o.paymentStatus === filter);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Orders</h1>
          <p className="text-sm text-muted-foreground">
            All customer orders. Click to view details.
          </p>
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="h-10 rounded-lg border border-input bg-card/60 px-3 text-sm"
        >
          <option value="all">All ({orders.length})</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="p-3 font-medium">Order</th>
              <th className="p-3 font-medium">Customer</th>
              <th className="p-3 font-medium">City</th>
              <th className="p-3 font-medium">Payment</th>
              <th className="p-3 font-medium">Fulfillment</th>
              <th className="p-3 font-medium">Date</th>
              <th className="p-3 font-medium text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr
                key={o.id}
                className="border-t border-border hover:bg-muted/30 cursor-pointer"
              >
                <td className="p-3">
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="font-medium hover:text-primary"
                  >
                    {o.orderNumber}
                  </Link>
                </td>
                <td className="p-3">
                  <p>{o.customerName}</p>
                  <p className="text-xs text-muted-foreground">
                    {o.customerEmail}
                  </p>
                </td>
                <td className="p-3">{o.city}</td>
                <td className="p-3">
                  <StatusPill status={o.paymentStatus} />
                </td>
                <td className="p-3">
                  <StatusPill status={o.fulfillmentStatus} variant="fulfillment" />
                </td>
                <td className="p-3 text-xs text-muted-foreground">
                  {new Date(o.createdAt * 1000).toLocaleDateString()}
                </td>
                <td className="p-3 text-right font-semibold">
                  {formatINR(o.totalPaise)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatusPill({
  status,
  variant,
}: {
  status: string;
  variant?: "fulfillment";
}) {
  const map: Record<string, "success" | "warning" | "destructive" | "outline" | "default" | "secondary"> =
    variant === "fulfillment"
      ? {
          placed: "warning",
          confirmed: "default",
          shipped: "secondary",
          delivered: "success",
          cancelled: "outline",
        }
      : {
          paid: "success",
          pending: "warning",
          failed: "destructive",
          refunded: "outline",
          cancelled: "outline",
        };
  return <Badge variant={map[status] ?? "outline"}>{status}</Badge>;
}
