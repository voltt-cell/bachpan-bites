import Link from "next/link";
import { Sparkles, Instagram, Mail, Phone } from "lucide-react";
import { siteConfig, whatsappUrl } from "@/lib/site-config";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-border/60 bg-card/60">
      <div className="container py-12 grid gap-10 md:grid-cols-4">
        <div>
          <Link
            href="/"
            className="flex items-center gap-2 font-display font-bold text-xl mb-3"
          >
            <span className="bb-gradient inline-flex h-8 w-8 items-center justify-center rounded-full text-white">
              <Sparkles className="h-4 w-4" />
            </span>
            {siteConfig.name}
          </Link>
          <p className="text-sm text-muted-foreground max-w-xs">
            {siteConfig.tagline}
          </p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Shop</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/shop">All snacks</Link>
            </li>
            <li>
              <Link href="/categories">Categories</Link>
            </li>
            <li>
              <Link href="/shop?featured=true">Bestsellers</Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Support</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <Link href="/contact">Contact us</Link>
            </li>
            <li>
              <Link href="/track-order">Track order</Link>
            </li>
            <li>
              <Link href="/policies/shipping">Shipping policy</Link>
            </li>
            <li>
              <Link href="/policies/refund">Refunds & cancellations</Link>
            </li>
            <li>
              <Link href="/policies/privacy">Privacy policy</Link>
            </li>
            <li>
              <Link href="/policies/terms">Terms & conditions</Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Get in touch</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>
              <a
                href={`tel:${siteConfig.contact.phoneIntl}`}
                className="flex items-center gap-2 hover:text-foreground"
              >
                <Phone className="h-4 w-4" /> {siteConfig.contact.phone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="flex items-center gap-2 hover:text-foreground"
              >
                <Mail className="h-4 w-4" /> {siteConfig.contact.email}
              </a>
            </li>
            <li>
              <a
                href={siteConfig.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-foreground"
              >
                <Instagram className="h-4 w-4" />{" "}
                {siteConfig.social.instagramHandle}
              </a>
            </li>
            <li>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 hover:underline"
              >
                Chat on WhatsApp →
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60">
        <div className="container py-4 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-2">
          <p>
            © {new Date().getFullYear()} {siteConfig.legalName}. Made with ❤️ in{" "}
            {siteConfig.address.country}.
          </p>
          <p>Pay securely with {siteConfig.payments.methods.join(" • ")}.</p>
        </div>
      </div>
    </footer>
  );
}
