import { describe, expect, it } from "vitest";
import crypto from "node:crypto";
import { SubmissionType } from "@prisma/client";
import { calculateConferenceFee, isEarlyBirdActive } from "@/lib/pricing";
import { renderTemplateString } from "@/lib/email";
import { validateUploadFile } from "@/lib/storage";
import { createSubmissionSchema } from "@/lib/schemas/submission";
import { gesRegistrationSchema } from "@/lib/schemas/registration";
import { MockPaymentProvider, RazorpayPaymentProvider } from "@/lib/payments/razorpay";

describe("Conference fee calculation & early bird logic", () => {
  const category = {
    earlyBirdInr: 4500,
    regularInr: 6000,
    earlyBirdUsd: 90,
    regularUsd: 120,
  };
  const accommodation = {
    priceInr: 6800,
    priceUsd: 105,
  };

  it("applies early bird pricing before deadline and multiplies by participants", () => {
    const now = new Date("2026-06-01T00:00:00Z");
    const futureDeadline = new Date("2027-01-01T00:00:00Z");
    const result = calculateConferenceFee({
      category,
      currency: "INR",
      participantCount: 3,
      earlyBirdDeadline: futureDeadline,
      accommodation,
      accommodationEnabled: false,
      now,
    });
    expect(result.isEarlyBird).toBe(true);
    expect(result.unitFee).toBe(4500);
    expect(result.participantsSubtotal).toBe(13500);
    expect(result.accommodationFee).toBe(0);
    expect(result.totalAmount).toBe(13500);
  });

  it("switches to regular pricing after early bird deadline and adds enabled accommodation", () => {
    const now = new Date("2027-02-01T00:00:00Z");
    const pastDeadline = new Date("2027-01-01T00:00:00Z");
    expect(isEarlyBirdActive(pastDeadline, now)).toBe(false);

    const result = calculateConferenceFee({
      category,
      currency: "USD",
      participantCount: 2,
      earlyBirdDeadline: pastDeadline,
      accommodation,
      accommodationEnabled: true,
      now,
    });
    expect(result.isEarlyBird).toBe(false);
    expect(result.unitFee).toBe(120);
    expect(result.participantsSubtotal).toBe(240);
    expect(result.accommodationFee).toBe(105);
    expect(result.totalAmount).toBe(345);
  });
});

describe("Email template rendering", () => {
  it("replaces placeholders and escapes HTML values when requested", () => {
    const html = renderTemplateString(
      "<p>Hello {{name}} — {{code}}</p>",
      { name: '<script>alert("x")</script>', code: "GES-101" },
      true
    );
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("GES-101");
  });
});

describe("Upload validation", () => {
  it("accepts PDF/DOCX within size limits and rejects invalid executables", () => {
    expect(
      validateUploadFile(
        { name: "paper.pdf", type: "application/pdf", size: 1024 * 1024 },
        "document",
        10
      ).valid
    ).toBe(true);

    const badExt = validateUploadFile(
      { name: "malware.exe", type: "application/octet-stream", size: 1024 },
      "document",
      10
    );
    expect(badExt.valid).toBe(false);

    const tooBig = validateUploadFile(
      { name: "huge.pdf", type: "application/pdf", size: 15 * 1024 * 1024 },
      "document",
      10
    );
    expect(tooBig.valid).toBe(false);
  });
});

describe("Validation schemas", () => {
  it("enforces dynamic abstract word limit", () => {
    const schema = createSubmissionSchema(5);
    const bad = schema.safeParse({
      title: "Valid Paper Title",
      topicId: "topic-1",
      type: SubmissionType.ABSTRACT,
      abstract: "one two three four five six seven words here",
      keywords: "a, b",
      correspondingAuthorName: "Dr. Test",
      correspondingAuthorEmail: "test@example.com",
      correspondingAuthorAffiliation: "University",
      coAuthors: [],
      fileName: "paper.pdf",
      fileUrl: "/api/files/submissions/paper.pdf",
      storageKey: "submissions/paper.pdf",
      mimeType: "application/pdf",
      sizeBytes: 1200,
      originalityDeclared: true,
      consentGiven: true,
    });
    expect(bad.success).toBe(false);
  });

  it("validates GES registration consent and required fields", () => {
    const invalid = gesRegistrationSchema.safeParse({
      title: "Dr.",
      fullName: "Speaker Name",
      email: "invalid-email",
      phoneCountryCode: "+91",
      phoneNumber: "12",
      country: "India",
      consentGiven: false,
    });
    expect(invalid.success).toBe(false);
  });
});

describe("Payment providers", () => {
  it("verifies Razorpay HMAC signatures and Mock checkout signatures", () => {
    const mock = new MockPaymentProvider();
    expect(
      mock.verifyCheckoutSignature({
        providerOrderId: "order_mock_123",
        providerPaymentId: "pay_mock_456",
        signature: "mock_valid_signature",
      })
    ).toBe(true);

    process.env.RAZORPAY_KEY_SECRET = "test_secret_key";
    process.env.RAZORPAY_WEBHOOK_SECRET = "test_webhook_secret";
    const rzp = new RazorpayPaymentProvider();

    const sig = crypto
      .createHmac("sha256", "test_secret_key")
      .update("order_1|pay_1")
      .digest("hex");
    expect(
      rzp.verifyCheckoutSignature({
        providerOrderId: "order_1",
        providerPaymentId: "pay_1",
        signature: sig,
      })
    ).toBe(true);

    const payload = JSON.stringify({ event: "payment.captured" });
    const whSig = crypto
      .createHmac("sha256", "test_webhook_secret")
      .update(payload)
      .digest("hex");
    expect(rzp.verifyWebhookSignature(payload, whSig)).toBe(true);
    expect(rzp.verifyWebhookSignature(payload, "bad_sig")).toBe(false);
  });
});
