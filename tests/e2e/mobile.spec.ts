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
  "/demo/dental-clinic",
  "/demo/dental-clinic/services",
  "/demo/dental-clinic/services/root-canal",
  "/demo/dental-clinic/doctors",
  "/demo/dental-clinic/book",
  "/demo/dental-clinic/my-booking",
  "/demo/dental-clinic/contact",
  "/demo/dental-clinic/admin",
  "/demo/restaurant",
  "/demo/restaurant/menu",
  "/demo/restaurant/menu?table=12",
  "/demo/restaurant/basket",
  "/demo/restaurant/reserve",
  "/demo/restaurant/branches",
  "/demo/restaurant/admin",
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

test("clinic: menu, sticky booking bar and a full booking on a phone", async ({ page }) => {
  await page.goto("/demo/dental-clinic");
  await page.getByRole("button", { name: "القائمة" }).click();
  await expect(page.locator("#lumina-menu")).toContainText("الأطباء");
  await page.locator("#lumina-menu").getByRole("link", { name: "الخدمات" }).click();
  await expect(page.locator("#lumina-menu")).toHaveCount(0);
  await page.locator("div.fixed").getByRole("link", { name: "احجز موعد" }).click();
  await expect(page).toHaveURL(/\/book$/);
  await page.locator('label:has(input[name="service"][value="kids"])').click();
  await page.getByRole("button", { name: "التالي" }).click();
  // Children's visits are only offered at the Maadi branch.
  await expect(page.locator('input[name="branch"][value="tagamoa"]')).toBeDisabled();
  await page.locator('label:has(input[name="branch"][value="maadi"])').click();
  await page.getByRole("button", { name: "التالي" }).click();
  await page.locator("[data-time]:not([disabled])").first().click();
  await page.getByRole("button", { name: "التالي" }).click();
  await page.getByRole("button", { name: "املأ ببيانات تجريبية" }).click();
  await page.locator("#book-ack").check();
  await page.getByRole("button", { name: "التالي" }).click();
  await page.getByRole("button", { name: "تأكيد الحجز التجريبي" }).click();
  await expect(page.getByTestId("booking-code")).toHaveText(/LM-\d{4}/);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("restaurant: bottom navigation, dish sheet, basket and QR order on a phone", async ({ page }) => {
  await page.goto("/demo/restaurant");
  const nav = page.getByTestId("bottom-nav");
  await expect(nav).toBeVisible();
  await nav.getByRole("link", { name: "المنيو" }).click();
  await expect(page).toHaveURL(/\/menu$/);
  await page.locator('[data-dish="koshari"] button').first().click();
  const sheet = page.getByRole("dialog");
  await sheet.locator("label", { hasText: "كبير" }).click();
  await sheet.getByRole("button", { name: /أضف للسلة/ }).click();
  await expect(page.getByTestId("basket-bar")).toContainText("140");
  await expect(nav.getByRole("link", { name: /السلة/ })).toContainText("1");
  await page.getByTestId("basket-bar").click();
  await expect(page).toHaveURL(/\/basket$/);
  let overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);

  await page.goto("/demo/restaurant/menu?table=5&branch=zayed");
  await expect(page.getByTestId("table-banner")).toContainText("ترابيزة 5");
  await page.goto("/demo/restaurant/basket");
  await page.getByRole("button", { name: "ابعت الطلب للجرسون (تجريبي)" }).click();
  await expect(page.getByTestId("order-code")).toHaveText(/SF-\d{4}/);
  overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
