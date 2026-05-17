"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("admin@bachpanbites.in");
  const [password, setPassword] = useState("admin12345");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    setLoading(false);
    if (res.ok) {
      router.push("/admin");
      router.refresh();
    } else {
      const e = await res.json().catch(() => ({}));
      setError(e.error ?? "Login failed");
    }
  };

  return (
    <div className="w-full max-w-md mx-4">
      <div className="rounded-2xl border border-border bg-card p-8 shadow-lg">
        <div className="text-center mb-6">
          <div className="bb-gradient mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full text-white shadow-md mb-3">
            <Sparkles className="h-5 w-5" />
          </div>
          <h1 className="font-display text-2xl font-bold">Bachpan Admin</h1>
          <p className="text-sm text-muted-foreground">Sign in to manage shop</p>
        </div>
        <form onSubmit={submit} className="space-y-4">
          <div>
            <Label>Email</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5"
              required
            />
          </div>
          <div>
            <Label>Password</Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5"
              required
            />
          </div>
          {error && (
            <p className="text-sm text-destructive bg-destructive/10 p-2 rounded">
              {error}
            </p>
          )}
          <Button className="w-full" disabled={loading}>
            {loading ? "Signing in…" : "Sign in"}
          </Button>
        </form>
        <p className="text-xs text-center text-muted-foreground mt-4">
          Default: admin@bachpanbites.in / admin12345
        </p>
      </div>
    </div>
  );
}
