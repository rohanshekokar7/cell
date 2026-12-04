import { expect, test } from "@playwright/test";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

test.describe("Key End-to-End Flows", () => {
  const uniqueSuffix = () => `${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  test.afterAll(async () => {
    await prisma.$disconnect();
  });

  test("User signup, email verification, login, paper submission, and My Account", async ({
    page,
  }, testInfo) => {
    const tag = `${testInfo.project.name}-${uniqueSuffix()}`;
    const email = `author-${tag}@ges2027.example`.toLowerCase();

    try {
      await page.goto("/signup");
      await page.fill("#signup-name", "Dr. Author Example");
      await page.fill("#signup-email", email);
      await page.fill("#signup-password", "AuthorPass123!");
      await page.getByRole("button", { name: /Sign Up/i }).click();
      await expect(page.getByText(/Verification Email Sent/i)).toBeVisible();

      const tokenRow = await prisma.verificationToken.findFirst({
        where: { email, purpose: "EMAIL_VERIFY" },
        orderBy: { createdAt: "desc" },
      });
      expect(tokenRow?.token).toBeTruthy();

      await page.goto(`/verify-email?token=${tokenRow!.token}`);
      await expect(page.getByText(/Your email has been verified/i)).toBeVisible();

      await page.goto("/login");
      await page.fill("#login-email", email);
      await page.fill("#login-password", "AuthorPass123!");
      await page.getByRole("button", { name: /^Sign In$/i }).click();
      await page.waitForURL("**/account");

      await page.goto("/submission");
      await page.fill("#sub-title", `Entrepreneurial Ecosystems Study ${tag}`);
      await page.fill(
        "#sub-abstract",
        "This placeholder abstract examines venture scaling and policy interventions across emerging entrepreneurship clusters."
      );
      await page.fill("#sub-keywords", "entrepreneurship, ecosystems, policy");
      await page.fill("#ca-aff", "Organisation Name Institute");

      const pdfBytes = Buffer.from(
        "%PDF-1.4\n1 0 obj <<>> endobj\ntrailer <<>>\n%%EOF\n",
        "utf8"
      );
      await page.setInputFiles("#sub-file", {
        name: "manuscript.pdf",
        mimeType: "application/pdf",
        buffer: pdfBytes,
      });
      await expect(page.getByText("manuscript.pdf")).toBeVisible();

      await page.locator('input[name="originalityDeclared"]').check();
      await page.locator('input[name="consentGiven"]').check();
      await page.getByRole("button", { name: /^Submit Paper$/i }).click();

      await expect(page.getByText(/Paper Submission Received/i)).toBeVisible();
      await page.goto("/account");
      await expect(
        page.getByText(`Entrepreneurial Ecosystems Study ${tag}`)
      ).toBeVisible();
    } finally {
      await prisma.outboxEmail.deleteMany({ where: { to: email } });
      await prisma.verificationToken.deleteMany({ where: { email } });
      await prisma.user.deleteMany({ where: { email } });
    }
  });

  test("GES single-page registration and duplicate email check", async ({
    page,
  }, testInfo) => {
    const tag = `${testInfo.project.name}-${uniqueSuffix()}`;
    const email = `ges-${tag}@ges2027.example`.toLowerCase();

    try {
      await page.goto("/register/ges");
      await page.fill("#ges-fullname", "Ms. Summit Delegate");
      await page.fill("#ges-email", email);
      await page.fill("#ges-phone", "9876543210");
      await page.fill("#ges-org", "Organisation Name Ventures");
      await page.locator('input[name="consentGiven"]').check();
      await page.getByRole("button", { name: /Complete GES Registration/i }).click();

      await expect(page.getByText(/GES Registration Confirmed/i)).toBeVisible();

      // Duplicate submission should prompt friendly link to login
      await page.goto("/register/ges");
      await page.fill("#ges-fullname", "Ms. Summit Delegate");
      await page.fill("#ges-email", email);
      await page.fill("#ges-phone", "9876543210");
      await page.locator('input[name="consentGiven"]').check();
      await page.getByRole("button", { name: /Complete GES Registration/i }).click();

      await expect(
        page.getByRole("alert").filter({ hasText: /already registered/i })
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: /Sign in to My Account/i })
      ).toBeVisible();
    } finally {
      await prisma.outboxEmail.deleteMany({ where: { to: email } });
      await prisma.registration.deleteMany({ where: { email } });
    }
  });

  test("Conference 2-step registration persists Step 1, calculates live fees, handles failure/retry & confirmation", async ({
    page,
  }, testInfo) => {
    const tag = `${testInfo.project.name}-${uniqueSuffix()}`;
    const email = `conf-${tag}@ges2027.example`.toLowerCase();

    try {
      await page.goto("/register/conference");
      await page.fill("#conf-fullname", "Prof. Conference Presenter");
      await page.fill("#conf-email", email);
      await page.fill("#conf-phone", "9876543210");
      await page.fill("#conf-org", "Organisation Name University");
      await page.locator('input[name="consentGiven"]').check();

      await page.getByRole("button", { name: /^Next$/i }).click();
      await expect(page.getByTestId("live-total-fee")).toBeVisible();

      // Go back and confirm Step 1 data persisted
      await page.getByRole("button", { name: /Go to Personal Info/i }).click();
      await expect(page.locator("#conf-fullname")).toHaveValue(
        "Prof. Conference Presenter"
      );

      // Forward to Step 2 and adjust participant count to 2
      await page.getByRole("button", { name: /^Next$/i }).click();
      await page.selectOption("#conf-count", "2");
      await expect(page.getByTestId("live-total-fee")).toContainText("9,000");

      await page.locator('input[name="termsAccepted"]').check();
      await page.getByRole("button", { name: /Proceed to Payment/i }).click();
      await page.waitForURL("**/register/conference/checkout/**");

      // Simulate failure then retry
      await page.getByRole("button", { name: /Pay Now via Razorpay/i }).click();
      await page.getByRole("button", { name: /Simulate Payment Failure/i }).click();
      await expect(page.getByRole("button", { name: /Retry Payment/i })).toBeVisible();

      await page.getByRole("button", { name: /Retry Payment/i }).click();
      await page
        .getByRole("button", { name: /Complete Payment \(Test Mode\)/i })
        .click();
      await expect(
        page.getByText(/Registration Confirmed & Receipt/i)
      ).toBeVisible();
    } finally {
      await prisma.outboxEmail.deleteMany({ where: { to: email } });
      await prisma.registration.deleteMany({ where: { email } });
    }
  });

  test("Admin portal login, dashboard metrics, and CSV exports", async ({
    page,
  }) => {
    await page.goto("/admin/login");
    await page.fill("#login-email", "admin@ges2027.example");
    await page.fill("#login-password", "ChangeMe123!");
    await page.getByRole("button", { name: /Sign In to Admin/i }).click();
    await page.waitForURL("**/admin");

    await expect(page.getByText(/GES 2027 Admin Console/i)).toBeVisible();
    await expect(page.getByText(/GES Registrations/i)).toBeVisible();

    const regCsv = await page.request.get("/api/admin/registrations/export");
    expect(regCsv.status()).toBe(200);
    expect(regCsv.headers()["content-type"]).toContain("text/csv");

    const subCsv = await page.request.get("/api/admin/submissions/export");
    expect(subCsv.status()).toBe(200);
    expect(subCsv.headers()["content-type"]).toContain("text/csv");
  });
});
