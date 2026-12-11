import { Suspense } from "react";
import { PaymentSuccessView } from "@/components/payment/payment-success-view";

export const instant = false;

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="fixmate-container py-16 text-center text-sm text-muted-foreground">
          Loading payment confirmation...
        </div>
      }
    >
      <PaymentSuccessView />
    </Suspense>
  );
}
