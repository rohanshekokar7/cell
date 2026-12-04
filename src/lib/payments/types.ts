export interface CreateOrderInput {
  amountMinorUnits: number; // paise for INR, cents for USD
  currency: string;
  receipt: string;
  notes?: Record<string, string>;
}

export interface CreatedOrder {
  provider: "razorpay" | "mock";
  providerOrderId: string;
  amountMinorUnits: number;
  currency: string;
  publicKeyId: string | null;
}

export interface VerifyCheckoutInput {
  providerOrderId: string;
  providerPaymentId: string;
  signature: string;
}

export interface PaymentProvider {
  readonly name: "razorpay" | "mock";
  createOrder(input: CreateOrderInput): Promise<CreatedOrder>;
  verifyCheckoutSignature(input: VerifyCheckoutInput): boolean;
  verifyWebhookSignature(rawBody: string, signature: string): boolean;
}
