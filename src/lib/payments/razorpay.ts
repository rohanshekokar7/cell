import crypto from "node:crypto";
import Razorpay from "razorpay";
import type {
  CreatedOrder,
  CreateOrderInput,
  PaymentProvider,
  VerifyCheckoutInput,
} from "./types";

function timingSafeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export class RazorpayPaymentProvider implements PaymentProvider {
  readonly name = "razorpay" as const;
  private readonly keyId: string;
  private readonly keySecret: string;
  private readonly webhookSecret: string;

  constructor() {
    this.keyId = process.env.RAZORPAY_KEY_ID || "";
    this.keySecret = process.env.RAZORPAY_KEY_SECRET || "";
    this.webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "";
  }

  async createOrder(input: CreateOrderInput): Promise<CreatedOrder> {
    const client = new Razorpay({
      key_id: this.keyId,
      key_secret: this.keySecret,
    });
    const order = await client.orders.create({
      amount: input.amountMinorUnits,
      currency: input.currency,
      receipt: input.receipt,
      notes: input.notes,
    });

    return {
      provider: "razorpay",
      providerOrderId: order.id,
      amountMinorUnits: Number(order.amount),
      currency: order.currency,
      publicKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || this.keyId,
    };
  }

  verifyCheckoutSignature(input: VerifyCheckoutInput): boolean {
    if (!this.keySecret) return false;
    const expected = crypto
      .createHmac("sha256", this.keySecret)
      .update(`${input.providerOrderId}|${input.providerPaymentId}`)
      .digest("hex");
    return timingSafeHexEqual(expected, input.signature);
  }

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    if (!this.webhookSecret || !signature) return false;
    const expected = crypto
      .createHmac("sha256", this.webhookSecret)
      .update(rawBody)
      .digest("hex");
    return timingSafeHexEqual(expected, signature);
  }
}

export class MockPaymentProvider implements PaymentProvider {
  readonly name = "mock" as const;

  async createOrder(input: CreateOrderInput): Promise<CreatedOrder> {
    const providerOrderId = `order_mock_${Date.now()}_${crypto
      .randomBytes(4)
      .toString("hex")}`;
    return {
      provider: "mock",
      providerOrderId,
      amountMinorUnits: input.amountMinorUnits,
      currency: input.currency,
      publicKeyId: null,
    };
  }

  verifyCheckoutSignature(input: VerifyCheckoutInput): boolean {
    return (
      input.providerOrderId.startsWith("order_mock_") &&
      input.signature === "mock_valid_signature"
    );
  }

  verifyWebhookSignature(_rawBody: string, signature: string): boolean {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
      return signature === "mock_webhook_signature";
    }
    const expected = crypto
      .createHmac("sha256", secret)
      .update(_rawBody)
      .digest("hex");
    return timingSafeHexEqual(expected, signature);
  }
}
