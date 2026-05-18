"use client";

import Link from "next/link";
import { ArrowRight, Heart, Shield, Truck, Sparkles, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard, type ProductCardProduct } from "@/components/shop/product-card";
import {
  Reveal,
  StaggerGrid,
  StaggerItem,
  Float,
  PopIn,
  SwingIn,
} from "@/components/ui/motion";
import { motion } from "framer-motion";

interface Props {
  featured: ProductCardProduct[];
  categories: Array<{ id: number; slug: string; name: string; description: string | null }>;
  activeDiscount: { name: string } | undefined;
  testimonials: Array<{
    name: string;
    location: string;
    text: string;
    emoji: string;
    color: string;
  }>;
  categoryVibes: Array<{ emoji: string; color: string; tape: string }>;
}

export function HomeAnimations({
  featured,
  categories,
  activeDiscount,
  testimonials,
  categoryVibes,
}: Props) {
  return (
    <div>
      {/* ─── Hero ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden">
        <div className="container py-14 md:py-20 grid md:grid-cols-2 gap-10 items-center relative">
          <motion.div
            className="space-y-6 relative z-10"
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <PopIn delay={0.3}>
              <span className="bb-sticker bb-tilt-l text-xs">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                Made with maximum nostalgia
              </span>
            </PopIn>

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

            <motion.div
              className="flex flex-wrap gap-3 items-center"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.5 }}
            >
              <Button asChild size="lg">
                <Link href="/shop">
                  Shop nostalgia <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="#featured">See bestsellers</Link>
              </Button>
              <PopIn delay={0.8}>
                <span className="bb-stamp text-primary">90s Approved ✓</span>
              </PopIn>
            </motion.div>

            {activeDiscount && (
              <motion.div
                className="bb-dashed rounded-2xl bg-amber-50 px-4 py-3 text-sm flex items-center gap-3"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.7, duration: 0.4 }}
              >
                <span className="text-2xl">🎉</span>
                <div>
                  <p className="font-semibold">{activeDiscount.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Applied automatically at checkout — no code needed.
                  </p>
                </div>
              </motion.div>
            )}
          </motion.div>

          {/* Right: candy collage */}
          <div className="relative h-[420px] md:h-[480px]">
            <SwingIn delay={0.3} rotate={4} className="bb-polaroid absolute right-4 top-2 w-72">
              <div className="aspect-square bb-gradient rounded-sm flex items-center justify-center text-[10rem] leading-none">
                🍬
              </div>
              <p className="font-hand text-2xl text-center mt-2 text-foreground/75">
                The hero candy
              </p>
            </SwingIn>

            <SwingIn delay={0.6} rotate={-8} className="bb-polaroid absolute left-2 top-32 w-44">
              <div className="aspect-square bg-rose-100 rounded-sm flex items-center justify-center text-7xl">
                🍭
              </div>
              <p className="font-hand text-xl text-center mt-1 text-foreground/75">
                Recess wala
              </p>
            </SwingIn>

            {/* Floating emoji stickers */}
            <Float className="absolute top-4 left-1/2 text-5xl select-none" duration={3} y={8}>
              ✨
            </Float>
            <Float className="absolute bottom-12 right-1/3 text-4xl select-none" duration={5} y={12}>
              💖
            </Float>
            <Float className="absolute bottom-2 left-12 text-5xl select-none" duration={4.5} y={10}>
              🍫
            </Float>
            <Float className="absolute top-20 right-2 text-3xl select-none" duration={3.5} y={6}>
              ⭐
            </Float>
          </div>
        </div>
      </section>

      {/* ─── Trust strip ─────────────────────────────────────── */}
      <Reveal>
        <section className="border-y-2 border-foreground/10 bg-card/40">
          <div className="container py-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <Trust icon={<Truck className="h-4 w-4" />} label="3-4 day delivery" />
            <Trust icon={<Shield className="h-4 w-4" />} label="Secure UPI / Cards" />
            <Trust icon={<Heart className="h-4 w-4" />} label="100% nostalgic" />
            <Trust icon={<Sparkles className="h-4 w-4" />} label="Free shipping ₹999+" />
          </div>
        </section>
      </Reveal>

      {/* ─── Featured products ──────────────────────────────── */}
      <section id="featured" className="container py-16 relative">
        <Reveal>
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
        </Reveal>
        <StaggerGrid className="grid grid-cols-2 md:grid-cols-3 gap-5">
          {featured.map((p) => (
            <StaggerItem key={p.id}>
              <ProductCard product={p} />
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* ─── Categories ─────────────────────────────────────── */}
      <section className="container py-16">
        <Reveal className="text-center mb-10">
          <span className="font-hand text-3xl text-accent">Pick your mood</span>
          <h2 className="font-display text-3xl md:text-4xl font-black mt-1">
            Shop by category
          </h2>
        </Reveal>
        <StaggerGrid className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {categories.map((c, i) => {
            const v = categoryVibes[i % categoryVibes.length];
            return (
              <StaggerItem key={c.id}>
                <Link
                  href={`/shop?category=${c.slug}`}
                  className={`relative aspect-[4/5] rounded-3xl border-2 border-foreground/10 ${v.color} overflow-hidden bb-card-sticker shadow-sm block`}
                >
                  <span className={`bb-tape ${v.tape} left-1/2 -translate-x-1/2`} />
                  <div className="absolute inset-0 flex items-center justify-center text-7xl">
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
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </section>

      {/* ─── Testimonials ───────────────────────────────────── */}
      <section className="bb-paper border-y-2 border-foreground/10 mt-10">
        <div className="container py-16">
          <Reveal className="text-center mb-10">
            <span className="font-hand text-3xl text-primary">
              90s kids say…
            </span>
            <h2 className="font-display text-3xl md:text-4xl font-black mt-1">
              Memories, on repeat.
            </h2>
          </Reveal>
          <StaggerGrid className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {testimonials.map((t, i) => (
              <StaggerItem key={t.name}>
                <div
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
              </StaggerItem>
            ))}
          </StaggerGrid>
        </div>
      </section>

      {/* ─── Story / closing ────────────────────────────────── */}
      <Reveal className="container py-16">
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
            <Button asChild size="lg">
              <Link href="/about">
                Read our story <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </Reveal>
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
