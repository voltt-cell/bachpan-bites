"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  IndianRupee,
  Package,
  ShoppingBag,
  Tag,
  TrendingUp,
} from "lucide-react";
import { formatINR } from "@/lib/money";

interface Stats {
  totalOrders: number;
  paidOrders: number;
  revenuePaise: number;
  pending: number;
  activeProducts: number;
  activeCoupons: number;
  recentOrders: Array<{
    id: number;
    orderNumber: string;
    customerName: string;
    totalPaise: number;
    paymentStatus: string;
    fulfillmentStatus: string;
    createdAt: number;
  }>;
  topProducts: Array<{
    slug: string;
    name: string;
    qty: number;
    revenue: number;
  }>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then(setStats);
  }, []);

  if (!stats) {
    return (
      <div className="p-8 text-muted-foreground">Loading dashboard…</div>
    );
  }

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          A quick look at how the shop is doing.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat
          label="Revenue (paid)"
          value={formatINR(stats.revenuePaise)}
          icon={<IndianRupee className="h-4 w-4" />}
          accent="bg-emerald-100 text-emerald-700"
        />
        <Stat
          label="Total orders"
          value={stats.totalOrders.toString()}
          icon={<ShoppingBag className="h-4 w-4" />}
          accent="bg-amber-100 text-amber-700"
        />
        <Stat
          label="Paid orders"
          value={stats.paidOrders.toString()}
          sub={`${stats.pending} pending`}
          icon={<TrendingUp className="h-4 w-4" />}
          accent="bg-rose-100 text-rose-700"
        />
        <Stat
          label="Active products"
          value={stats.activeProducts.toString()}
          sub={`${stats.activeCoupons} coupons live`}
          icon={<Package className="h-4 w-4" />}
          accent="bg-violet-100 text-violet-700"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg">Recent orders</h2>
            <Link
              href="/admin/orders"
              className="text-sm text-primary hover:underline"
            >
              View all
            </Link>
          </div>
          {stats.recentOrders.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">
              No orders yet.
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground border-b">
                <tr>
                  <th className="pb-2 font-medium">Order</th>
                  <th className="pb-2 font-medium">Customer</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((o) => (
                  <tr key={o.id} className="border-b last:border-0">
                    <td className="py-2.5">
                      <Link
                        href={`/admin/orders/${o.id}`}
                        className="font-medium hover:text-primary"
                      >
                        {o.orderNumber}
                      </Link>
                    </td>
                    <td className="py-2.5">{o.customerName}</td>
                    <td className="py-2.5">
                      <StatusPill status={o.paymentStatus} />
                    </td>
                    <td className="py-2.5 text-right font-semibold">
                      {formatINR(o.totalPaise)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="rounded-2xl border border-border bg-card p-6">
          <h2 className="font-display font-bold text-lg mb-4">
            Top products
          </h2>
          {stats.topProducts.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">
              No paid orders yet.
            </p>
          ) : (
            <ul className="space-y-3">
              {stats.topProducts.map((p) => (
                <li key={p.slug} className="flex items-center gap-3 text-sm">
                  <Tag className="h-4 w-4 text-primary" />
                  <div className="flex-1">
                    <p className="font-medium">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {p.qty} sold
                    </p>
                  </div>
                  <span className="font-semibold">{formatINR(p.revenue)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  sub,
  icon,
  accent,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: React.ReactNode;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase text-muted-foreground tracking-wide">
          {label}
        </span>
        <span
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${accent}`}
        >
          {icon}
        </span>
      </div>
      <p className="font-display text-3xl font-bold mt-2">{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, string> = {
    paid: "bg-emerald-100 text-emerald-700 border-emerald-200",
    pending: "bg-amber-100 text-amber-700 border-amber-200",
    failed: "bg-rose-100 text-rose-700 border-rose-200",
    refunded: "bg-slate-100 text-slate-600 border-slate-200",
    cancelled: "bg-slate-100 text-slate-600 border-slate-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase ${
        map[status] ?? map.pending
      }`}
    >
      {status}
    </span>
  );
}
