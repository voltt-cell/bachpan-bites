"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/store/cart";
import { ShoppingBag, Sparkles, Menu, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { siteConfig } from "@/lib/site-config";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const open = useCart((s) => s.open);
  const totalQty = useCart((s) => s.items.reduce((a, i) => a + i.qty, 0));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [customer, setCustomer] = useState<{ name: string } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setCustomer(d.customer))
      .catch(() => {});
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2 font-display font-bold text-xl"
        >
          <span className="bb-gradient inline-flex h-9 w-9 items-center justify-center rounded-full text-white shadow-md">
            <Sparkles className="h-4 w-4" />
          </span>
          <span className="leading-tight">
            {siteConfig.name.split(" ")[0]}
            <span className="text-primary">
              {" "}
              {siteConfig.name.split(" ").slice(1).join(" ")}
            </span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-full px-4 py-2 text-sm font-medium text-foreground/80 hover:text-foreground hover:bg-foreground/5 transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {customer ? (
            <Button asChild variant="ghost" size="sm">
              <Link href="/account">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">
                  Hi, {customer.name.split(" ")[0]}
                </span>
              </Link>
            </Button>
          ) : (
            <Button asChild variant="ghost" size="sm">
              <Link href="/account/login">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Sign in</span>
              </Link>
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={open}
            className="relative"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            {totalQty > 0 && (
              <span className="absolute -top-1 -right-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {totalQty}
              </span>
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div
        className={cn(
          "md:hidden border-t border-border/60 bg-background/95",
          mobileOpen ? "block" : "hidden"
        )}
      >
        <nav className="container flex flex-col py-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="px-2 py-3 text-sm font-medium border-b border-border/40 last:border-0"
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
