import { PolicyShell } from "@/components/site/policy-shell";
import { siteConfig } from "@/lib/site-config";

export const metadata = {
  title: `Terms & conditions — ${siteConfig.name}`,
};

export default function TermsPage() {
  return (
    <PolicyShell
      title="Terms & conditions"
      intro={`The basics of ordering from ${siteConfig.name}.`}
      lastUpdated={siteConfig.privacy.lastUpdated}
    >
      <h2>Who we are</h2>
      <p>
        This website is operated by <strong>{siteConfig.legalName}</strong>.
        By placing an order, you agree to the terms below.
      </p>

      <h2>Pricing & taxes</h2>
      <p>
        All prices are in <strong>{siteConfig.payments.currency}</strong> and
        include applicable GST. Prices may change at any time, but the price
        you see at checkout is the price you pay.
      </p>

      <h2>Order acceptance</h2>
      <p>
        Placing an order is an offer to buy. We may decline or cancel an order
        before dispatch — for example, if a product is out of stock, the
        delivery address is unserviceable, or we suspect fraud. In those cases,
        we'll refund any amount you've paid.
      </p>

      <h2>Coupons & discounts</h2>
      <ul>
        <li>Coupons cannot be combined unless explicitly stated.</li>
        <li>Coupons may have a minimum cart value or usage limit.</li>
        <li>
          We reserve the right to disable a coupon at any time if it is being
          abused.
        </li>
      </ul>

      <h2>Shipping & returns</h2>
      <p>
        See our <a href="/policies/shipping">Shipping policy</a> and{" "}
        <a href="/policies/refund">Refund &amp; cancellation policy</a>.
      </p>

      <h2>Limitation of liability</h2>
      <p>
        Our liability for any single order is limited to the value of that
        order. We are not liable for indirect or consequential losses (for
        example, missed gifting occasions due to courier delays).
      </p>

      <h2>Governing law</h2>
      <p>
        These terms are governed by the laws of India. Any disputes are
        subject to the exclusive jurisdiction of the courts of{" "}
        <strong>{siteConfig.address.city}, {siteConfig.address.state}</strong>.
      </p>

      <h2>Questions</h2>
      <p>
        Anything unclear? Email{" "}
        <a href={`mailto:${siteConfig.contact.email}`}>
          {siteConfig.contact.email}
        </a>{" "}
        and we'll be happy to explain.
      </p>
    </PolicyShell>
  );
}
