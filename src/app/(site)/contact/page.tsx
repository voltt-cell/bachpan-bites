import {
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { siteConfig, whatsappUrl, fullAddress } from "@/lib/site-config";

export const metadata = {
  title: `Contact — ${siteConfig.name}`,
  description: `Get in touch with ${siteConfig.name}. Email, phone, WhatsApp and address.`,
};

export default function ContactPage() {
  const c = siteConfig.contact;
  return (
    <div className="container py-14 max-w-5xl">
      <div className="text-center mb-12">
        <h1 className="font-display text-4xl md:text-5xl font-black">
          Talk to us
        </h1>
        <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
          Order question, bulk enquiry, or just want to share a memory?
          We'd love to hear from you.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-5">
        <ContactCard
          icon={<Mail className="h-5 w-5" />}
          title="Email"
          subtitle="We reply within one business day"
          value={c.email}
          href={`mailto:${c.email}`}
          ctaLabel="Send email"
        />
        <ContactCard
          icon={<MessageCircle className="h-5 w-5" />}
          title="WhatsApp"
          subtitle="Quickest way to reach us"
          value={c.phone}
          href={whatsappUrl()}
          ctaLabel="Chat on WhatsApp"
          accent="bg-emerald-500"
        />
        <ContactCard
          icon={<Phone className="h-5 w-5" />}
          title="Phone"
          subtitle={c.hours}
          value={c.phone}
          href={`tel:${c.phoneIntl}`}
          ctaLabel="Call now"
        />
        <ContactCard
          icon={<Instagram className="h-5 w-5" />}
          title="Instagram"
          subtitle="DM us for the latest restocks"
          value={siteConfig.social.instagramHandle}
          href={siteConfig.social.instagram}
          ctaLabel="Open Instagram"
          accent="bg-rose-500"
        />
      </div>

      <div className="mt-10 grid md:grid-cols-2 gap-5">
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-2 font-semibold mb-2">
            <MapPin className="h-4 w-4 text-primary" />
            Address
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {fullAddress()}
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-center gap-2 font-semibold mb-2">
            <Clock className="h-4 w-4 text-primary" />
            Support hours
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">
            {c.hours}
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Outside these hours, drop us an email — we'll get back as soon as
            we're back at our desks.
          </p>
        </div>
      </div>
    </div>
  );
}

function ContactCard({
  icon,
  title,
  subtitle,
  value,
  href,
  ctaLabel,
  accent = "bg-primary",
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  value: string;
  href: string;
  ctaLabel: string;
  accent?: string;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6 flex flex-col">
      <div className="flex items-start gap-3 mb-4">
        <span
          className={`${accent} inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-sm`}
        >
          {icon}
        </span>
        <div>
          <h3 className="font-display font-bold text-lg leading-tight">
            {title}
          </h3>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
      </div>
      <p className="text-foreground font-medium break-all">{value}</p>
      <div className="mt-4">
        <Button asChild variant="outline" size="sm">
          <a
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
          >
            {ctaLabel}
          </a>
        </Button>
      </div>
    </div>
  );
}
