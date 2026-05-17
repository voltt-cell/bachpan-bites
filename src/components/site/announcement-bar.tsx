import { siteConfig } from "@/lib/site-config";

const PHRASES = [
  "🍬 Free shipping over ₹999",
  "✨ Brand new: Khatori Khatta is back in stock",
  "🎁 Use BACHPAN10 for 10% off",
  `📦 Delivered in ${siteConfig.shipping.deliveryDays}, all-India`,
  "💌 Made with maximum nostalgia",
  "🍭 Aaj kuch toofani karte hain",
];

export function AnnouncementBar() {
  // Render the list twice so the marquee loops seamlessly.
  const items = [...PHRASES, ...PHRASES];
  return (
    <div className="bb-gradient text-primary-foreground text-xs font-semibold overflow-hidden border-b-2 border-foreground/15">
      <div className="flex bb-marquee whitespace-nowrap py-2">
        {items.map((p, i) => (
          <span key={i} className="px-6 inline-flex items-center gap-2">
            {p}
            <span className="text-white/70">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
