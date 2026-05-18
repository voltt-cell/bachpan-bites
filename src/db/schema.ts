import { sql } from "drizzle-orm";
import {
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
  index,
} from "drizzle-orm/sqlite-core";

/**
 * Helper: SQLite stores everything as INTEGER for booleans (0/1).
 * Prices are stored as INTEGER paise (₹1 = 100 paise) to avoid float issues.
 */

export const categories = sqliteTable(
  "categories",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    image: text("image"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => ({
    slugIdx: uniqueIndex("categories_slug_idx").on(t.slug),
  })
);

export const products = sqliteTable(
  "products",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    tagline: text("tagline"),
    description: text("description"),
    /** Price in paise (₹50 -> 5000) */
    priceInPaise: integer("price_in_paise").notNull(),
    /** Optional MRP / strike-through price in paise */
    compareAtPaise: integer("compare_at_paise"),
    /** Comma-separated image URLs */
    images: text("images").notNull().default(""),
    /** Emoji or symbol used as visual fallback */
    emoji: text("emoji").notNull().default("🍬"),
    stock: integer("stock").notNull().default(100),
    categoryId: integer("category_id").references(() => categories.id, {
      onDelete: "set null",
    }),
    isFeatured: integer("is_featured", { mode: "boolean" })
      .notNull()
      .default(false),
    isActive: integer("is_active", { mode: "boolean" })
      .notNull()
      .default(true),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => ({
    slugIdx: uniqueIndex("products_slug_idx").on(t.slug),
    categoryIdx: index("products_category_idx").on(t.categoryId),
    featuredIdx: index("products_featured_idx").on(t.isFeatured),
  })
);

/**
 * Discount campaigns (e.g. "Diwali Dhamaka — 20% off all snacks")
 * Either `productIds` is null (applies to all) or contains a CSV of product ids.
 */
export const discounts = sqliteTable("discounts", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  /** "percent" | "flat" */
  type: text("type", { enum: ["percent", "flat"] }).notNull(),
  /** Percent: 1-100. Flat: amount in paise. */
  value: integer("value").notNull(),
  /** null = applies to every product */
  productIds: text("product_ids"),
  startsAt: integer("starts_at", { mode: "timestamp" }).notNull(),
  endsAt: integer("ends_at", { mode: "timestamp" }).notNull(),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" })
    .notNull()
    .default(sql`(unixepoch())`),
});

/**
 * Coupon codes — applied at checkout.
 */
export const coupons = sqliteTable(
  "coupons",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    code: text("code").notNull(),
    description: text("description"),
    /** "percent" | "flat" | "freeship" */
    type: text("type", { enum: ["percent", "flat", "freeship"] }).notNull(),
    value: integer("value").notNull().default(0),
    /** Min cart total (paise) required */
    minCartPaise: integer("min_cart_paise").notNull().default(0),
    /** Max discount (paise) for percent coupons (0 = no cap) */
    maxDiscountPaise: integer("max_discount_paise").notNull().default(0),
    usageLimit: integer("usage_limit").notNull().default(0), // 0 = unlimited
    usedCount: integer("used_count").notNull().default(0),
    startsAt: integer("starts_at", { mode: "timestamp" }),
    endsAt: integer("ends_at", { mode: "timestamp" }),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => ({
    codeIdx: uniqueIndex("coupons_code_idx").on(t.code),
  })
);

/**
 * Orders — guest-checkout supported (no customer/user FK).
 */
export const orders = sqliteTable(
  "orders",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    /** Public order number e.g. BB-A1B2C3 */
    orderNumber: text("order_number").notNull(),
    /** Optional — set when a logged-in customer placed the order */
    customerId: integer("customer_id"),
    /** Customer */
    customerName: text("customer_name").notNull(),
    customerEmail: text("customer_email").notNull(),
    customerPhone: text("customer_phone").notNull(),
    /** Shipping address (single string for simplicity) */
    addressLine1: text("address_line1").notNull(),
    addressLine2: text("address_line2"),
    city: text("city").notNull(),
    state: text("state").notNull(),
    pincode: text("pincode").notNull(),
    country: text("country").notNull().default("India"),
    /** Money amounts in paise */
    subtotalPaise: integer("subtotal_paise").notNull(),
    discountPaise: integer("discount_paise").notNull().default(0),
    couponPaise: integer("coupon_paise").notNull().default(0),
    shippingPaise: integer("shipping_paise").notNull().default(0),
    totalPaise: integer("total_paise").notNull(),
    couponCode: text("coupon_code"),
    /** "pending" | "paid" | "failed" | "refunded" | "cancelled" */
    paymentStatus: text("payment_status", {
      enum: ["pending", "paid", "failed", "refunded", "cancelled"],
    })
      .notNull()
      .default("pending"),
    /** "placed" | "confirmed" | "shipped" | "delivered" | "cancelled" */
    fulfillmentStatus: text("fulfillment_status", {
      enum: ["placed", "confirmed", "shipped", "delivered", "cancelled"],
    })
      .notNull()
      .default("placed"),
    paymentMethod: text("payment_method").notNull().default("razorpay"),
    razorpayOrderId: text("razorpay_order_id"),
    razorpayPaymentId: text("razorpay_payment_id"),
    razorpaySignature: text("razorpay_signature"),
    notes: text("notes"),
    /** Tracking info — set by admin when order is shipped */
    trackingId: text("tracking_id"),
    trackingCarrier: text("tracking_carrier"),
    trackingLink: text("tracking_link"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
    updatedAt: integer("updated_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => ({
    numberIdx: uniqueIndex("orders_number_idx").on(t.orderNumber),
    statusIdx: index("orders_payment_status_idx").on(t.paymentStatus),
  })
);

export const orderItems = sqliteTable(
  "order_items",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    orderId: integer("order_id")
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id").references(() => products.id, {
      onDelete: "set null",
    }),
    productName: text("product_name").notNull(),
    productSlug: text("product_slug").notNull(),
    /** unit price snapshot at the time of purchase */
    unitPricePaise: integer("unit_price_paise").notNull(),
    /** discount per line (snapshot) */
    unitDiscountPaise: integer("unit_discount_paise").notNull().default(0),
    qty: integer("qty").notNull(),
    lineTotalPaise: integer("line_total_paise").notNull(),
    emoji: text("emoji"),
  },
  (t) => ({
    orderIdx: index("order_items_order_idx").on(t.orderId),
  })
);

export const adminUsers = sqliteTable(
  "admin_users",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull().default("Admin"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => ({
    emailIdx: uniqueIndex("admin_users_email_idx").on(t.email),
  })
);

/**
 * Customer accounts (separate from guests — guests keep working without login).
 */
export const customers = sqliteTable(
  "customers",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    name: text("name").notNull(),
    phone: text("phone"),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => ({
    emailIdx: uniqueIndex("customers_email_idx").on(t.email),
  })
);

/**
 * Product reviews. Linked to a customer (logged-in) and a product.
 * `isApproved` defaults to true — flip to false in config to require moderation.
 */
export const reviews = sqliteTable(
  "reviews",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    customerId: integer("customer_id").references(() => customers.id, {
      onDelete: "set null",
    }),
    customerName: text("customer_name").notNull(),
    rating: integer("rating").notNull(),
    title: text("title"),
    body: text("body").notNull(),
    isApproved: integer("is_approved", { mode: "boolean" })
      .notNull()
      .default(true),
    createdAt: integer("created_at", { mode: "timestamp" })
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (t) => ({
    productIdx: index("reviews_product_idx").on(t.productId),
  })
);

// Useful TS types
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type Coupon = typeof coupons.$inferSelect;
export type Discount = typeof discounts.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;
export type AdminUser = typeof adminUsers.$inferSelect;
export type Customer = typeof customers.$inferSelect;
export type Review = typeof reviews.$inferSelect;
