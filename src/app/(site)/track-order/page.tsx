"use client";

import { useState } from "react";
import { ArrowRight, ExternalLink, Mail, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildTrackingUrl, siteConfig } from "@/lib/site-config";

export default function TrackOrderPage() {
  const [tracking, setTracking] = useState("");
  const [error, setError] = useState("");

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const t = tracking.trim();
    if (!t) {
      setError("Please enter your tracking number.");
      return;
    }
    setError("");
    // Open carrier site in a new tab
    window.open(buildTrackingUrl(t), "_blank", "noopener,noreferrer");
  };

  return (
    <div className="container py-14 max-w-xl">
      <div className="text-center mb-10">
        <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bb-gradient text-white mb-4 shadow-lg">
          <Package className="h-7 w-7" />
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-black">
          Track your order
        </h1>
        <p className="mt-3 text-muted-foreground">
          Enter the tracking number from your shipping confirmation email — we'll
          take you straight to the {siteConfig.tracking.carrierName} tracking
          page.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-4"
      >
        <div>
          <Label htmlFor="tracking">Tracking number</Label>
          <Input
            id="tracking"
            value={tracking}
            onChange={(e) => {
              setTracking(e.target.value);
              setError("");
            }}
            placeholder="e.g. SM123456789IN"
            className="mt-1.5 font-mono"
            autoFocus
          />
          {error && <p className="text-xs text-destructive mt-1">{error}</p>}
        </div>
        <Button size="lg" className="w-full" type="submit">
          Track on {siteConfig.tracking.carrierName}
          <ExternalLink className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-8 rounded-2xl border border-dashed border-border bg-muted/30 p-5 text-sm space-y-3">
        <p className="font-semibold flex items-center gap-2">
          <Mail className="h-4 w-4 text-primary" />
          Where do I find my tracking number?
        </p>
        <p className="text-muted-foreground">{siteConfig.tracking.note}</p>
        <p className="text-muted-foreground">
          Can't find the email? Write to us at{" "}
          <a
            href={`mailto:${siteConfig.contact.supportEmail}`}
            className="text-primary hover:underline"
          >
            {siteConfig.contact.supportEmail}
          </a>{" "}
          with your order number (e.g.{" "}
          <span className="font-mono text-foreground">BB-XXXXXX</span>) and
          we'll resend it.
        </p>
      </div>

      <div className="mt-6 text-center">
        <Button asChild variant="ghost" size="sm">
          <a href="/shop">
            Continue shopping <ArrowRight className="h-4 w-4" />
          </a>
        </Button>
      </div>
    </div>
  );
}
