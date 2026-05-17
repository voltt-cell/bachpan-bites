/**
 * Bachpan Bites — site configuration.
 *
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║  All replaceable business details live here.                     ║
 * ║  Edit the values in this file when you go live — every page      ║
 * ║  (contact, policies, footer, track-order, etc.) reads from it.   ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

export const siteConfig = {
  /* ─── Brand ──────────────────────────────────────────────────── */
  name: "Bachpan Bites",
  tagline: "A little something from your childhood, delivered to your door.",
  legalName: "Bachpan Bites Pvt. Ltd.",
  /** Year the business was registered (used in policies & footer copyright) */
  foundedYear: 2024,

  /* ─── Contact ────────────────────────────────────────────────── */
  contact: {
    email: "hello@bachpanbites.in",
    supportEmail: "support@bachpanbites.in",
    phone: "+91 99999 99999",
    /** International format for `tel:` and `wa.me/` links — digits only */
    phoneIntl: "919999999999",
    whatsappMessage: "Hi! I have a question about my Bachpan Bites order.",
    /** Hours customers can reach support */
    hours: "Mon–Sat, 10:00 AM – 7:00 PM IST",
  },

  /* ─── Address (registered office) ────────────────────────────── */
  address: {
    line1: "12, Memory Lane",
    line2: "Sector 90s",
    city: "Mumbai",
    state: "Maharashtra",
    pincode: "400001",
    country: "India",
  },

  /* ─── Social ─────────────────────────────────────────────────── */
  social: {
    instagram: "https://instagram.com/bachpanbites",
    instagramHandle: "@bachpanbites",
    facebook: "https://facebook.com/bachpanbites",
    twitter: "https://twitter.com/bachpanbites",
  },

  /* ─── Shipping ───────────────────────────────────────────────── */
  shipping: {
    /** Free shipping threshold in rupees (matches lib/pricing.ts) */
    freeAbove: 999,
    /** Default flat shipping rate in rupees (when below the threshold) */
    flatRate: 49,
    /** Typical delivery promise */
    deliveryDays: "3–4 working days",
    /** Cut-off time for same-day dispatch */
    dispatchCutoff: "2:00 PM IST",
    /** Where we ship to */
    coverage: "All-India",
    /** Whether we ship internationally */
    international: false,
  },

  /* ─── Returns / Refunds ──────────────────────────────────────── */
  returns: {
    /** How long after delivery a customer can request a refund (days) */
    windowDays: 7,
    /** How long refunds take to reach the customer */
    refundDays: "5–7 business days",
    /**
     * Brief, plain-English bullet points listed on the policy page.
     * Edit this array to change the policy itself.
     */
    bullets: [
      "We do not accept returns on opened or partially-consumed food items, for hygiene and food-safety reasons.",
      "If your order arrives damaged, expired, or with the wrong items, contact us within 7 days of delivery with a photo of the issue.",
      "Approved refunds are issued to the original payment method within 5–7 business days.",
      "Cancellations are accepted free of charge until your order has been dispatched.",
      "Once dispatched, an order cannot be cancelled but may be eligible for a return on the grounds above.",
    ],
  },

  /* ─── Order tracking ─────────────────────────────────────────── */
  tracking: {
    /** Carrier / aggregator name shown to the user */
    carrierName: "Shipmozo",
    /**
     * URL template for the carrier's tracking page.
     * `{tracking}` is replaced with the tracking number.
     */
    urlTemplate: "https://panel.shipmozo.com/track-order/{tracking}",
    /** Public help text */
    note: "Your tracking number is emailed to you once your order is dispatched (usually within 24 hours of placing the order).",
  },

  /* ─── Payments ───────────────────────────────────────────────── */
  payments: {
    methods: ["UPI", "Cards", "Netbanking", "Wallets"],
    processor: "Razorpay",
    currency: "INR",
  },

  /* ─── Privacy / legal ────────────────────────────────────────── */
  privacy: {
    /** Contact for privacy questions / data deletion requests */
    dpoEmail: "privacy@bachpanbites.in",
    /** Date of last update — bump when you edit the policy text */
    lastUpdated: "1 May 2026",
  },
} as const;

export type SiteConfig = typeof siteConfig;

/* ─── Helpers ──────────────────────────────────────────────────── */

/** Build the live tracking URL for a given tracking ID. */
export function buildTrackingUrl(trackingNumber: string): string {
  return siteConfig.tracking.urlTemplate.replace(
    "{tracking}",
    encodeURIComponent(trackingNumber.trim())
  );
}

/** WhatsApp click-to-chat link with the configured pre-filled message. */
export function whatsappUrl(message?: string): string {
  const text = encodeURIComponent(message ?? siteConfig.contact.whatsappMessage);
  return `https://wa.me/${siteConfig.contact.phoneIntl}?text=${text}`;
}

/** Render the full address as a single line. */
export function fullAddress(): string {
  const a = siteConfig.address;
  return [a.line1, a.line2, a.city, `${a.state} ${a.pincode}`, a.country]
    .filter(Boolean)
    .join(", ");
}
