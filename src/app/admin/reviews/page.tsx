"use client";

import { useEffect, useState } from "react";
import { Check, Eye, EyeOff, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toaster";

interface Review {
  id: number;
  productId: number;
  productName: string;
  productSlug: string;
  customerName: string;
  rating: number;
  title: string | null;
  body: string;
  isApproved: boolean;
  createdAt: number;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "approved">("all");

  const refresh = async () => {
    const r = await fetch(`/api/admin/reviews?status=${filter}`);
    if (r.ok) {
      const data = await r.json();
      setReviews(data.reviews);
    }
  };

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const toggle = async (r: Review) => {
    const res = await fetch(`/api/admin/reviews/${r.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isApproved: !r.isApproved }),
    });
    if (res.ok) {
      toast({
        title: r.isApproved ? "Hidden" : "Approved",
        variant: "success",
      });
      refresh();
    }
  };

  const remove = async (id: number) => {
    if (!confirm("Delete this review permanently?")) return;
    await fetch(`/api/admin/reviews/${id}`, { method: "DELETE" });
    toast({ title: "Review deleted", variant: "success" });
    refresh();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Reviews</h1>
          <p className="text-sm text-muted-foreground">
            Moderate customer reviews. Approved reviews show on the product page.
          </p>
        </div>
        <div className="flex gap-1 rounded-full border border-border bg-card p-1">
          {(["all", "pending", "approved"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                filter === k
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-12 text-center text-muted-foreground">
          No reviews here yet.
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex items-start justify-between flex-wrap gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <Link
                      href={`/product/${r.productSlug}`}
                      target="_blank"
                      className="font-semibold hover:text-primary"
                    >
                      {r.productName}
                    </Link>
                    {r.isApproved ? (
                      <Badge variant="success">Approved</Badge>
                    ) : (
                      <Badge variant="warning">Pending</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                    <span className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`h-3.5 w-3.5 ${
                            n <= r.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-amber-200"
                          }`}
                        />
                      ))}
                    </span>
                    <span>by {r.customerName}</span>
                    <span>•</span>
                    <span>
                      {new Date(r.createdAt * 1000).toLocaleDateString()}
                    </span>
                  </div>
                  {r.title && <p className="font-display font-bold">{r.title}</p>}
                  <p className="text-sm text-foreground/85 whitespace-pre-line mt-1">
                    {r.body}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggle(r)}
                  >
                    {r.isApproved ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Hide
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5" /> Approve
                      </>
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(r.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
