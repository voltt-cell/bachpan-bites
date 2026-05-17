import { Suspense } from "react";
import CheckoutClient from "./checkout-client";

export const dynamic = "force-dynamic";

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="container py-20">Loading checkout…</div>}>
      <CheckoutClient />
    </Suspense>
  );
}
