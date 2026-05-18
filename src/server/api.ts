import { Hono } from "hono";
import { setCookie, deleteCookie, getCookie } from "hono/cookie";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { and, eq, gte, lte, desc, inArray } from "drizzle-orm";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";
import Razorpay from "razorpay";

import { db } from "@/db/client";
import {
  adminUsers,
  categories,
  coupons,
  customers,
  discounts,
  orderItems,
  orders,
  products,
  reviews,
  type Coupon,
  type Discount,
  type Product,
} from "@/db/schema";
import { priceCart } from "@/lib/pricing";
import {
  ADMIN_COOKIE,
  CUSTOMER_COOKIE,
  signAdmin,
  signCustomer,
  verifyAdmin,
  verifyCustomer,
} from "@/lib/auth";
import { generateOrderNumber, slugify } from "@/lib/utils";
import { uploadImageToR2, isR2Configured } from "@/lib/r2";
import { sendOrderConfirmation, sendShippingNotification } from "@/lib/email";

type AppEnv = {
  Variables: {
    admin: import("@/lib/auth").AdminSession;
    customer: import("@/lib/auth").CustomerSession;
  };
};

export const app = new Hono<AppEnv>().basePath("/api");

// Global error handler
app.onError((err, c) => {
  console.error("[API Error]", err.message);
  return c.json({ error: "Internal server error" }, 500);
});

// ---------- Public: catalog -----------------------------------------------

app.get("/categories", (c) => {
  const rows = db
    .select()
    .from(categories)
    .orderBy(categories.sortOrder)
    .all();
  return c.json({ categories: rows });
});

app.get("/products", (c) => {
  const url = new URL(c.req.url);
  const category = url.searchParams.get("category");
  const featured = url.searchParams.get("featured");
  const search = url.searchParams.get("q")?.trim().toLowerCase();

  let rows = db
    .select()
    .from(products)
    .where(eq(products.isActive, true))
    .all();

  if (category) {
    const cat = db
      .select()
      .from(categories)
      .where(eq(categories.slug, category))
      .get();
    if (cat) rows = rows.filter((p) => p.categoryId === cat.id);
    else rows = [];
  }

  if (featured === "true") rows = rows.filter((p) => p.isFeatured);

  if (search) {
    rows = rows.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        (p.tagline ?? "").toLowerCase().includes(search) ||
        (p.description ?? "").toLowerCase().includes(search)
    );
  }

  const activeDiscounts = getActiveDiscounts();
  const enriched = rows.map((p) => ({
    ...p,
    activeDiscountPaise: unitDiscountPaise(p, activeDiscounts),
  }));

  return c.json({ products: enriched });
});

app.get("/products/:slug", (c) => {
  const slug = c.req.param("slug");
  const product = db
    .select()
    .from(products)
    .where(eq(products.slug, slug))
    .get();
  if (!product) return c.json({ error: "Product not found" }, 404);
  const activeDiscounts = getActiveDiscounts();
  return c.json({
    product: {
      ...product,
      activeDiscountPaise: unitDiscountPaise(product, activeDiscounts),
    },
  });
});

// ---------- Pricing engine -----------------------------------------------

const PriceCartBody = z.object({
  items: z
    .array(z.object({ productId: z.number().int(), qty: z.number().int().min(1) }))
    .min(1),
  couponCode: z.string().trim().toUpperCase().optional().nullable(),
});

app.post("/cart/price", zValidator("json", PriceCartBody), async (c) => {
  const { items, couponCode } = c.req.valid("json");
  return c.json(await priceCartFromInputs(items, couponCode));
});

// ---------- Orders --------------------------------------------------------

const PlaceOrderBody = z.object({
  items: z
    .array(z.object({ productId: z.number().int(), qty: z.number().int().min(1) }))
    .min(1),
  couponCode: z.string().trim().toUpperCase().optional().nullable(),
  customer: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(7),
    addressLine1: z.string().min(3),
    addressLine2: z.string().optional().nullable(),
    city: z.string().min(2),
    state: z.string().min(2),
    pincode: z.string().min(4),
    country: z.string().default("India"),
    notes: z.string().optional().nullable(),
  }),
});

app.post("/orders", zValidator("json", PlaceOrderBody), async (c) => {
  const body = c.req.valid("json");
  const totals = await priceCartFromInputs(body.items, body.couponCode ?? null);

  if (totals.lines.length === 0)
    return c.json({ error: "Cart is empty" }, 400);

  const orderNumber = generateOrderNumber();
  // Attach customerId if the buyer is logged in
  const customerSession = await verifyCustomer(getCookie(c, CUSTOMER_COOKIE));

  const inserted = db
    .insert(orders)
    .values({
      orderNumber,
      customerId: customerSession?.uid ?? null,
      customerName: body.customer.name,
      customerEmail: body.customer.email,
      customerPhone: body.customer.phone,
      addressLine1: body.customer.addressLine1,
      addressLine2: body.customer.addressLine2 ?? null,
      city: body.customer.city,
      state: body.customer.state,
      pincode: body.customer.pincode,
      country: body.customer.country ?? "India",
      subtotalPaise: totals.subtotalPaise,
      discountPaise: totals.discountPaise,
      couponPaise: totals.couponPaise,
      shippingPaise: totals.shippingPaise,
      totalPaise: totals.totalPaise,
      couponCode: totals.appliedCoupon?.code ?? null,
      paymentStatus: "pending",
      fulfillmentStatus: "placed",
      paymentMethod: "razorpay",
      notes: body.customer.notes ?? null,
    })
    .returning()
    .get();

  for (const line of totals.lines) {
    db.insert(orderItems)
      .values({
        orderId: inserted.id,
        productId: line.productId,
        productName: line.name,
        productSlug: line.slug,
        emoji: line.emoji,
        unitPricePaise: line.unitPricePaise,
        unitDiscountPaise: line.unitDiscountPaise,
        qty: line.qty,
        lineTotalPaise: line.lineTotalPaise,
      })
      .run();
  }

  // Create a Razorpay order if keys are configured
  let razorpayOrderId: string | null = null;
  const rzp = getRazorpay();
  if (rzp && totals.totalPaise > 0) {
    try {
      const rOrder = await rzp.orders.create({
        amount: totals.totalPaise,
        currency: "INR",
        receipt: orderNumber,
        notes: { order_number: orderNumber },
      });
      razorpayOrderId = rOrder.id;
      db.update(orders)
        .set({ razorpayOrderId })
        .where(eq(orders.id, inserted.id))
        .run();
    } catch (err) {
      console.error("Razorpay order creation failed", err);
    }
  }

  return c.json({
    order: {
      id: inserted.id,
      orderNumber,
      totalPaise: totals.totalPaise,
      razorpayOrderId,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? null,
    },
  });
});

const VerifyBody = z.object({
  orderNumber: z.string(),
  razorpay_order_id: z.string(),
  razorpay_payment_id: z.string(),
  razorpay_signature: z.string(),
});

app.post("/orders/verify", zValidator("json", VerifyBody), async (c) => {
  const body = c.req.valid("json");
  const order = db
    .select()
    .from(orders)
    .where(eq(orders.orderNumber, body.orderNumber))
    .get();
  if (!order) return c.json({ error: "Order not found" }, 404);

  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) {
    // Dev fallback: mark paid without verifying — ONLY in development
    if (process.env.NODE_ENV === "production") {
      return c.json({ error: "Payment verification not configured" }, 500);
    }
    db.update(orders)
      .set({
        paymentStatus: "paid",
        razorpayPaymentId: body.razorpay_payment_id,
        razorpayOrderId: body.razorpay_order_id,
        razorpaySignature: body.razorpay_signature,
        fulfillmentStatus: "confirmed",
      })
      .where(eq(orders.id, order.id))
      .run();
    return c.json({ ok: true, dev: true });
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${body.razorpay_order_id}|${body.razorpay_payment_id}`)
    .digest("hex");

  if (expected !== body.razorpay_signature) {
    db.update(orders)
      .set({ paymentStatus: "failed" })
      .where(eq(orders.id, order.id))
      .run();
    return c.json({ error: "Signature verification failed" }, 400);
  }

  db.update(orders)
    .set({
      paymentStatus: "paid",
      razorpayPaymentId: body.razorpay_payment_id,
      razorpayOrderId: body.razorpay_order_id,
      razorpaySignature: body.razorpay_signature,
      fulfillmentStatus: "confirmed",
    })
    .where(eq(orders.id, order.id))
    .run();

  // Decrement stock for each item
  const items = db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id))
    .all();
  for (const it of items) {
    if (it.productId) {
      const p = db
        .select()
        .from(products)
        .where(eq(products.id, it.productId))
        .get();
      if (p) {
        db.update(products)
          .set({ stock: Math.max(0, p.stock - it.qty) })
          .where(eq(products.id, p.id))
          .run();
      }
    }
  }

  // Increment coupon used count
  if (order.couponCode) {
    const cp = db
      .select()
      .from(coupons)
      .where(eq(coupons.code, order.couponCode))
      .get();
    if (cp) {
      db.update(coupons)
        .set({ usedCount: cp.usedCount + 1 })
        .where(eq(coupons.id, cp.id))
        .run();
    }
  }

  // Send order confirmation email (fire-and-forget)
  sendOrderConfirmation({
    orderNumber: order.orderNumber,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    items: items.map((i) => ({ productName: i.productName, qty: i.qty, lineTotalPaise: i.lineTotalPaise, emoji: i.emoji })),
    subtotalPaise: order.subtotalPaise,
    discountPaise: order.discountPaise,
    shippingPaise: order.shippingPaise,
    totalPaise: order.totalPaise,
  }).catch((e) => console.error("Email send failed:", e.message));

  return c.json({ ok: true });
});

// Public order lookup (for order success page)
app.get("/orders/:orderNumber", (c) => {
  const orderNumber = c.req.param("orderNumber");
  const order = db
    .select()
    .from(orders)
    .where(eq(orders.orderNumber, orderNumber))
    .get();
  if (!order) return c.json({ error: "Not found" }, 404);
  const items = db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, order.id))
    .all();
  return c.json({ order, items });
});

// ---------- Admin auth ----------------------------------------------------

const LoginBody = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

app.post("/admin/login", zValidator("json", LoginBody), async (c) => {
  const { email, password } = c.req.valid("json");
  const admin = db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, email))
    .get();
  if (!admin) return c.json({ error: "Invalid credentials" }, 401);
  const ok = bcrypt.compareSync(password, admin.passwordHash);
  if (!ok) return c.json({ error: "Invalid credentials" }, 401);

  const token = await signAdmin({
    uid: admin.id,
    email: admin.email,
    name: admin.name,
  });
  setCookie(c, ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });
  return c.json({ ok: true, admin: { email: admin.email, name: admin.name } });
});

app.post("/admin/logout", (c) => {
  deleteCookie(c, ADMIN_COOKIE, { path: "/" });
  return c.json({ ok: true });
});

app.get("/admin/me", async (c) => {
  const token = getCookie(c, ADMIN_COOKIE);
  const session = await verifyAdmin(token);
  if (!session) return c.json({ admin: null });
  return c.json({ admin: { email: session.email, name: session.name } });
});

// ---------- Customer auth ------------------------------------------------

const RegisterBody = z.object({
  email: z.string().email().transform((e) => e.toLowerCase().trim()),
  password: z.string().min(6),
  name: z.string().min(2),
  phone: z.string().optional().nullable(),
});

app.post("/auth/register", zValidator("json", RegisterBody), async (c) => {
  const { email, password, name, phone } = c.req.valid("json");
  const existing = db
    .select()
    .from(customers)
    .where(eq(customers.email, email))
    .get();
  if (existing) return c.json({ error: "An account with this email already exists." }, 409);

  const passwordHash = bcrypt.hashSync(password, 10);
  const inserted = db
    .insert(customers)
    .values({ email, passwordHash, name, phone: phone ?? null })
    .returning()
    .get();

  const token = await signCustomer({
    uid: inserted.id,
    email: inserted.email,
    name: inserted.name,
  });
  setCookie(c, CUSTOMER_COOKIE, token, {
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === "production",
  });
  return c.json({
    ok: true,
    customer: { email: inserted.email, name: inserted.name },
  });
});

const LoginCustomerBody = z.object({
  email: z.string().email().transform((e) => e.toLowerCase().trim()),
  password: z.string().min(1),
});

app.post("/auth/login", zValidator("json", LoginCustomerBody), async (c) => {
  const { email, password } = c.req.valid("json");
  const customer = db
    .select()
    .from(customers)
    .where(eq(customers.email, email))
    .get();
  if (!customer) return c.json({ error: "Invalid credentials" }, 401);
  const ok = bcrypt.compareSync(password, customer.passwordHash);
  if (!ok) return c.json({ error: "Invalid credentials" }, 401);

  const token = await signCustomer({
    uid: customer.id,
    email: customer.email,
    name: customer.name,
  });
  setCookie(c, CUSTOMER_COOKIE, token, {
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    secure: process.env.NODE_ENV === "production",
  });
  return c.json({
    ok: true,
    customer: { email: customer.email, name: customer.name },
  });
});

app.post("/auth/logout", (c) => {
  deleteCookie(c, CUSTOMER_COOKIE, { path: "/" });
  return c.json({ ok: true });
});

app.get("/auth/me", async (c) => {
  const token = getCookie(c, CUSTOMER_COOKIE);
  const session = await verifyCustomer(token);
  if (!session) return c.json({ customer: null });
  // hydrate phone from DB
  const row = db
    .select()
    .from(customers)
    .where(eq(customers.id, session.uid))
    .get();
  return c.json({
    customer: row
      ? { email: row.email, name: row.name, phone: row.phone }
      : { email: session.email, name: session.name, phone: null },
  });
});

/** Order history for the logged-in customer */
app.get("/auth/orders", async (c) => {
  const session = await verifyCustomer(getCookie(c, CUSTOMER_COOKIE));
  if (!session) return c.json({ error: "Unauthorized" }, 401);
  const rows = db
    .select()
    .from(orders)
    .where(eq(orders.customerId, session.uid))
    .orderBy(desc(orders.createdAt))
    .all();
  return c.json({ orders: rows });
});

// ---------- Admin guard ---------------------------------------------------

app.use("/admin/*", async (c, next) => {
  // Skip the public admin endpoints handled above
  const path = c.req.path;
  if (
    path === "/api/admin/login" ||
    path === "/api/admin/logout" ||
    path === "/api/admin/me"
  ) {
    return next();
  }
  const token = getCookie(c, ADMIN_COOKIE);
  const session = await verifyAdmin(token);
  if (!session) return c.json({ error: "Unauthorized" }, 401);
  c.set("admin", session);
  await next();
});

// ---------- Admin: dashboard ----------------------------------------------

app.get("/admin/stats", (c) => {
  const allOrders = db.select().from(orders).all();
  const paid = allOrders.filter((o) => o.paymentStatus === "paid");
  const revenuePaise = paid.reduce((sum, o) => sum + o.totalPaise, 0);
  const recent = db
    .select()
    .from(orders)
    .orderBy(desc(orders.createdAt))
    .limit(10)
    .all();

  // Top products from paid orders
  const items = db.select().from(orderItems).all();
  const paidIds = new Set(paid.map((o) => o.id));
  const counts = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const it of items) {
    if (!paidIds.has(it.orderId)) continue;
    const cur = counts.get(it.productSlug) ?? {
      name: it.productName,
      qty: 0,
      revenue: 0,
    };
    cur.qty += it.qty;
    cur.revenue += it.lineTotalPaise;
    counts.set(it.productSlug, cur);
  }
  const top = [...counts.entries()]
    .map(([slug, v]) => ({ slug, ...v }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  return c.json({
    totalOrders: allOrders.length,
    paidOrders: paid.length,
    revenuePaise,
    pending: allOrders.filter((o) => o.paymentStatus === "pending").length,
    activeProducts: db
      .select()
      .from(products)
      .where(eq(products.isActive, true))
      .all().length,
    activeCoupons: db
      .select()
      .from(coupons)
      .where(eq(coupons.isActive, true))
      .all().length,
    recentOrders: recent,
    topProducts: top,
  });
});

// ---------- Admin: products CRUD -----------------------------------------

const ProductInput = z.object({
  name: z.string().min(2),
  slug: z.string().optional(),
  tagline: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  priceInPaise: z.number().int().min(100),
  compareAtPaise: z.number().int().optional().nullable(),
  emoji: z.string().default("🍬"),
  images: z.string().optional().default(""),
  stock: z.number().int().min(0).default(100),
  categoryId: z.number().int().optional().nullable(),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

app.get("/admin/products", (c) => {
  const rows = db.select().from(products).orderBy(desc(products.createdAt)).all();
  return c.json({ products: rows });
});

app.post("/admin/products", zValidator("json", ProductInput), (c) => {
  const data = c.req.valid("json");
  const slug = data.slug?.trim() || slugify(data.name);
  const inserted = db
    .insert(products)
    .values({ ...data, slug, updatedAt: new Date() })
    .returning()
    .get();
  return c.json({ product: inserted });
});

app.put("/admin/products/:id", zValidator("json", ProductInput.partial()), (c) => {
  const id = Number(c.req.param("id"));
  const data = c.req.valid("json");
  const updated = db
    .update(products)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(products.id, id))
    .returning()
    .get();
  return c.json({ product: updated });
});

app.delete("/admin/products/:id", (c) => {
  const id = Number(c.req.param("id"));
  db.delete(products).where(eq(products.id, id)).run();
  return c.json({ ok: true });
});

// ---------- Admin: categories --------------------------------------------

app.get("/admin/categories", (c) => {
  const rows = db.select().from(categories).orderBy(categories.sortOrder).all();
  return c.json({ categories: rows });
});

const CategoryInput = z.object({
  name: z.string().min(2),
  slug: z.string().optional(),
  description: z.string().optional().nullable(),
  image: z.string().optional().nullable(),
  sortOrder: z.number().int().default(0),
});

app.post("/admin/categories", zValidator("json", CategoryInput), (c) => {
  const data = c.req.valid("json");
  const slug = data.slug?.trim() || slugify(data.name);
  const cat = db
    .insert(categories)
    .values({ ...data, slug })
    .returning()
    .get();
  return c.json({ category: cat });
});

app.delete("/admin/categories/:id", (c) => {
  const id = Number(c.req.param("id"));
  db.delete(categories).where(eq(categories.id, id)).run();
  return c.json({ ok: true });
});

// ---------- Admin: coupons -----------------------------------------------

const CouponInput = z.object({
  code: z.string().min(3).transform((v) => v.trim().toUpperCase()),
  description: z.string().optional().nullable(),
  type: z.enum(["percent", "flat", "freeship"]),
  value: z.number().int().min(0).default(0),
  minCartPaise: z.number().int().min(0).default(0),
  maxDiscountPaise: z.number().int().min(0).default(0),
  usageLimit: z.number().int().min(0).default(0),
  startsAt: z.coerce.date().optional().nullable(),
  endsAt: z.coerce.date().optional().nullable(),
  isActive: z.boolean().default(true),
});

app.get("/admin/coupons", (c) => {
  const rows = db.select().from(coupons).orderBy(desc(coupons.createdAt)).all();
  return c.json({ coupons: rows });
});

app.post("/admin/coupons", zValidator("json", CouponInput), (c) => {
  const data = c.req.valid("json");
  const cp = db.insert(coupons).values(data).returning().get();
  return c.json({ coupon: cp });
});

app.put("/admin/coupons/:id", zValidator("json", CouponInput.partial()), (c) => {
  const id = Number(c.req.param("id"));
  const cp = db
    .update(coupons)
    .set(c.req.valid("json"))
    .where(eq(coupons.id, id))
    .returning()
    .get();
  return c.json({ coupon: cp });
});

app.delete("/admin/coupons/:id", (c) => {
  const id = Number(c.req.param("id"));
  db.delete(coupons).where(eq(coupons.id, id)).run();
  return c.json({ ok: true });
});

// ---------- Admin: discounts ---------------------------------------------

const DiscountInput = z.object({
  name: z.string().min(2),
  type: z.enum(["percent", "flat"]),
  value: z.number().int().min(1),
  productIds: z.string().optional().nullable(),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  isActive: z.boolean().default(true),
});

app.get("/admin/discounts", (c) => {
  const rows = db
    .select()
    .from(discounts)
    .orderBy(desc(discounts.createdAt))
    .all();
  return c.json({ discounts: rows });
});

app.post("/admin/discounts", zValidator("json", DiscountInput), (c) => {
  const data = c.req.valid("json");
  const d = db.insert(discounts).values(data).returning().get();
  return c.json({ discount: d });
});

app.put(
  "/admin/discounts/:id",
  zValidator("json", DiscountInput.partial()),
  (c) => {
    const id = Number(c.req.param("id"));
    const d = db
      .update(discounts)
      .set(c.req.valid("json"))
      .where(eq(discounts.id, id))
      .returning()
      .get();
    return c.json({ discount: d });
  }
);

app.delete("/admin/discounts/:id", (c) => {
  const id = Number(c.req.param("id"));
  db.delete(discounts).where(eq(discounts.id, id)).run();
  return c.json({ ok: true });
});

// ---------- Admin: orders -------------------------------------------------

app.get("/admin/orders", (c) => {
  const rows = db.select().from(orders).orderBy(desc(orders.createdAt)).all();
  return c.json({ orders: rows });
});

app.get("/admin/orders/:id", (c) => {
  const id = Number(c.req.param("id"));
  const order = db.select().from(orders).where(eq(orders.id, id)).get();
  if (!order) return c.json({ error: "Not found" }, 404);
  const items = db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, id))
    .all();
  return c.json({ order, items });
});

const OrderUpdate = z.object({
  fulfillmentStatus: z
    .enum(["placed", "confirmed", "shipped", "delivered", "cancelled"])
    .optional(),
  paymentStatus: z
    .enum(["pending", "paid", "failed", "refunded", "cancelled"])
    .optional(),
  notes: z.string().optional(),
  trackingId: z.string().optional().nullable(),
  trackingCarrier: z.string().optional().nullable(),
  trackingLink: z.string().optional().nullable(),
});

app.put("/admin/orders/:id", zValidator("json", OrderUpdate), (c) => {
  const id = Number(c.req.param("id"));
  const data = c.req.valid("json");
  const updated = db
    .update(orders)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(orders.id, id))
    .returning()
    .get();

  // Send shipping notification when status changes to shipped
  if (data.fulfillmentStatus === "shipped") {
    const items = db.select().from(orderItems).where(eq(orderItems.orderId, id)).all();
    sendShippingNotification({
      orderNumber: updated.orderNumber,
      customerName: updated.customerName,
      customerEmail: updated.customerEmail,
      items: items.map((i) => ({ productName: i.productName, qty: i.qty, lineTotalPaise: i.lineTotalPaise, emoji: i.emoji })),
      subtotalPaise: updated.subtotalPaise,
      discountPaise: updated.discountPaise,
      shippingPaise: updated.shippingPaise,
      totalPaise: updated.totalPaise,
      trackingId: updated.trackingId,
      trackingCarrier: updated.trackingCarrier,
      trackingLink: updated.trackingLink,
    }).catch((e) => console.error("Shipping email failed:", e.message));
  }

  return c.json({ order: updated });
});

// ---------- Reviews (public) ----------------------------------------------

app.get("/products/:slug/reviews", (c) => {
  const slug = c.req.param("slug");
  const product = db
    .select()
    .from(products)
    .where(eq(products.slug, slug))
    .get();
  if (!product) return c.json({ reviews: [], summary: { count: 0, average: 0 } });
  const list = db
    .select()
    .from(reviews)
    .where(and(eq(reviews.productId, product.id), eq(reviews.isApproved, true)))
    .orderBy(desc(reviews.createdAt))
    .all();
  const count = list.length;
  const average =
    count > 0 ? list.reduce((s, r) => s + r.rating, 0) / count : 0;
  return c.json({ reviews: list, summary: { count, average } });
});

const ReviewBody = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().max(120).optional().nullable(),
  body: z.string().min(5).max(2000),
});

app.post(
  "/products/:slug/reviews",
  zValidator("json", ReviewBody),
  async (c) => {
    const slug = c.req.param("slug");
    const session = await verifyCustomer(getCookie(c, CUSTOMER_COOKIE));
    if (!session)
      return c.json({ error: "Please sign in to write a review." }, 401);

    const product = db
      .select()
      .from(products)
      .where(eq(products.slug, slug))
      .get();
    if (!product) return c.json({ error: "Product not found" }, 404);

    // One review per customer per product — update existing if it's there.
    const existing = db
      .select()
      .from(reviews)
      .where(
        and(
          eq(reviews.productId, product.id),
          eq(reviews.customerId, session.uid)
        )
      )
      .get();

    const data = c.req.valid("json");
    if (existing) {
      const updated = db
        .update(reviews)
        .set({
          rating: data.rating,
          title: data.title ?? null,
          body: data.body,
        })
        .where(eq(reviews.id, existing.id))
        .returning()
        .get();
      return c.json({ review: updated, updated: true });
    }

    const inserted = db
      .insert(reviews)
      .values({
        productId: product.id,
        customerId: session.uid,
        customerName: session.name,
        rating: data.rating,
        title: data.title ?? null,
        body: data.body,
        isApproved: true,
      })
      .returning()
      .get();
    return c.json({ review: inserted });
  }
);

// ---------- Admin: image upload (Cloudflare R2) --------------------------

app.post("/admin/upload", async (c) => {
  if (!isR2Configured()) {
    return c.json(
      {
        error:
          "Cloudflare R2 is not configured. Set R2_* env vars in .env.local.",
      },
      503
    );
  }
  let form: FormData;
  try {
    form = await c.req.formData();
  } catch {
    return c.json({ error: "Expected multipart/form-data" }, 400);
  }
  const file = form.get("file");
  if (!(file instanceof File)) {
    return c.json({ error: "No file in 'file' field" }, 400);
  }
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await uploadImageToR2(
      buffer,
      file.type || "application/octet-stream",
      file.name
    );
    return c.json(result);
  } catch (err) {
    return c.json({ error: (err as Error).message }, 400);
  }
});

// ---------- Admin: reviews moderation ------------------------------------

app.get("/admin/reviews", (c) => {
  const url = new URL(c.req.url);
  const status = url.searchParams.get("status"); // "pending" | "approved" | undefined
  const all = db
    .select({
      id: reviews.id,
      productId: reviews.productId,
      productName: products.name,
      productSlug: products.slug,
      customerId: reviews.customerId,
      customerName: reviews.customerName,
      rating: reviews.rating,
      title: reviews.title,
      body: reviews.body,
      isApproved: reviews.isApproved,
      createdAt: reviews.createdAt,
    })
    .from(reviews)
    .leftJoin(products, eq(reviews.productId, products.id))
    .orderBy(desc(reviews.createdAt))
    .all();
  const filtered =
    status === "pending"
      ? all.filter((r) => !r.isApproved)
      : status === "approved"
      ? all.filter((r) => r.isApproved)
      : all;
  return c.json({ reviews: filtered });
});

app.put("/admin/reviews/:id", async (c) => {
  const id = Number(c.req.param("id"));
  const body = (await c.req.json().catch(() => ({}))) as {
    isApproved?: boolean;
  };
  if (typeof body.isApproved !== "boolean")
    return c.json({ error: "isApproved boolean required" }, 400);
  const updated = db
    .update(reviews)
    .set({ isApproved: body.isApproved })
    .where(eq(reviews.id, id))
    .returning()
    .get();
  return c.json({ review: updated });
});

app.delete("/admin/reviews/:id", (c) => {
  const id = Number(c.req.param("id"));
  db.delete(reviews).where(eq(reviews.id, id)).run();
  return c.json({ ok: true });
});

// ---------- helpers -------------------------------------------------------

function getActiveDiscounts(now = new Date()): Discount[] {
  const all = db.select().from(discounts).all();
  return all.filter(
    (d) => d.isActive && d.startsAt <= now && d.endsAt >= now
  );
}

function unitDiscountPaise(p: Product, ds: Discount[]) {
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

async function priceCartFromInputs(
  items: { productId: number; qty: number }[],
  couponCode?: string | null
) {
  const ids = items.map((i) => i.productId);
  const dbProducts =
    ids.length > 0
      ? db.select().from(products).where(inArray(products.id, ids)).all()
      : [];
  const productsById = new Map(dbProducts.map((p) => [p.id, p]));
  const allDiscounts = getActiveDiscounts();

  let coupon: Coupon | null = null;
  if (couponCode) {
    coupon =
      db
        .select()
        .from(coupons)
        .where(eq(coupons.code, couponCode.toUpperCase()))
        .get() ?? null;
  }

  return priceCart({
    items,
    productsById,
    discounts: allDiscounts,
    coupon,
  });
}

let _rzp: Razorpay | null = null;
function getRazorpay(): Razorpay | null {
  if (_rzp) return _rzp;
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (
    !key_id ||
    !key_secret ||
    key_id.includes("xxxxxx") ||
    key_secret.includes("xxxxxx")
  ) {
    return null;
  }
  _rzp = new Razorpay({ key_id, key_secret });
  return _rzp;
}
