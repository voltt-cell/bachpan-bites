import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import {
  categories,
  discounts,
  products,
  type Discount,
  type Product,
} from "@/db/schema";

export function getCategoriesQuery() {
  return db.select().from(categories).orderBy(categories.sortOrder).all();
}

export function getActiveDiscountsQuery(now = new Date()): Discount[] {
  const all = db.select().from(discounts).all();
  return all.filter(
    (d) => d.isActive && d.startsAt <= now && d.endsAt >= now
  );
}

export function unitDiscountFor(p: Product, ds: Discount[]) {
  let total = 0;
  for (const d of ds) {
    if (d.productIds) {
      const ids = d.productIds.split(",").map(Number);
      if (!ids.includes(p.id)) continue;
    }
    if (d.type === "percent")
      total += Math.floor((p.priceInPaise * d.value) / 100);
    else total += d.value;
  }
  return Math.min(total, p.priceInPaise);
}

export function getProductsQuery(opts?: {
  categorySlug?: string;
  featured?: boolean;
  search?: string;
}) {
  let rows = db
    .select()
    .from(products)
    .where(eq(products.isActive, true))
    .all();

  if (opts?.categorySlug) {
    const cat = db
      .select()
      .from(categories)
      .where(eq(categories.slug, opts.categorySlug))
      .get();
    if (cat) rows = rows.filter((p) => p.categoryId === cat.id);
    else rows = [];
  }
  if (opts?.featured) rows = rows.filter((p) => p.isFeatured);
  if (opts?.search) {
    const q = opts.search.toLowerCase();
    rows = rows.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.tagline ?? "").toLowerCase().includes(q)
    );
  }
  const ds = getActiveDiscountsQuery();
  return rows.map((p) => ({
    ...p,
    activeDiscountPaise: unitDiscountFor(p, ds),
  }));
}

export function getProductBySlug(slug: string) {
  const p = db.select().from(products).where(eq(products.slug, slug)).get();
  if (!p) return null;
  const ds = getActiveDiscountsQuery();
  return { ...p, activeDiscountPaise: unitDiscountFor(p, ds) };
}
