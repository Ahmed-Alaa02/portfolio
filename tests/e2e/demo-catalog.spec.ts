import { test, expect, DEMO_NOTICE, PRODUCT_IDS, WHATSAPP_NUMBER, parseWhatsApp } from "./fixtures";

const cards = "main article";

test.describe("gift shop demo — catalog", () => {
  test("shows the fictional-demo notice on every page type", async ({ page }) => {
    for (const path of ["/demo/gift-shop", "/demo/gift-shop/products", "/demo/gift-shop/cart", "/demo/gift-shop/admin"]) {
      await page.goto(path);
      await expect(page.getByRole("note").first()).toContainText(DEMO_NOTICE);
    }
  });

  test("lists all 12 products and filters by category", async ({ page }) => {
    await page.goto("/demo/gift-shop/products");
    await expect(page.locator(cards)).toHaveCount(12);
    for (const [label, id] of [
      ["بوكسات هدايا", "gift-boxes"],
      ["ورد", "flowers"],
      ["شوكولاتة", "chocolates"],
      ["هدايا بالاسم", "personalized"],
    ]) {
      await page.getByRole("button", { name: label, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`category=${id}`));
      await expect(page.locator(cards)).toHaveCount(3);
    }
    await page.getByRole("button", { name: "الكل", exact: true }).click();
    await expect(page.locator(cards)).toHaveCount(12);
  });

  test("searches with Arabic spelling normalisation and an empty state", async ({ page }) => {
    await page.goto("/demo/gift-shop/products");
    const search = page.locator("#listing-search");
    await search.fill("شوكولاته"); // ة written as ه
    // The three chocolate products (plus any product whose details mention chocolate).
    await expect(page.locator(cards, { hasText: "قلب الشوكولاتة المشكّلة" })).toBeVisible();
    await expect(page.locator(cards, { hasText: "صينية شوكولاتة داكنة" })).toBeVisible();
    await expect(page.locator(cards, { hasText: "علبة ترافل مشكّل" })).toBeVisible();
    await expect(page.locator(cards, { hasText: "بوكيه ورد بينك" })).toHaveCount(0);
    await search.fill("سلسلة");
    await expect(page.locator(cards)).toHaveCount(1);
    await search.fill("زززز");
    await expect(page.getByText("مفيش منتجات مطابقة")).toBeVisible();
    await page.getByRole("button", { name: "اعرض كل المنتجات" }).click();
    await expect(page.locator(cards)).toHaveCount(12);
  });

  test("header search routes to the listing", async ({ page }) => {
    await page.goto("/demo/gift-shop");
    await page.locator("#store-search").fill("قلب");
    await page.locator("#store-search").press("Enter");
    await expect(page).toHaveURL(/\/demo\/gift-shop\/products\?q=/);
    await expect(page.locator(cards, { hasText: "قلب الشوكولاتة المشكّلة" })).toBeVisible();
    await expect(page.locator(cards, { hasText: "مج القلب بالاسم" })).toBeVisible();
  });

  test("sorts by price and hides unavailable products", async ({ page }) => {
    await page.goto("/demo/gift-shop/products");
    await page.locator("select").selectOption("price-asc");
    const prices = (await page.locator(`${cards} p.text-base`).allTextContents()).map((t) => Number(t.replace(/[^\d]/g, "")));
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
    await page.getByLabel("إخفاء المنتجات غير المتاحة").check();
    await expect(page.locator(cards)).toHaveCount(11);
  });

  test("every product page has details and a demo-labelled WhatsApp inquiry", async ({ page }) => {
    for (const id of PRODUCT_IDS) {
      await page.goto(`/demo/gift-shop/products/${id}`);
      const name = (await page.getByRole("heading", { level: 1 }).textContent())?.trim() ?? "";
      expect(name.length).toBeGreaterThan(0);
      await expect(page.getByText("تفاصيل المنتج")).toBeVisible();
      const wa = parseWhatsApp(await page.locator('main a[href^="https://wa.me/"]').first().getAttribute("href"));
      expect(wa.number).toBe(WHATSAPP_NUMBER);
      expect(wa.text).toContain(name);
      expect(wa.text).toContain("ج.م");
      expect(wa.text).toContain("التجريبي");
      expect(wa.text).toContain("مش طلب شراء حقيقي");
    }
  });

  test("product gallery switches images", async ({ page }) => {
    await page.goto("/demo/gift-shop/products/blush-box");
    const main = page.locator("main img").first();
    const before = await main.getAttribute("src");
    await page.getByRole("button", { name: "اعرض الصورة 2" }).click();
    await expect.poll(() => main.getAttribute("src")).not.toBe(before);
  });

  test("out-of-stock products can't be added to the cart", async ({ page }) => {
    await page.goto("/demo/gift-shop/products/garden-bouquet");
    const buttons = page.locator("main button", { hasText: "غير متاح حالياً" });
    expect(await buttons.count()).toBeGreaterThan(0);
    for (const b of await buttons.all()) await expect(b).toBeDisabled();
  });
});
