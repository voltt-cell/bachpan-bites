"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatINR, toPaise, toRupees } from "@/lib/money";
import { toast } from "@/components/ui/toaster";

interface Discount {
  id: number;
  name: string;
  type: "percent" | "flat";
  value: number;
  productIds: string | null;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
}
interface Product {
  id: number;
  name: string;
  slug: string;
}

const inOneWeek = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d.toISOString().slice(0, 16);
};

const EMPTY = (): {
  name: string;
  type: "percent" | "flat";
  value: number;
  productIds: string;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
} => ({
  name: "",
  type: "percent",
  value: 10,
  productIds: "",
  startsAt: new Date().toISOString().slice(0, 16),
  endsAt: inOneWeek(),
  isActive: true,
});

export default function AdminDiscountsPage() {
  const [list, setList] = useState<Discount[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [editing, setEditing] = useState<ReturnType<typeof EMPTY> | (Discount & {}) | null>(null);

  const refresh = async () => {
    const [d, p] = await Promise.all([
      fetch("/api/admin/discounts").then((r) => r.json()),
      fetch("/api/admin/products").then((r) => r.json()),
    ]);
    setList(d.discounts);
    setProducts(p.products);
  };
  useEffect(() => {
    refresh();
  }, []);

  const save = async () => {
    if (!editing) return;
    const isNew = !("id" in editing && editing.id);
    const url = isNew
      ? "/api/admin/discounts"
      : `/api/admin/discounts/${(editing as Discount).id}`;
    const body = {
      ...editing,
      productIds: editing.productIds || null,
      startsAt: new Date(editing.startsAt).toISOString(),
      endsAt: new Date(editing.endsAt).toISOString(),
    };
    const res = await fetch(url, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      toast({ title: isNew ? "Campaign created" : "Campaign updated", variant: "success" });
      setEditing(null);
      refresh();
    } else {
      const e = await res.json().catch(() => ({}));
      toast({ title: "Error", description: e.error ?? "Failed", variant: "destructive" });
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this discount campaign?")) return;
    await fetch(`/api/admin/discounts/${id}`, { method: "DELETE" });
    refresh();
  };

  const isActive = (d: Discount) => {
    const now = Date.now();
    return (
      d.isActive &&
      new Date(d.startsAt).getTime() <= now &&
      new Date(d.endsAt).getTime() >= now
    );
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">
            Seasonal discounts
          </h1>
          <p className="text-sm text-muted-foreground">
            Run sales across all products or specific snacks.
          </p>
        </div>
        <Button onClick={() => setEditing(EMPTY())}>
          <Plus className="h-4 w-4" /> New campaign
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="p-3 font-medium">Name</th>
              <th className="p-3 font-medium">Discount</th>
              <th className="p-3 font-medium">Targets</th>
              <th className="p-3 font-medium">Window</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((d) => (
              <tr key={d.id} className="border-t border-border">
                <td className="p-3 font-medium">{d.name}</td>
                <td className="p-3">
                  {d.type === "percent" ? `${d.value}% off` : `${formatINR(d.value)} off`}
                </td>
                <td className="p-3">
                  {d.productIds
                    ? `${d.productIds.split(",").length} products`
                    : "All products"}
                </td>
                <td className="p-3 text-xs text-muted-foreground">
                  {new Date(d.startsAt).toLocaleDateString()} →{" "}
                  {new Date(d.endsAt).toLocaleDateString()}
                </td>
                <td className="p-3">
                  {isActive(d) ? (
                    <Badge variant="success">Live</Badge>
                  ) : d.isActive ? (
                    <Badge variant="outline">Scheduled / Ended</Badge>
                  ) : (
                    <Badge variant="outline">Off</Badge>
                  )}
                </td>
                <td className="p-3 text-right space-x-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      const startsAtStr = new Date(d.startsAt as unknown as string)
                        .toISOString()
                        .slice(0, 16);
                      const endsAtStr = new Date(d.endsAt as unknown as string)
                        .toISOString()
                        .slice(0, 16);
                      setEditing({
                        ...d,
                        startsAt: startsAtStr,
                        endsAt: endsAtStr,
                        productIds: d.productIds ?? "",
                      } as ReturnType<typeof EMPTY> & { id: number });
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(d.id)}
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
                {"id" in editing ? "Edit campaign" : "New campaign"}
              </h2>
              <Button variant="ghost" size="icon" onClick={() => setEditing(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <Label>Name</Label>
                <Input
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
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
                        type: e.target.value as "percent" | "flat",
                      })
                    }
                    className="mt-1.5 flex h-10 w-full rounded-lg border border-input bg-card/60 px-3 text-sm shadow-sm"
                  >
                    <option value="percent">Percent off</option>
                    <option value="flat">Flat amount off</option>
                  </select>
                </div>
                <div>
                  <Label>
                    Value {editing.type === "percent" ? "(%)" : "(₹)"}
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
                    className="mt-1.5"
                  />
                </div>
              </div>
              <div>
                <Label>
                  Products (leave empty to apply to all)
                </Label>
                <select
                  multiple
                  value={(editing.productIds ?? "").split(",").filter(Boolean)}
                  onChange={(e) => {
                    const selected = Array.from(
                      e.target.selectedOptions
                    ).map((o) => o.value);
                    setEditing({
                      ...editing,
                      productIds: selected.join(","),
                    });
                  }}
                  className="mt-1.5 w-full min-h-[120px] rounded-lg border border-input bg-card/60 px-3 py-2 text-sm shadow-sm"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground mt-1">
                  Hold Cmd/Ctrl to select multiple. Leave empty for site-wide.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Starts at</Label>
                  <Input
                    type="datetime-local"
                    value={editing.startsAt}
                    onChange={(e) =>
                      setEditing({ ...editing, startsAt: e.target.value })
                    }
                    className="mt-1.5"
                  />
                </div>
                <div>
                  <Label>Ends at</Label>
                  <Input
                    type="datetime-local"
                    value={editing.endsAt}
                    onChange={(e) =>
                      setEditing({ ...editing, endsAt: e.target.value })
                    }
                    className="mt-1.5"
                  />
                </div>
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
