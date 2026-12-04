import { MockPaymentProvider, RazorpayPaymentProvider } from "./razorpay";
import type { PaymentProvider } from "./types";

export function getPaymentProvider(): PaymentProvider {
  const configured = (process.env.PAYMENT_PROVIDER || "razorpay").toLowerCase();
  const hasRazorpayKeys = Boolean(
    process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  );

  if (configured === "razorpay" && hasRazorpayKeys) {
    return new RazorpayPaymentProvider();
  }

  if (process.env.NODE_ENV === "production" && configured === "razorpay" && !hasRazorpayKeys) {
    throw new Error(
      "Razorpay keys (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET) are required in production."
    );
  }

  return new MockPaymentProvider();
}
