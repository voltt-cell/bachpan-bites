import Link from "next/link";
import { ArrowRight, Heart, Shield, Truck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/shop/product-card";
import {
  getActiveDiscountsQuery,
  getCategoriesQuery,
  getProductsQuery,
} from "@/server/queries";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const featured = getProductsQuery({ featured: true }).slice(0, 6);
  const categories = getCategoriesQuery();
  const activeDiscount = getActiveDiscountsQuery()[0];

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container py-16 md:py-24 grid md:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-secondary/30 px-3 py-1 text-xs font-semibold text-secondary-foreground">
              <Sparkles className="h-3 w-3" /> 90s candies, delivered all-India
            </span>
            <h1 className="font-display text-5xl md:text-7xl font-black leading-[1.05] tracking-tight">
              Khao,{" "}
              <span className="bg-clip-text text-transparent bb-gradient">
                yaado
              </span>{" "}
              ka swaad.
            </h1>
            <p className="text-lg text-muted-foreground max-w-md">
              Khatori Khatta. Magic Pops. Coffy Bite. The candies that defined a
              generation — packed and posted to your door.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/shop">
                  Shop nostalgia <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="#featured">See bestsellers</Link>
              </Button>
            </div>
            {activeDiscount && (
              <div className="rounded-2xl border border-primary/30 bg-primary/5 px-4 py-3 text-sm">
                🎉 <span className="font-semibold">{activeDiscount.name}</span>{" "}
                — applied automatically at checkout.
              </div>
            )}
          </div>
          <div className="relative">
            <div className="aspect-square w-full rounded-[2.5rem] bb-gradient flex items-center justify-center text-[16rem] leading-none shadow-2xl">
              🍬
            </div>
            <div className="absolute -bottom-4 -left-4 h-24 w-24 rounded-3xl bg-card shadow-xl flex items-center justify-center text-5xl rotate-[-8deg]">
              🍭
            </div>
            <div className="absolute -top-3 -right-3 h-20 w-20 rounded-3xl bg-card shadow-xl flex items-center justify-center text-4xl rotate-[12deg]">
              🍫
            </div>
            <div className="absolute top-1/2 -right-6 h-16 w-16 rounded-2xl bg-card shadow-xl flex items-center justify-center text-3xl">
              ✨
            </div>
          </div>
        </div>
      </section>

      {/* Trust strip */}
      <section className="border-y border-border/60 bg-card/40">
        <div className="container py-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <Trust icon={<Truck className="h-4 w-4" />} label="3-4 day delivery" />
          <Trust icon={<Shield className="h-4 w-4" />} label="Secure UPI / Cards" />
          <Trust icon={<Heart className="h-4 w-4" />} label="100% nostalgic" />
          <Trust icon={<Sparkles className="h-4 w-4" />} label="Free shipping ₹999+" />
        </div>
      </section>

      {/* Featured products */}
      <section id="featured" className="container py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl md:text-4xl font-bold">
              Bestsellers from your bachpan
            </h2>
            <p className="text-muted-foreground mt-1">
              Hand-picked candies that take you straight back to recess.
            </p>
          </div>
          <Button asChild variant="ghost">
            <Link href="/shop">
              See all <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-5">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container py-16">
        <h2 className="font-display text-3xl md:text-4xl font-bold mb-8">
          Shop by mood
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((c, i) => (
            <Link
              key={c.id}
              href={`/shop?category=${c.slug}`}
              className="group relative aspect-[4/5] rounded-3xl border border-border bg-gradient-to-br from-amber-100 via-rose-100 to-orange-100 overflow-hidden hover:shadow-xl transition-shadow"
            >
              <div className="absolute inset-0 flex items-center justify-center text-7xl group-hover:scale-110 transition-transform duration-500">
                {["🍭", "🥔", "🍪", "🧊"][i] ?? "🍬"}
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/40 to-transparent">
                <h3 className="font-display font-bold text-white text-lg">
                  {c.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Story */}
      <section className="container py-16">
        <div className="rounded-3xl border border-border bg-card p-10 md:p-16 text-center max-w-3xl mx-auto">
          <h2 className="font-display text-3xl md:text-4xl font-bold mb-3">
            We're saving your favourite memories
          </h2>
          <p className="text-muted-foreground">
            Every candy here is one you traded at recess, stole from your
            grandmother's tin, or saved up your pocket money for. We hunt down
            the originals so you can taste the 90s again.
          </p>
        </div>
      </section>
    </div>
  );
}

function Trust({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center justify-center gap-2 text-foreground/80">
      <span className="bb-gradient inline-flex h-7 w-7 items-center justify-center rounded-full text-white shadow">
        {icon}
      </span>
      <span className="font-medium">{label}</span>
    </div>
  );
}
