import { test, expect } from "./fixtures";

// Runs in the "mobile" project (Pixel 7 viewport, touch).

for (const path of [
  "/",
  "/shops",
  "/demo/gift-shop",
  "/demo/gift-shop/products",
  "/demo/gift-shop/products/blush-box",
  "/demo/gift-shop/cart",
  "/demo/gift-shop/admin",
]) {
  test(`no horizontal scrolling on ${path}`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("portfolio mobile menu links to website services", async ({ page }) => {
  await page.goto("/");
  await page.locator('button[aria-controls="mobile-nav"]').click();
  await expect(page.locator('#mobile-nav a[href="/shops"]')).toBeVisible();
});

test("store mobile menu lists the categories", async ({ page }) => {
  await page.goto("/demo/gift-shop");
  await page.getByRole("button", { name: "القائمة" }).click();
  await expect(page.locator("#store-menu")).toContainText("هدايا بالاسم");
});

test("sticky add-to-cart bar works on product pages", async ({ page }) => {
  await page.goto("/demo/gift-shop/products/blush-box");
  await page.locator("button:visible", { hasText: "أضف للسلة" }).last().click();
  await expect(page.locator('header a[href$="/cart"]')).toHaveAttribute("aria-label", /1/);
});
