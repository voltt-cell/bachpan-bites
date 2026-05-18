/**
 * Lightweight schema bootstrap (no drizzle-kit migrations needed for first run).
 * Idempotent: only creates tables / indexes if they don't exist.
 *
 * For production you'd swap this with proper drizzle-kit migrations.
 */
import Database from "better-sqlite3";

export function bootstrapSchema(dbFile: string) {
  const db = new Database(dbFile);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      image TEXT,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
    CREATE UNIQUE INDEX IF NOT EXISTS categories_slug_idx ON categories(slug);

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL,
      name TEXT NOT NULL,
      tagline TEXT,
      description TEXT,
      price_in_paise INTEGER NOT NULL,
      compare_at_paise INTEGER,
      images TEXT NOT NULL DEFAULT '',
      emoji TEXT NOT NULL DEFAULT '🍬',
      stock INTEGER NOT NULL DEFAULT 100,
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
    CREATE UNIQUE INDEX IF NOT EXISTS products_slug_idx ON products(slug);
    CREATE INDEX IF NOT EXISTS products_category_idx ON products(category_id);
    CREATE INDEX IF NOT EXISTS products_featured_idx ON products(is_featured);

    CREATE TABLE IF NOT EXISTS discounts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      value INTEGER NOT NULL,
      product_ids TEXT,
      starts_at INTEGER NOT NULL,
      ends_at INTEGER NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT NOT NULL,
      description TEXT,
      type TEXT NOT NULL,
      value INTEGER NOT NULL DEFAULT 0,
      min_cart_paise INTEGER NOT NULL DEFAULT 0,
      max_discount_paise INTEGER NOT NULL DEFAULT 0,
      usage_limit INTEGER NOT NULL DEFAULT 0,
      used_count INTEGER NOT NULL DEFAULT 0,
      starts_at INTEGER,
      ends_at INTEGER,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
    CREATE UNIQUE INDEX IF NOT EXISTS coupons_code_idx ON coupons(code);

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      address_line1 TEXT NOT NULL,
      address_line2 TEXT,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      country TEXT NOT NULL DEFAULT 'India',
      subtotal_paise INTEGER NOT NULL,
      discount_paise INTEGER NOT NULL DEFAULT 0,
      coupon_paise INTEGER NOT NULL DEFAULT 0,
      shipping_paise INTEGER NOT NULL DEFAULT 0,
      total_paise INTEGER NOT NULL,
      coupon_code TEXT,
      payment_status TEXT NOT NULL DEFAULT 'pending',
      fulfillment_status TEXT NOT NULL DEFAULT 'placed',
      payment_method TEXT NOT NULL DEFAULT 'razorpay',
      razorpay_order_id TEXT,
      razorpay_payment_id TEXT,
      razorpay_signature TEXT,
      notes TEXT,
      created_at INTEGER NOT NULL DEFAULT (unixepoch()),
      updated_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
    CREATE UNIQUE INDEX IF NOT EXISTS orders_number_idx ON orders(order_number);
    CREATE INDEX IF NOT EXISTS orders_payment_status_idx ON orders(payment_status);

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE SET NULL,
      product_name TEXT NOT NULL,
      product_slug TEXT NOT NULL,
      unit_price_paise INTEGER NOT NULL,
      unit_discount_paise INTEGER NOT NULL DEFAULT 0,
      qty INTEGER NOT NULL,
      line_total_paise INTEGER NOT NULL,
      emoji TEXT
    );
    CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items(order_id);

    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT 'Admin',
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
    CREATE UNIQUE INDEX IF NOT EXISTS admin_users_email_idx ON admin_users(email);

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
    CREATE UNIQUE INDEX IF NOT EXISTS customers_email_idx ON customers(email);

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      customer_id INTEGER REFERENCES customers(id) ON DELETE SET NULL,
      customer_name TEXT NOT NULL,
      rating INTEGER NOT NULL,
      title TEXT,
      body TEXT NOT NULL,
      is_approved INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL DEFAULT (unixepoch())
    );
    CREATE INDEX IF NOT EXISTS reviews_product_idx ON reviews(product_id);
  `);

  // Idempotent migration: add customer_id column to orders if missing
  const cols = db
    .prepare("PRAGMA table_info(orders)")
    .all() as Array<{ name: string }>;
  if (!cols.some((c) => c.name === "customer_id")) {
    db.exec(`ALTER TABLE orders ADD COLUMN customer_id INTEGER`);
  }
  if (!cols.some((c) => c.name === "tracking_id")) {
    db.exec(`ALTER TABLE orders ADD COLUMN tracking_id TEXT`);
  }
  if (!cols.some((c) => c.name === "tracking_carrier")) {
    db.exec(`ALTER TABLE orders ADD COLUMN tracking_carrier TEXT`);
  }
  if (!cols.some((c) => c.name === "tracking_link")) {
    db.exec(`ALTER TABLE orders ADD COLUMN tracking_link TEXT`);
  }

  db.close();
}
