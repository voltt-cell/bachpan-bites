"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  Box,
  LogOut,
  MessageSquare,
  Package,
  Sparkles,
  Tag,
  Tags,
  ShoppingBag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: BarChart3 },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", icon: Box },
  { href: "/admin/categories", label: "Categories", icon: Package },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
  { href: "/admin/discounts", label: "Discounts", icon: Tags },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<{ email: string; name: string } | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  const isLogin = pathname === "/admin/login";

  useEffect(() => {
    fetch("/api/admin/me")
      .then((r) => r.json())
      .then((d) => {
        setAdmin(d.admin);
        if (!d.admin && !isLogin) router.replace("/admin/login");
      })
      .finally(() => setLoading(false));
  }, [isLogin, router, pathname]);

  if (isLogin) {
    return <div className="min-h-screen flex items-center justify-center bg-muted/40">{children}</div>;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Loading admin…
      </div>
    );
  }

  if (!admin) return null;

  const onLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  };

  return (
    <div className="min-h-screen flex bg-muted/40">
      <aside className="w-64 shrink-0 border-r border-border bg-card flex flex-col">
        <div className="p-5 border-b border-border">
          <Link href="/admin" className="flex items-center gap-2 font-display font-bold text-lg">
            <span className="bb-gradient inline-flex h-8 w-8 items-center justify-center rounded-full text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            Bachpan Admin
          </Link>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map((item) => {
            const Active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  Active
                    ? "bg-primary/10 text-primary"
                    : "text-foreground/75 hover:bg-foreground/5"
                )}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-border">
          <div className="text-xs text-muted-foreground mb-2 truncate px-2">
            {admin.email}
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={onLogout}
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </Button>
        </div>
      </aside>
      <main className="flex-1 overflow-x-auto">{children}</main>
    </div>
  );
}
