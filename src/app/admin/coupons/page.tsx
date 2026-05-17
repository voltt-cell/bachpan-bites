"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatINR, toPaise, toRupees } from "@/lib/money";
import { toast } from "@/components/ui/toaster";

interface Coupon {
  id: number;
  code: string;
  description: string | null;
  type: "percent" | "flat" | "freeship";
  value: number;
  minCartPaise: number;
  maxDiscountPaise: number;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
}

const EMPTY: {
  code: string;
  description: string;
  type: "percent" | "flat" | "freeship";
  value: number;
  minCartPaise: number;
  maxDiscountPaise: number;
  usageLimit: number;
  isActive: boolean;
} = {
  code: "",
  description: "",
  type: "percent",
  value: 10,
  minCartPaise: 0,
  maxDiscountPaise: 0,
  usageLimit: 0,
  isActive: true,
};

export default function AdminCouponsPage() {
  const [list, setList] = useState<Coupon[]>([]);
  const [editing, setEditing] = useState<typeof EMPTY | (Coupon & {})| null>(null);

  const refresh = async () => {
    const data = await fetch("/api/admin/coupons").then((r) => r.json());
    setList(data.coupons);
  };
  useEffect(() => {
    refresh();
  }, []);

  const save = async () => {
    if (!editing) return;
    const isNew = !("id" in editing && editing.id);
    const url = isNew
      ? "/api/admin/coupons"
      : `/api/admin/coupons/${(editing as Coupon).id}`;
    const res = await fetch(url, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      toast({ title: isNew ? "Coupon created" : "Coupon updated", variant: "success" });
      setEditing(null);
      refresh();
    } else {
      const e = await res.json().catch(() => ({}));
      toast({ title: "Error", description: e.error ?? "Failed", variant: "destructive" });
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this coupon?")) return;
    await fetch(`/api/admin/coupons/${id}`, { method: "DELETE" });
    refresh();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Coupons</h1>
          <p className="text-sm text-muted-foreground">
            Discount codes that customers apply at checkout.
          </p>
        </div>
        <Button onClick={() => setEditing(EMPTY)}>
          <Plus className="h-4 w-4" /> New coupon
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="p-3 font-medium">Code</th>
              <th className="p-3 font-medium">Type</th>
              <th className="p-3 font-medium">Value</th>
              <th className="p-3 font-medium">Min cart</th>
              <th className="p-3 font-medium">Used</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id} className="border-t border-border">
                <td className="p-3 font-mono font-bold">{c.code}</td>
                <td className="p-3 capitalize">{c.type}</td>
                <td className="p-3">
                  {c.type === "percent"
                    ? `${c.value}%`
                    : c.type === "flat"
                    ? formatINR(c.value)
                    : "Free shipping"}
                </td>
                <td className="p-3">
                  {c.minCartPaise > 0 ? formatINR(c.minCartPaise) : "—"}
                </td>
                <td className="p-3">
                  {c.usedCount}
                  {c.usageLimit > 0 ? ` / ${c.usageLimit}` : ""}
                </td>
                <td className="p-3">
                  {c.isActive ? (
                    <Badge variant="success">Active</Badge>
                  ) : (
                    <Badge variant="outline">Inactive</Badge>
                  )}
                </td>
                <td className="p-3 text-right space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditing(c)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(c.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="font-display text-xl font-bold">
                {"id" in editing ? "Edit coupon" : "New coupon"}
              </h2>
              <Button variant="ghost" size="icon" onClick={() => setEditing(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <Label>Code (e.g. BACHPAN10)</Label>
                <Input
                  value={editing.code}
                  onChange={(e) =>
                    setEditing({ ...editing, code: e.target.value.toUpperCase() })
                  }
                  className="mt-1.5 font-mono uppercase"
                />
              </div>
              <div>
                <Label>Description</Label>
                <Input
                  value={editing.description ?? ""}
                  onChange={(e) =>
                    setEditing({ ...editing, description: e.target.value })
                  }
                  className="mt-1.5"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Type</Label>
                  <select
                    value={editing.type}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        type: e.target.value as Coupon["type"],
                      })
                    }
                    className="mt-1.5 flex h-10 w-full rounded-lg border border-input bg-card/60 px-3 text-sm shadow-sm"
                  >
                    <option value="percent">Percent off</option>
                    <option value="flat">Flat amount off</option>
                    <option value="freeship">Free shipping</option>
                  </select>
                </div>
                <div>
                  <Label>
                    Value{" "}
                    {editing.type === "percent"
                      ? "(%)"
                      : editing.type === "flat"
                      ? "(₹)"
                      : ""}
                  </Label>
                  <Input
                    type="number"
                    value={
                      editing.type === "flat"
                        ? toRupees(editing.value)
                        : editing.value
                    }
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        value:
                          editing.type === "flat"
                            ? toPaise(Number(e.target.value))
                            : Number(e.target.value),
                      })
                    }
                    disabled={editing.type === "freeship"}
                    className="mt-1.5"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Min cart total (₹)</Label>
                  <Input
                    type="number"
                    value={toRupees(editing.minCartPaise)}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        minCartPaise: toPaise(Number(e.target.value)),
                      })
                    }
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>Max discount (₹, percent only)</Label>
                  <Input
                    type="number"
                    value={toRupees(editing.maxDiscountPaise)}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        maxDiscountPaise: toPaise(Number(e.target.value)),
                      })
                    }
                    className="mt-1.5"
                  />
                </div>
              </div>
              <div>
                <Label>Usage limit (0 = unlimited)</Label>
                <Input
                  type="number"
                  value={editing.usageLimit}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      usageLimit: Number(e.target.value),
                    })
                  }
                  className="mt-1.5"
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={editing.isActive}
                  onChange={(e) =>
                    setEditing({ ...editing, isActive: e.target.checked })
                  }
                />
                Active
              </label>
            </div>
            <div className="border-t p-5 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditing(null)}>
                Cancel
              </Button>
              <Button onClick={save}>Save</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
