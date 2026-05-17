import Link from "next/link";
import { ArrowRight, Heart, Shield, Truck, Sparkles, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/shop/product-card";
import {
  getActiveDiscountsQuery,
  getCategoriesQuery,
  getProductsQuery,
} from "@/server/queries";

export const dynamic = "force-dynamic";

const TESTIMONIALS = [
  {
    name: "Sakshi",
    location: "Delhi",
    text:
      "I saw your insta page and ordered immediately. Got SO excited unboxing it. Tasted exactly like 1998. 😍",
    emoji: "🍬",
    color: "bg-amber-50",
  },
  {
    name: "Yashika",
    location: "Pune",
    text:
      "Parcel dekh ke aaisa lga jaise bachpan vapis aa gyea ho. Will order more in future ❤️",
    emoji: "🍭",
    color: "bg-rose-50",
  },
  {
    name: "Vinika",
    location: "Mumbai",
    text:
      "Glad I found your website on Google. One stop shop for 90s memories. Loved everything. ☺️",
    emoji: "✨",
    color: "bg-emerald-50",
  },
  {
    name: "Anchit",
    location: "Bangalore",
    text:
      "Thank you for bringing my childhood memories back. Will definitely shop again. ❤️",
    emoji: "🍫",
    color: "bg-sky-50",
  },
];

const CATEGORY_VIBES = [
  { emoji: "🍭", color: "bg-rose-100", tape: "" },
  { emoji: "🥔", color: "bg-amber-100", tape: "bb-tape-mint" },
  { emoji: "🍪", color: "bg-orange-100", tape: "bb-tape-pink" },
  { emoji: "🧊", color: "bg-sky-100", tape: "" },
];

export default function HomePage() {
  const featured = getProductsQuery({ featured: true }).slice(0, 6);
  const categories = getCategoriesQuery();
  const activeDiscount = getActiveDiscountsQuery()[0];

  return (
    <div>
      {/* ─── Hero ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="container py-14 md:py-20 grid md:grid-cols-2 gap-10 items-center relative">
          <div className="space-y-6 relative z-10">
            <span className="bb-sticker bb-tilt-l text-xs">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Made with maximum nostalgia
            </span>

            <h1 className="font-display text-5xl md:text-7xl font-black leading-[1.02] tracking-tight">
              Khao,{" "}
              <span className="bb-text-gradient">yaado</span>{" "}
              <br className="hidden md:block" />
              ka{" "}
              <span className="relative inline-block">
                <span className="bb-wavy">swaad</span>
              </span>
              .
            </h1>

            <p className="font-hand text-3xl text-foreground/75 leading-tight max-w-md">
              Khatori Khatta. Magic Pops. Coffy Bite. The candies that defined
              a generation — packed and posted to your door.
            </p>

            <div className="flex flex-wrap gap-3 items-center">
              <Button asChild size="lg" className="bb-wiggle">
                <Link href="/shop">
                  Shop nostalgia <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="#featured">See bestsellers</Link>
              </Button>
              <span className="bb-stamp text-primary">90s Approved ✓</span>
            </div>

            {activeDiscount && (
              <div className="bb-dashed rounded-2xl bg-amber-50 px-4 py-3 text-sm flex items-center gap-3">
                <span className="text-2xl">🎉</span>
                <div>
                  <p className="font-semibold">{activeDiscount.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Applied automatically at checkout — no code needed.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right: candy collage */}
          <div className="relative h-[420px] md:h-[480px]">
            {/* Big polaroid */}
            <div className="bb-polaroid absolute right-4 top-2 w-72 rotate-[4deg]">
              <div className="aspect-square bb-gradient rounded-sm flex items-center justify-center text-[10rem] leading-none">
                🍬
              </div>
              <p className="font-hand text-2xl text-center mt-2 text-foreground/75">
                The hero candy
              </p>
            </div>
            {/* Smaller polaroid */}
            <div className="bb-polaroid absolute left-2 top-32 w-44 -rotate-[8deg]">
              <div className="aspect-square bg-rose-100 rounded-sm flex items-center justify-center text-7xl">
                🍭
              </div>
              <p className="font-hand text-xl text-center mt-1 text-foreground/75">
                Recess wala
              </p>
            </div>
            {/* Sticker emojis */}
            <span className="absolute top-4 left-1/2 text-5xl -rotate-12 select-none animate-pulse">
              ✨
            </span>
            <span className="absolute bottom-12 right-1/3 text-4xl rotate-12 select-none">
              💖
            </span>
            <span className="absolute bottom-2 left-12 text-5xl select-none">
              🍫
            </span>
            <span className="absolute top-20 right-2 text-3xl rotate-6 select-none">
              ⭐
            </span>
          </div>
        </div>
      </section>

      {/* ─── Trust strip ─────────────────────────────────────── */}
      <section className="border-y-2 border-foreground/10 bg-card/40">
        <div className="container py-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <Trust icon={<Truck className="h-4 w-4" />} label="3-4 day delivery" />
          <Trust icon={<Shield className="h-4 w-4" />} label="Secure UPI / Cards" />
          <Trust icon={<Heart className="h-4 w-4" />} label="100% nostalgic" />
          <Trust icon={<Sparkles className="h-4 w-4" />} label="Free shipping ₹999+" />
        </div>
      </section>

      {/* ─── Featured products ──────────────────────────────── */}
      <section id="featured" className="container py-16 relative">
        <div className="flex items-end justify-between mb-8 gap-4">
          <div>
            <span className="font-hand text-3xl text-primary">
              Bachpan favourites!
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-black mt-1">
              Bestsellers from your{" "}
              <span className="bb-wavy">bachpan</span>
            </h2>
            <p className="text-muted-foreground mt-2">
              Hand-picked candies that take you straight back to recess.
            </p>
          </div>
          <Button asChild variant="ghost" className="hidden sm:inline-flex">
            <Link href="/shop">
              See all <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* ─── Categories ─────────────────────────────────────── */}
      <section className="container py-16">
        <div className="text-center mb-10">
          <span className="font-hand text-3xl text-accent">Pick your mood</span>
          <h2 className="font-display text-3xl md:text-4xl font-black mt-1">
            Shop by category
          </h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {categories.map((c, i) => {
            const v = CATEGORY_VIBES[i % CATEGORY_VIBES.length];
            return (
              <Link
                key={c.id}
                href={`/shop?category=${c.slug}`}
                className={`relative aspect-[4/5] rounded-3xl border-2 border-foreground/10 ${v.color} overflow-hidden bb-card-sticker shadow-sm`}
              >
                <span className={`bb-tape ${v.tape} left-1/2 -translate-x-1/2`} />
                <div className="absolute inset-0 flex items-center justify-center text-7xl group-hover:scale-110 transition-transform duration-500">
                  {v.emoji}
                </div>
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
                  <h3 className="font-display font-bold text-white text-lg leading-tight">
                    {c.name}
                  </h3>
                  <p className="font-hand text-white/95 text-lg leading-none">
                    Shop now →
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ─── Testimonials (90s kids say…) ───────────────────── */}
      <section className="bb-paper border-y-2 border-foreground/10 mt-10">
        <div className="container py-16">
          <div className="text-center mb-10">
            <span className="font-hand text-3xl text-primary">
              90s kids say…
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-black mt-1">
              Memories, on repeat.
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TESTIMONIALS.map((t, i) => (
              <div
                key={t.name}
                className={`relative ${t.color} rounded-2xl p-5 border-2 border-foreground/10 shadow-sm bb-card-sticker`}
                style={{ transform: `rotate(${i % 2 === 0 ? -1 : 1}deg)` }}
              >
                <Quote className="h-6 w-6 text-primary/60 mb-2" />
                <p className="text-sm leading-relaxed">{t.text}</p>
                <div className="mt-4 flex items-center gap-2">
                  <span className="text-2xl">{t.emoji}</span>
                  <div>
                    <p className="font-display font-bold text-sm">{t.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {t.location}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Story / closing ────────────────────────────────── */}
      <section className="container py-16">
        <div className="rounded-3xl border-2 border-foreground/10 bg-card p-10 md:p-16 text-center max-w-3xl mx-auto relative overflow-hidden">
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 bb-tape" />
          <span className="font-hand text-3xl text-primary">
            From our heart to yours
          </span>
          <h2 className="font-display text-3xl md:text-4xl font-black mt-1 mb-3">
            We're saving your favourite memories
          </h2>
          <p className="text-muted-foreground">
            Every candy here is one you traded at recess, stole from your
            grandmother's tin, or saved up your pocket money for. We hunt down
            the originals so you can taste the 90s again.
          </p>
          <div className="mt-6">
            <Button asChild size="lg" className="bb-wiggle">
              <Link href="/about">
                Read our story <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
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
