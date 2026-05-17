/**
 * Pricing engine — pure functions, no DB calls.
 * Caller is responsible for fetching products, discounts, and coupon definitions.
 */

import type { Coupon, Discount, Product } from "@/db/schema";

export interface CartItemInput {
  productId: number;
  qty: number;
}

export interface PricedLine {
  productId: number;
  name: string;
  slug: string;
  emoji: string;
  unitPricePaise: number;
  /** Per-unit discount in paise (sum of seasonal discounts that apply) */
  unitDiscountPaise: number;
  qty: number;
  /** (unitPrice - unitDiscount) * qty */
  lineTotalPaise: number;
  /** Display: original total (unit * qty) before discount */
  lineSubtotalPaise: number;
}

export interface CartTotals {
  lines: PricedLine[];
  subtotalPaise: number; // sum of lineSubtotalPaise
  discountPaise: number; // sum of seasonal discounts
  couponPaise: number; // value coupon takes off
  shippingPaise: number;
  totalPaise: number;
  appliedCoupon?: {
    code: string;
    description?: string | null;
    type: "percent" | "flat" | "freeship";
    value: number;
  };
  couponError?: string;
}

export interface PricingInputs {
  items: CartItemInput[];
  productsById: Map<number, Product>;
  discounts: Discount[];
  coupon?: Coupon | null;
  baseShippingPaise?: number;
}

/** Default shipping. Customise per-pincode later. */
export const DEFAULT_SHIPPING_PAISE = 4900; // ₹49

/**
 * Returns the per-unit discount in paise applied to a product
 * by summing all active seasonal `discounts` that target it.
 *
 * (We sum stacked percent/flat campaigns but cap them at the unit price.)
 */
export function unitDiscountForProduct(
  product: Product,
  discounts: Discount[],
  now = new Date()
): number {
  let totalDiscount = 0;
  for (const d of discounts) {
    if (!d.isActive) continue;
    if (d.startsAt > now || d.endsAt < now) continue;

    if (d.productIds) {
      const ids = d.productIds
        .split(",")
        .map((s) => Number(s.trim()))
        .filter(Boolean);
      if (!ids.includes(product.id)) continue;
    }

    if (d.type === "percent") {
      totalDiscount += Math.floor((product.priceInPaise * d.value) / 100);
    } else if (d.type === "flat") {
      totalDiscount += d.value;
    }
  }
  return Math.min(totalDiscount, product.priceInPaise);
}

export function priceCart(input: PricingInputs): CartTotals {
  const { items, productsById, discounts, coupon } = input;
  const now = new Date();

  const lines: PricedLine[] = [];
  let subtotalPaise = 0;
  let discountPaise = 0;

  for (const it of items) {
    const product = productsById.get(it.productId);
    if (!product || !product.isActive) continue;
    const qty = Math.max(1, Math.min(99, Math.floor(it.qty)));

    const unitDiscount = unitDiscountForProduct(product, discounts, now);
    const unitFinal = product.priceInPaise - unitDiscount;
    const lineSubtotal = product.priceInPaise * qty;
    const lineTotal = unitFinal * qty;

    lines.push({
      productId: product.id,
      name: product.name,
      slug: product.slug,
      emoji: product.emoji,
      unitPricePaise: product.priceInPaise,
      unitDiscountPaise: unitDiscount,
      qty,
      lineTotalPaise: lineTotal,
      lineSubtotalPaise: lineSubtotal,
    });

    subtotalPaise += lineSubtotal;
    discountPaise += unitDiscount * qty;
  }

  let shippingPaise =
    input.baseShippingPaise ?? DEFAULT_SHIPPING_PAISE;

  // Free shipping on orders ≥ ₹999 (server-side rule)
  const cartAfterDiscounts = subtotalPaise - discountPaise;
  if (cartAfterDiscounts >= 99900) shippingPaise = 0;

  let couponPaise = 0;
  let couponError: string | undefined;
  let appliedCoupon: CartTotals["appliedCoupon"];

  if (coupon) {
    const err = validateCoupon(coupon, cartAfterDiscounts, now);
    if (err) {
      couponError = err;
    } else {
      if (coupon.type === "percent") {
        const raw = Math.floor((cartAfterDiscounts * coupon.value) / 100);
        couponPaise =
          coupon.maxDiscountPaise > 0
            ? Math.min(raw, coupon.maxDiscountPaise)
            : raw;
      } else if (coupon.type === "flat") {
        couponPaise = Math.min(coupon.value, cartAfterDiscounts);
      } else if (coupon.type === "freeship") {
        couponPaise = shippingPaise;
        shippingPaise = 0;
      }
      appliedCoupon = {
        code: coupon.code,
        description: coupon.description,
        type: coupon.type,
        value: coupon.value,
      };
    }
  }

  const totalPaise = Math.max(
    0,
    subtotalPaise - discountPaise - (coupon?.type === "freeship" ? 0 : couponPaise) + shippingPaise
  );
  // For freeship coupons, we already zeroed shipping — couponPaise just shows the saved value.
  const adjustedTotal =
    coupon?.type === "freeship"
      ? subtotalPaise - discountPaise + shippingPaise
      : totalPaise;

  return {
    lines,
    subtotalPaise,
    discountPaise,
    couponPaise,
    shippingPaise,
    totalPaise: adjustedTotal,
    appliedCoupon,
    couponError,
  };
}

export function validateCoupon(
  coupon: Coupon,
  cartAfterDiscounts: number,
  now = new Date()
): string | undefined {
  if (!coupon.isActive) return "This coupon is no longer active.";
  if (coupon.startsAt && coupon.startsAt > now)
    return "This coupon is not active yet.";
  if (coupon.endsAt && coupon.endsAt < now) return "This coupon has expired.";
  if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit)
    return "This coupon has reached its usage limit.";
  if (coupon.minCartPaise > 0 && cartAfterDiscounts < coupon.minCartPaise) {
    return `Minimum cart value of ₹${coupon.minCartPaise / 100} required.`;
  }
  return undefined;
}
