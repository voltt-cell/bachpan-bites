// Use Node's built-in env-file loader (Node 20.6+).
(process as unknown as { loadEnvFile?: (p: string) => void }).loadEnvFile?.(
  ".env.local"
);

import { db } from "./client";
import {
  adminUsers,
  categories,
  coupons,
  discounts,
  products,
} from "./schema";
import bcrypt from "bcryptjs";
import { bootstrapSchema } from "./bootstrap";

const dbFile = (process.env.DATABASE_URL ?? "file:./local.db").replace(
  /^file:/,
  ""
);
bootstrapSchema(dbFile);

const days = (n: number) => n * 24 * 60 * 60 * 1000;

async function main() {
  console.log("Seeding…");

  // Wipe (idempotent re-seed)
  db.delete(coupons).run();
  db.delete(discounts).run();
  db.delete(products).run();
  db.delete(categories).run();
  db.delete(adminUsers).run();

  // Categories
  const cats = db
    .insert(categories)
    .values([
      {
        slug: "candies",
        name: "Candies & Toffees",
        description: "Tangy, fizzy, sweet — every bite is a memory.",
        sortOrder: 1,
      },
      {
        slug: "chips-puffs",
        name: "Chips & Puffs",
        description: "Crunchy classics from the corner shop.",
        sortOrder: 2,
      },
      {
        slug: "biscuits",
        name: "Biscuits & Wafers",
        description: "Tea-time legends.",
        sortOrder: 3,
      },
      {
        slug: "ice-pops",
        name: "Ice Pops & Sodas",
        description: "Cool down, 90s style.",
        sortOrder: 4,
      },
    ])
    .returning()
    .all();

  const byCat = (slug: string) =>
    cats.find((c) => c.slug === slug)?.id ?? null;

  // Products — inspired by bachpankapyaar.shop
  db.insert(products)
    .values([
      {
        slug: "khatori-khatta",
        name: "Khatori Khatta",
        tagline: "Iconic khatta-meetha — straight from school days.",
        description:
          "That unmistakable tangy-sweet powder candy that every 90s kid traded at recess. Pop one and you're back in your school courtyard.",
        priceInPaise: 4900,
        compareAtPaise: 7000,
        emoji: "🍋",
        stock: 200,
        categoryId: byCat("candies"),
        isFeatured: true,
      },
      {
        slug: "magic-pops",
        name: "Magic Pops",
        tagline: "The candy that crackles on your tongue.",
        description:
          "A tangy, fizzy explosion of fun. Drop a few in your mouth and listen to the magic.",
        priceInPaise: 5900,
        compareAtPaise: 8000,
        emoji: "✨",
        stock: 150,
        categoryId: byCat("candies"),
        isFeatured: true,
      },
      {
        slug: "poppins",
        name: "Poppins Fruit Roll",
        tagline: "A rainbow in every roll.",
        description:
          "Bite-sized fruit candies — sharing optional, smiling guaranteed.",
        priceInPaise: 3000,
        emoji: "🌈",
        stock: 300,
        categoryId: byCat("candies"),
        isFeatured: true,
      },
      {
        slug: "kaala-jadoo",
        name: "Kaala Jadoo",
        tagline: "A sharp tang you won't forget.",
        description:
          "The black candy that turned your tongue blue and your day around.",
        priceInPaise: 2500,
        emoji: "🖤",
        stock: 250,
        categoryId: byCat("candies"),
        isFeatured: true,
      },
      {
        slug: "coffy-bite",
        name: "Coffy Bite",
        tagline: "Aaj kuch toofani karte hain.",
        description:
          "Rich, smooth coffee toffee that melts slowly into pure nostalgia.",
        priceInPaise: 4000,
        compareAtPaise: 5000,
        emoji: "☕",
        stock: 180,
        categoryId: byCat("candies"),
        isFeatured: true,
      },
      {
        slug: "fatafat",
        name: "Fatafat Digestive",
        tagline: "Tikha-meetha-tangy — all in one.",
        description:
          "A pinch of tangy-spicy joy. The lunchbox legend that ruled every 90s tiffin.",
        priceInPaise: 2000,
        emoji: "🌶️",
        stock: 400,
        categoryId: byCat("candies"),
        isFeatured: true,
      },
      {
        slug: "kurkure-classic",
        name: "Kurkure Masala Munch",
        tagline: "Crunchy, masaledar memories.",
        description:
          "The OG namkeen that turned tea-time into TV-time.",
        priceInPaise: 2000,
        emoji: "🌽",
        stock: 220,
        categoryId: byCat("chips-puffs"),
      },
      {
        slug: "uncle-chips",
        name: "Uncle Chips",
        tagline: "Bole mere lips, I love Uncle Chips.",
        description: "Plain salted, crunchy as ever, exactly how you remember.",
        priceInPaise: 3000,
        emoji: "🥔",
        stock: 160,
        categoryId: byCat("chips-puffs"),
      },
      {
        slug: "cheetos-puffs",
        name: "Cheese Balls",
        tagline: "Orange fingers, happy face.",
        description: "Hollow puffed balls of cheesy delight.",
        priceInPaise: 2500,
        emoji: "🧀",
        stock: 200,
        categoryId: byCat("chips-puffs"),
      },
      {
        slug: "parle-g",
        name: "Parle-G Original",
        tagline: "G maane Genius. G maane Glucose.",
        description: "The biscuit that raised a nation. Goes with every chai.",
        priceInPaise: 1500,
        emoji: "🍪",
        stock: 500,
        categoryId: byCat("biscuits"),
        isFeatured: true,
      },
      {
        slug: "monaco-salted",
        name: "Monaco Salted",
        tagline: "Light, salty, life-saving at 4pm.",
        description: "Crisp salted biscuits — the sophisticated 90s snack.",
        priceInPaise: 2000,
        emoji: "🍘",
        stock: 250,
        categoryId: byCat("biscuits"),
      },
      {
        slug: "rola-cola",
        name: "Rola Cola",
        tagline: "Cola in candy form.",
        description: "The cola-flavoured stick candy nobody could resist.",
        priceInPaise: 1500,
        emoji: "🥤",
        stock: 350,
        categoryId: byCat("ice-pops"),
      },
      {
        slug: "pepsi-stick",
        name: "Pepsi Ice Stick",
        tagline: "5 rupaye ki shaan.",
        description: "Frozen sugar-water in a plastic tube — pure street magic.",
        priceInPaise: 1000,
        emoji: "🧊",
        stock: 400,
        categoryId: byCat("ice-pops"),
      },
      {
        slug: "phantom-cigarette",
        name: "Phantom Sweet Sticks",
        tagline: "We were all detectives once.",
        description:
          "The mint-flavoured sugar sticks that made every 90s kid feel cool.",
        priceInPaise: 3500,
        emoji: "🎩",
        stock: 220,
        categoryId: byCat("candies"),
      },
      {
        slug: "alpenliebe",
        name: "Alpenliebe Original",
        tagline: "Lage raho.",
        description: "Smooth, creamy caramel candy — childhood in a wrapper.",
        priceInPaise: 3000,
        emoji: "🍯",
        stock: 280,
        categoryId: byCat("candies"),
      },
    ])
    .run();

  // Sample seasonal discount: 15% off everything for the next 14 days
  const now = new Date();
  db.insert(discounts)
    .values([
      {
        name: "Summer Nostalgia Sale — 15% off everything",
        type: "percent",
        value: 15,
        productIds: null,
        startsAt: new Date(now.getTime() - days(1)),
        endsAt: new Date(now.getTime() + days(14)),
        isActive: true,
      },
    ])
    .run();

  // Sample coupons
  db.insert(coupons)
    .values([
      {
        code: "BACHPAN10",
        description: "Flat 10% off (min cart ₹299)",
        type: "percent",
        value: 10,
        minCartPaise: 29900,
        maxDiscountPaise: 15000,
        usageLimit: 0,
        isActive: true,
      },
      {
        code: "FREESHIP",
        description: "Free shipping on orders above ₹499",
        type: "freeship",
        value: 0,
        minCartPaise: 49900,
        isActive: true,
      },
      {
        code: "FLAT50",
        description: "₹50 off on orders above ₹499",
        type: "flat",
        value: 5000,
        minCartPaise: 49900,
        isActive: true,
      },
    ])
    .run();

  // Admin user
  const email = process.env.ADMIN_EMAIL ?? "admin@bachpanbites.in";
  const password = process.env.ADMIN_PASSWORD ?? "admin12345";
  const passwordHash = bcrypt.hashSync(password, 10);
  db.insert(adminUsers)
    .values({ email, passwordHash, name: "Bachpan Admin" })
    .run();

  console.log("✓ Seeded.");
  console.log(`  Admin login: ${email} / ${password}`);
  console.log("  Coupons:     BACHPAN10, FREESHIP, FLAT50");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
