import { test, expect } from "@playwright/test";

test.describe("الكبيسي للعود والهدايا", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("RTL Arabic document with title", async ({ page }) => {
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page).toHaveTitle(/الكبيسي/);
  });

  test("hero headline and primary CTA visible", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("العود");
    await expect(page.locator(".hero__cta a.btn--primary")).toBeVisible();
  });

  test("trust bar cites real Google rating", async ({ page }) => {
    await expect(page.locator(".trust")).toContainText("4.3");
    await expect(page.locator(".trust")).toContainText("قوقل");
  });

  test("all images reference existing files and have alt", async ({ page }) => {
    const imgs = page.locator("img");
    const count = await imgs.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const img = imgs.nth(i);
      await expect(img).toHaveAttribute("alt", /.+/);
      const naturalWidth = await img.evaluate((el: HTMLImageElement) => el.naturalWidth);
      expect(naturalWidth, `image ${i} should load`).toBeGreaterThan(0);
    }
  });

  test("no horizontal scroll at 390px", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
    );
    expect(overflow).toBeFalsy();
  });

  test("full-screen mobile menu opens and closes", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("#burger").click();
    const menu = page.locator("#mobileMenu");
    await expect(menu).toHaveClass(/is-open/);
    const box = await menu.boundingBox();
    expect(box?.width).toBeGreaterThan(360);
    await page.locator("#menuClose").click();
    await expect(menu).not.toHaveClass(/is-open/);
  });

  test("order form validates and builds wa.me link", async ({ page, context }) => {
    await page.locator("#name").fill("محمد العتيبي");
    await page.locator("#phone").fill("0551112233");
    await page.locator("#product").selectOption({ index: 1 });
    const popupPromise = context.waitForEvent("page");
    await page.locator("#orderForm button[type=submit]").click();
    await expect(page.locator("#toast")).toHaveClass(/is-show/);
    const popup = await popupPromise;
    expect(popup.url()).toContain("wa.me/966551592080");
  });

  test("JSON-LD Store schema with aggregateRating present", async ({ page }) => {
    const ld = await page.locator('script[type="application/ld+json"]').textContent();
    expect(ld).toContain('"@type": "Store"');
    expect(ld).toContain('"ratingValue": "4.3"');
    expect(ld).toContain('"reviewCount": "201"');
  });

  test("gender-neutral copy (no feminine imperatives)", async ({ page }) => {
    const body = await page.locator("body").innerText();
    expect(body).not.toMatch(/اطلبي|احجزي|تواصلي|لكِ/);
  });
});
