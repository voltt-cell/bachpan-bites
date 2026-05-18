import Link from "next/link";
import { ArrowRight, Heart, Shield, Truck, Sparkles, Quote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/shop/product-card";
import {
  getActiveDiscountsQuery,
  getCategoriesQuery,
  getProductsQuery,
} from "@/server/queries";
import { HomeAnimations } from "@/components/site/home-animations";

export const dynamic = "force-dynamic";

const TESTIMONIALS = [
  {
    name: "Sakshi",
    location: "Delhi",
    text: "I saw your insta page and ordered immediately. Got SO excited unboxing it. Tasted exactly like 1998. 😍",
    emoji: "🍬",
    color: "bg-amber-50",
  },
  {
    name: "Yashika",
    location: "Pune",
    text: "Parcel dekh ke aaisa lga jaise bachpan vapis aa gyea ho. Will order more in future ❤️",
    emoji: "🍭",
    color: "bg-rose-50",
  },
  {
    name: "Vinika",
    location: "Mumbai",
    text: "Glad I found your website on Google. One stop shop for 90s memories. Loved everything. ☺️",
    emoji: "✨",
    color: "bg-emerald-50",
  },
  {
    name: "Anchit",
    location: "Bangalore",
    text: "Thank you for bringing my childhood memories back. Will definitely shop again. ❤️",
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
    <HomeAnimations
      featured={featured}
      categories={categories}
      activeDiscount={activeDiscount}
      testimonials={TESTIMONIALS}
      categoryVibes={CATEGORY_VIBES}
    />
  );
}
