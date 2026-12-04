import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PUBLIC_ROUTES = [
  "/",
  "/about",
  "/sponsors",
  "/speakers",
  "/programme",
  "/conference",
  "/gallery",
  "/submission",
  "/register",
  "/register/ges",
  "/register/conference",
  "/contact",
  "/policies/guidelines",
  "/login",
  "/signup",
];

test.describe("Public pages structure, responsiveness & WCAG 2.1 AA", () => {
  test("Home page renders all audited sections in exact order within performance budget", async ({
    page,
  }) => {
    const start = Date.now();
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const domLoadMs = Date.now() - start;
    expect(domLoadMs).toBeLessThan(3000);

    await expect(
      page.locator('div[role="region"][aria-label="Key upcoming deadlines"]')
    ).toBeVisible();
    await expect(page.locator("header")).toBeVisible();

    const sections = await page.evaluate(() =>
      Array.from(document.querySelectorAll("main > section[data-section]")).map(
        (el) => el.getAttribute("data-section")
      )
    );
    expect(sections).toEqual([
      "hero",
      "event-moments",
      "video-gallery",
      "about",
      "why-ges",
      "impact",
      "startup-events",
      "competitions",
      "events",
      "speakers",
      "testimonials",
      "cta",
    ]);

    await expect(page.locator("footer")).toBeVisible();

    // Interactive checks: carousel, competitions tab, events modal, speaker modal
    await page.getByRole("button", { name: /Next event moment/i }).click();
    await expect(page.getByText("2 / 29").first()).toBeVisible();

    await page.getByRole("tab", { name: /The Delhivery Way/i }).click();
    await expect(
      page.getByText(/Master the art of logistics with The Delhivery Way/i)
    ).toBeVisible();

    await page.locator('section[data-section="events"] button').first().click();
    await expect(page.locator("dialog[open]")).toBeVisible();
    await page.locator('dialog[open] button[aria-label="Close dialog"]').click();

    await page.locator('section[data-section="speakers"] button').first().click();
    await expect(page.locator("dialog[open]")).toBeVisible();
    await page.locator('dialog[open] button[aria-label="Close dialog"]').click();
  });

  for (const route of PUBLIC_ROUTES) {
    test(`WCAG 2.1 AA & responsive layout check on ${route}`, async ({ page }) => {
      const response = await page.goto(route, { waitUntil: "networkidle" });
      expect(response?.status()).toBeLessThan(400);

      const hasOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(hasOverflow).toBe(false);

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      const seriousOrCritical = results.violations.filter(
        (v) => v.impact === "serious" || v.impact === "critical"
      );
      expect(seriousOrCritical).toEqual([]);
    });
  }
});
