import { PolicyShell } from "@/components/site/policy-shell";
import { siteConfig } from "@/lib/site-config";

export const metadata = {
  title: `Refund & cancellation policy — ${siteConfig.name}`,
};

export default function RefundPolicyPage() {
  const r = siteConfig.returns;
  return (
    <PolicyShell
      title="Refund & cancellation policy"
      intro="A fair, simple policy for the rare times something goes wrong."
      lastUpdated={siteConfig.privacy.lastUpdated}
    >
      <h2>The short version</h2>
      <ul>
        {r.bullets.map((bullet, i) => (
          <li key={i}>{bullet}</li>
        ))}
      </ul>

      <h2>Eligibility window</h2>
      <p>
        You have <strong>{r.windowDays} days</strong> from the day your order
        is delivered to raise a refund request. Beyond this window, we are
        unfortunately unable to process a refund.
      </p>

      <h2>How to raise a request</h2>
      <p>To request a refund or cancellation, please email us at{" "}
        <a href={`mailto:${siteConfig.contact.supportEmail}`}>
          {siteConfig.contact.supportEmail}
        </a>{" "}
        with the following details:
      </p>
      <ul>
        <li>Your order number (e.g. <strong>BB-XXXXXX</strong>)</li>
        <li>A short description of the issue</li>
        <li>Photos of the product / packaging if it was damaged or wrong</li>
      </ul>

      <h2>Refund timeline</h2>
      <p>
        Once your refund is approved, the amount is credited back to your
        original payment method within{" "}
        <strong>{r.refundDays}</strong>. The exact timing depends on your bank
        or UPI provider.
      </p>

      <h2>Cancellations</h2>
      <p>
        Orders can be cancelled free of charge until they are dispatched. Once
        dispatched, you'll need to wait for the parcel and raise a refund
        request only if there's an issue with the delivered items.
      </p>

      <h2>Need help?</h2>
      <p>
        Drop us a message on{" "}
        <a href={siteConfig.social.instagram} target="_blank" rel="noreferrer">
          Instagram
        </a>{" "}
        or WhatsApp us at <strong>{siteConfig.contact.phone}</strong> — we're a
        small team and we'll personally make it right.
      </p>
    </PolicyShell>
  );
}
