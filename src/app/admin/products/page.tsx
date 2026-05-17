"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { formatINR, toPaise, toRupees } from "@/lib/money";
import { toast } from "@/components/ui/toaster";
import { ImageUploader } from "@/components/admin/image-uploader";

interface Product {
  id: number;
  slug: string;
  name: string;
  tagline: string | null;
  description: string | null;
  priceInPaise: number;
  compareAtPaise: number | null;
  emoji: string;
  images: string;
  stock: number;
  categoryId: number | null;
  isFeatured: boolean;
  isActive: boolean;
}
interface Category {
  id: number;
  name: string;
  slug: string;
}

const EMPTY: Partial<Product> = {
  name: "",
  tagline: "",
  description: "",
  priceInPaise: 0,
  compareAtPaise: null,
  emoji: "🍬",
  images: "",
  stock: 100,
  categoryId: null,
  isFeatured: false,
  isActive: true,
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [editing, setEditing] = useState<Partial<Product> | null>(null);

  const refresh = async () => {
    const [p, c] = await Promise.all([
      fetch("/api/admin/products").then((r) => r.json()),
      fetch("/api/admin/categories").then((r) => r.json()),
    ]);
    setProducts(p.products);
    setCats(c.categories);
  };

  useEffect(() => {
    refresh();
  }, []);

  const save = async () => {
    if (!editing) return;
    const isNew = !editing.id;
    const url = isNew
      ? "/api/admin/products"
      : `/api/admin/products/${editing.id}`;
    const res = await fetch(url, {
      method: isNew ? "POST" : "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editing),
    });
    if (res.ok) {
      toast({
        title: isNew ? "Product created" : "Product updated",
        variant: "success",
      });
      setEditing(null);
      refresh();
    } else {
      const e = await res.json().catch(() => ({}));
      toast({ title: "Error", description: e.error ?? "Failed", variant: "destructive" });
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    toast({ title: "Product deleted", variant: "success" });
    refresh();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Products</h1>
          <p className="text-sm text-muted-foreground">
            {products.length} products • Add, edit and manage your snack catalog
          </p>
        </div>
        <Button onClick={() => setEditing(EMPTY)}>
          <Plus className="h-4 w-4" /> New product
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="p-3 font-medium">Product</th>
              <th className="p-3 font-medium">Price</th>
              <th className="p-3 font-medium">Stock</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="border-t border-border">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{p.emoji}</span>
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-muted-foreground">
                        /{p.slug}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-3 font-medium">{formatINR(p.priceInPaise)}</td>
                <td className="p-3">{p.stock}</td>
                <td className="p-3 space-x-1">
                  {p.isActive ? (
                    <Badge variant="success">Active</Badge>
                  ) : (
                    <Badge variant="outline">Hidden</Badge>
                  )}
                  {p.isFeatured && <Badge variant="secondary">Featured</Badge>}
                </td>
                <td className="p-3 text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setEditing(p)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(p.id)}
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
        <ProductDrawer
          value={editing}
          cats={cats}
          onChange={setEditing}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </div>
  );
}

function ProductDrawer({
  value,
  cats,
  onChange,
  onClose,
  onSave,
}: {
  value: Partial<Product>;
  cats: Category[];
  onChange: (v: Partial<Product>) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-card rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-border">
          <h2 className="font-display text-xl font-bold">
            {value.id ? "Edit product" : "New product"}
          </h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
        <div className="p-5 space-y-4">
          <div className="grid sm:grid-cols-[100px_1fr] gap-4">
            <div>
              <Label>Emoji</Label>
              <Input
                value={value.emoji ?? "🍬"}
                onChange={(e) => onChange({ ...value, emoji: e.target.value })}
                className="mt-1.5 text-center text-2xl"
              />
            </div>
            <div>
              <Label>Name</Label>
              <Input
                value={value.name ?? ""}
                onChange={(e) => onChange({ ...value, name: e.target.value })}
                className="mt-1.5"
              />
            </div>
          </div>
          <div>
            <Label>Tagline</Label>
            <Input
              value={value.tagline ?? ""}
              onChange={(e) => onChange({ ...value, tagline: e.target.value })}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea
              rows={3}
              value={value.description ?? ""}
              onChange={(e) =>
                onChange({ ...value, description: e.target.value })
              }
              className="mt-1.5"
            />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <Label>Price (₹)</Label>
              <Input
                type="number"
                step="0.01"
                value={toRupees(value.priceInPaise ?? 0)}
                onChange={(e) =>
                  onChange({
                    ...value,
                    priceInPaise: toPaise(Number(e.target.value)),
                  })
                }
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Compare-at price (₹)</Label>
              <Input
                type="number"
                step="0.01"
                value={
                  value.compareAtPaise ? toRupees(value.compareAtPaise) : ""
                }
                onChange={(e) =>
                  onChange({
                    ...value,
                    compareAtPaise: e.target.value
                      ? toPaise(Number(e.target.value))
                      : null,
                  })
                }
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Stock</Label>
              <Input
                type="number"
                value={value.stock ?? 0}
                onChange={(e) =>
                  onChange({ ...value, stock: Number(e.target.value) })
                }
                className="mt-1.5"
              />
            </div>
          </div>
          <div>
            <Label>Category</Label>
            <select
              value={value.categoryId ?? ""}
              onChange={(e) =>
                onChange({
                  ...value,
                  categoryId: e.target.value ? Number(e.target.value) : null,
                })
              }
              className="mt-1.5 flex h-10 w-full rounded-lg border border-input bg-card/60 px-3 text-sm shadow-sm"
            >
              <option value="">— Uncategorized —</option>
              {cats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>Images</Label>
            <p className="text-xs text-muted-foreground mb-2">
              First image is used as the main thumbnail. Drag to upload — they go
              straight to Cloudflare R2.
            </p>
            <ImageUploader
              value={value.images ?? ""}
              onChange={(images) => onChange({ ...value, images })}
            />
          </div>
          <div className="flex items-center gap-6 pt-1">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={!!value.isActive}
                onChange={(e) =>
                  onChange({ ...value, isActive: e.target.checked })
                }
              />
              Active (visible in shop)
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={!!value.isFeatured}
                onChange={(e) =>
                  onChange({ ...value, isFeatured: e.target.checked })
                }
              />
              Featured (show on home)
            </label>
          </div>
        </div>
        <div className="border-t border-border p-5 flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={onSave}>Save</Button>
        </div>
      </div>
    </div>
  );
}
