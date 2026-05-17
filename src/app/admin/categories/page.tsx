"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toaster";

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
}

export default function AdminCategoriesPage() {
  const [cats, setCats] = useState<Category[]>([]);
  const [creating, setCreating] = useState<{
    name: string;
    description: string;
    sortOrder: number;
  } | null>(null);

  const refresh = async () => {
    const data = await fetch("/api/admin/categories").then((r) => r.json());
    setCats(data.categories);
  };
  useEffect(() => {
    refresh();
  }, []);

  const create = async () => {
    if (!creating) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(creating),
    });
    if (res.ok) {
      toast({ title: "Category created", variant: "success" });
      setCreating(null);
      refresh();
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this category?")) return;
    await fetch(`/api/admin/categories/${id}`, { method: "DELETE" });
    refresh();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Categories</h1>
          <p className="text-sm text-muted-foreground">
            Group your snacks for easier browsing.
          </p>
        </div>
        <Button
          onClick={() =>
            setCreating({ name: "", description: "", sortOrder: 0 })
          }
        >
          <Plus className="h-4 w-4" /> New category
        </Button>
      </div>

      <div className="rounded-2xl border border-border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="p-3 font-medium">Name</th>
              <th className="p-3 font-medium">Slug</th>
              <th className="p-3 font-medium">Sort</th>
              <th className="p-3 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {cats.map((c) => (
              <tr key={c.id} className="border-t border-border">
                <td className="p-3">
                  <p className="font-medium">{c.name}</p>
                  {c.description && (
                    <p className="text-xs text-muted-foreground">
                      {c.description}
                    </p>
                  )}
                </td>
                <td className="p-3 text-muted-foreground">/{c.slug}</td>
                <td className="p-3">{c.sortOrder}</td>
                <td className="p-3 text-right">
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

      {creating && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-5 border-b">
              <h2 className="font-display text-xl font-bold">New category</h2>
              <Button variant="ghost" size="icon" onClick={() => setCreating(null)}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <Label>Name</Label>
                <Input
                  value={creating.name}
                  onChange={(e) =>
                    setCreating({ ...creating, name: e.target.value })
                  }
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  rows={2}
                  value={creating.description}
                  onChange={(e) =>
                    setCreating({ ...creating, description: e.target.value })
                  }
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label>Sort order</Label>
                <Input
                  type="number"
                  value={creating.sortOrder}
                  onChange={(e) =>
                    setCreating({
                      ...creating,
                      sortOrder: Number(e.target.value),
                    })
                  }
                  className="mt-1.5"
                />
              </div>
            </div>
            <div className="border-t p-5 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCreating(null)}>
                Cancel
              </Button>
              <Button onClick={create}>Create</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
