import { PolicyShell } from "@/components/site/policy-shell";
import { siteConfig } from "@/lib/site-config";

export const metadata = {
  title: `Shipping policy — ${siteConfig.name}`,
};

export default function ShippingPolicyPage() {
  const s = siteConfig.shipping;
  return (
    <PolicyShell
      title="Shipping policy"
      intro={`How we get your snacks to your door across ${s.coverage}.`}
      lastUpdated={siteConfig.privacy.lastUpdated}
    >
      <h2>Where we ship</h2>
      <p>
        We currently ship across <strong>{s.coverage}</strong>.{" "}
        {s.international
          ? "International shipping is also available — contact us for a quote."
          : "We do not ship internationally yet — but stay tuned."}
      </p>

      <h2>Delivery time</h2>
      <p>
        Most orders are delivered within <strong>{s.deliveryDays}</strong> from
        the date of dispatch. Delivery to remote pincodes may take a couple of
        extra days.
      </p>

      <h2>Dispatch</h2>
      <p>
        Orders placed before <strong>{s.dispatchCutoff}</strong> on a working
        day are usually dispatched the same day. Orders after the cut-off, or
        on Sundays and public holidays, ship the next working day.
      </p>

      <h2>Shipping charges</h2>
      <ul>
        <li>
          <strong>Free shipping</strong> on orders over{" "}
          <strong>₹{s.freeAbove}</strong>.
        </li>
        <li>
          A flat fee of <strong>₹{s.flatRate}</strong> applies on orders below
          this amount.
        </li>
        <li>The exact shipping fee is shown on the cart and checkout pages.</li>
      </ul>

      <h2>Tracking your order</h2>
      <p>
        {siteConfig.tracking.note} You can also enter your tracking number on
        our <a href="/track-order">track order</a> page at any time.
      </p>

      <h2>Issues with delivery</h2>
      <p>
        If your order is delayed or you don't receive a tracking link within
        48 hours of placing the order, please email us at{" "}
        <a href={`mailto:${siteConfig.contact.supportEmail}`}>
          {siteConfig.contact.supportEmail}
        </a>{" "}
        with your order number and we'll sort it out.
      </p>
    </PolicyShell>
  );
}
