import { PolicyShell } from "@/components/site/policy-shell";
import { siteConfig, fullAddress } from "@/lib/site-config";

export const metadata = {
  title: `Privacy policy — ${siteConfig.name}`,
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyShell
      title="Privacy policy"
      intro="We collect the minimum information needed to ship your order and keep your account safe."
      lastUpdated={siteConfig.privacy.lastUpdated}
    >
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Order details:</strong> name, email, phone number, shipping
          address, items ordered.
        </li>
        <li>
          <strong>Payment metadata:</strong> we never see or store your full
          card / UPI details. {siteConfig.payments.processor} handles the
          payment and shares only a transaction ID with us.
        </li>
        <li>
          <strong>Basic analytics:</strong> anonymous device and traffic data
          (page views, referrer, browser type) so we can improve the site.
        </li>
      </ul>

      <h2>How we use it</h2>
      <ul>
        <li>To process and deliver your order.</li>
        <li>To send order updates by email or SMS.</li>
        <li>To respond to support questions.</li>
        <li>To detect fraud and keep the site secure.</li>
      </ul>
      <p>
        We do <strong>not</strong> sell or rent your personal information.
        We do not send marketing emails unless you've explicitly opted in.
      </p>

      <h2>Sharing with third parties</h2>
      <p>We share data only with the partners we need to fulfil your order:</p>
      <ul>
        <li>
          <strong>{siteConfig.payments.processor}</strong> — to process your
          payment.
        </li>
        <li>
          <strong>{siteConfig.tracking.carrierName}</strong> and our shipping
          partners — to deliver your parcel.
        </li>
        <li>
          Email / SMS providers — to send you order updates.
        </li>
      </ul>

      <h2>Cookies</h2>
      <p>
        We use a small number of essential cookies to keep your cart populated
        and your admin session active. We do not use third-party advertising
        cookies.
      </p>

      <h2>Your rights</h2>
      <p>
        You can ask us to access, correct or delete your personal data at any
        time by emailing{" "}
        <a href={`mailto:${siteConfig.privacy.dpoEmail}`}>
          {siteConfig.privacy.dpoEmail}
        </a>
        . We'll respond within 30 days.
      </p>

      <h2>Data retention</h2>
      <p>
        Order records are retained for as long as required by Indian tax and
        accounting law (typically 8 years). After that, personally identifying
        details are anonymised.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about this policy? Reach the data protection contact at{" "}
        <a href={`mailto:${siteConfig.privacy.dpoEmail}`}>
          {siteConfig.privacy.dpoEmail}
        </a>{" "}
        or write to us at:
      </p>
      <p>
        <strong>{siteConfig.legalName}</strong>
        <br />
        {fullAddress()}
      </p>
    </PolicyShell>
  );
}
