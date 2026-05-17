"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { StarRating } from "./star-rating";
import { toast } from "@/components/ui/toaster";

interface Review {
  id: number;
  customerName: string;
  rating: number;
  title: string | null;
  body: string;
  createdAt: number;
}

interface Summary {
  count: number;
  average: number;
}

export function ProductReviews({ productSlug }: { productSlug: string }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [summary, setSummary] = useState<Summary>({ count: 0, average: 0 });
  const [me, setMe] = useState<{ name: string } | null | undefined>(undefined);
  const [showForm, setShowForm] = useState(false);

  // Form state
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const refresh = async () => {
    const r = await fetch(`/api/products/${productSlug}/reviews`);
    if (r.ok) {
      const data = await r.json();
      setReviews(data.reviews);
      setSummary(data.summary);
    }
  };

  useEffect(() => {
    refresh();
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setMe(d.customer))
      .catch(() => setMe(null));
  }, [productSlug]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (body.trim().length < 5) {
      toast({
        title: "Tell us a bit more",
        description: "Reviews need at least 5 characters.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    const res = await fetch(`/api/products/${productSlug}/reviews`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating, title: title || null, body }),
    });
    setSubmitting(false);
    if (res.ok) {
      toast({ title: "Thanks for the review! ✨", variant: "success" });
      setShowForm(false);
      setTitle("");
      setBody("");
      setRating(5);
      refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      toast({
        title: "Couldn't post review",
        description: data.error ?? "Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <section className="mt-16">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <h2 className="font-display text-2xl md:text-3xl font-bold">
            Customer reviews
          </h2>
          {summary.count > 0 ? (
            <div className="flex items-center gap-2 mt-1">
              <StarRating value={summary.average} size="md" />
              <span className="text-sm text-muted-foreground">
                {summary.average.toFixed(1)} • {summary.count} review
                {summary.count === 1 ? "" : "s"}
              </span>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground mt-1">
              No reviews yet. Be the first to share your bachpan memory.
            </p>
          )}
        </div>
        {me ? (
          <Button onClick={() => setShowForm((v) => !v)} variant={showForm ? "outline" : "default"}>
            <Pencil className="h-4 w-4" />
            {showForm ? "Cancel" : "Write a review"}
          </Button>
        ) : me === null ? (
          <Button asChild variant="outline">
            <Link href="/account/login">Sign in to review</Link>
          </Button>
        ) : null}
      </div>

      {showForm && me && (
        <form
          onSubmit={submit}
          className="rounded-2xl border border-border bg-card p-5 mb-8 space-y-4"
        >
          <div>
            <Label>Your rating</Label>
            <div className="mt-1.5">
              <StarRating value={rating} onChange={setRating} size="lg" />
            </div>
          </div>
          <div>
            <Label>Title (optional)</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tastes just like 1998!"
              maxLength={120}
              className="mt-1.5"
            />
          </div>
          <div>
            <Label>Your review</Label>
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Share what you loved (or didn't)…"
              rows={4}
              minLength={5}
              maxLength={2000}
              className="mt-1.5"
              required
            />
          </div>
          <div className="flex justify-end">
            <Button disabled={submitting}>
              <Send className="h-4 w-4" />
              {submitting ? "Posting…" : "Post review"}
            </Button>
          </div>
        </form>
      )}

      {reviews.length > 0 && (
        <ul className="space-y-5">
          {reviews.map((r) => (
            <li
              key={r.id}
              className="rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-gradient-to-br from-amber-200 to-rose-200 flex items-center justify-center text-sm font-bold">
                    {r.customerName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-medium leading-tight">{r.customerName}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(r.createdAt * 1000).toLocaleDateString(
                        "en-IN",
                        { day: "numeric", month: "short", year: "numeric" }
                      )}
                    </p>
                  </div>
                </div>
                <StarRating value={r.rating} size="sm" />
              </div>
              {r.title && (
                <p className="font-display font-bold mt-2">{r.title}</p>
              )}
              <p className="text-foreground/85 mt-1 whitespace-pre-line">
                {r.body}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
