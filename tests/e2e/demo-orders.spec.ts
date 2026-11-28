import { test, expect, orderTotals, type Page } from "./fixtures";

const cartLink = (page: Page) => page.locator('header a[href$="/cart"]');
const addToCart = (page: Page) => page.locator("main button:visible", { hasText: "أضف للسلة" }).first();

async function addBlushBoxTwiceAndMug(page: Page) {
  await page.goto("/demo/gift-shop/products/blush-box");
  await page.locator('main button[aria-label="زوّد الكمية"]:visible').click();
  await addToCart(page).click();
  await expect(cartLink(page)).toHaveAttribute("aria-label", /2/);
  await expect(page.getByRole("status")).toContainText("اتضاف");
  // Client-side navigation keeps the in-memory demo state, like a real visit.
  await page.getByRole("link", { name: "هدايا بالاسم" }).first().click();
  await page.locator("main article", { hasText: "مج القلب" }).getByRole("button", { name: /أضف للسلة/ }).click();
  await cartLink(page).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("السلة");
}

test.describe("gift shop demo — cart", () => {
  test("updates quantities and totals, and survives a reload", async ({ page }) => {
    await addBlushBoxTwiceAndMug(page);
    // 2 × 1,250 + 280, plus the fictional 60 EGP delivery fee.
    expect(await orderTotals(page)).toEqual([2780, 60, 2840]);

    const mugRow = page.locator("li", { hasText: "مج القلب" });
    await mugRow.getByRole("button", { name: "زوّد الكمية" }).click();
    await expect.poll(() => orderTotals(page)).toEqual([3060, 60, 3120]);

    const boxRow = page.locator("li", { hasText: "بوكس بلَش" });
    await boxRow.getByRole("button", { name: "قلّل الكمية" }).click();
    await expect.poll(() => orderTotals(page)).toEqual([1810, 60, 1870]);

    await mugRow.getByRole("button", { name: /احذف/ }).click();
    await expect.poll(() => orderTotals(page)).toEqual([1250, 60, 1310]);

    await page.reload();
    await expect.poll(() => orderTotals(page)).toEqual([1250, 60, 1310]);
  });
});

test.describe("gift shop demo — checkout", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/demo/gift-shop/products/mint-box");
    await addToCart(page).click();
    await cartLink(page).click();
    await page.getByRole("link", { name: /كمّل الطلب/ }).click();
    await expect(page.locator("#co-name")).toBeVisible();
  });

  test("warns about demo data and validates the form", async ({ page }) => {
    await expect(page.getByRole("alert").first()).toContainText("متدخلش أي بيانات حقيقية");
    await expect(page.locator("input[autocomplete^='cc'], input[name*='card' i], input[name*='cvv' i]")).toHaveCount(0);

    const submit = page.locator("form[novalidate] button[type=submit]");
    await submit.click();
    expect(await page.locator("[id$='-error']").count()).toBeGreaterThanOrEqual(6);
    await expect(page.locator("#co-name")).toBeFocused();

    await page.locator("#co-name").fill("تجربة");
    await page.locator("#co-phone").fill("0123");
    await submit.click();
    await expect(page.locator("#phone-error")).toContainText("رقم موبايل");
  });

  test("cash on delivery places a demo order and stores nothing typed", async ({ page }) => {
    await page.getByRole("button", { name: "املأ ببيانات تجريبية" }).click();
    await page.locator("form[novalidate] button[type=submit]").click();
    await expect(page).toHaveURL(/order-confirmed$/);
    const body = page.locator("main");
    await expect(body).toContainText("تم استلام طلبك التجريبي");
    await expect(body).toContainText("الدفع عند الاستلام");
    await expect(body).toContainText("مش هيتنفذ");
    await expect(body).toContainText("#D-1049");
    await expect(cartLink(page)).toHaveAttribute("aria-label", /0/);

    const stored = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
    expect(stored).not.toContain("عميل تجريبي");
    expect(stored).not.toContain("01000000000");
    expect(stored).not.toContain("عنوان تجريبي");

    // The order shows up in the demo dashboard, without the typed name.
    await page.getByRole("link", { name: "افتح لوحة التحكم التجريبية" }).click();
    await expect(page).toHaveURL(/admin\?tab=orders/);
    const orders = page.locator("main, body").first();
    await expect(orders).toContainText("D-1049");
    await expect(orders).toContainText("طلبك التجريبي");
    await expect(orders).not.toContainText("عميل تجريبي");
  });

  test("online payment is a simulation with no card fields", async ({ page }) => {
    await page.getByRole("button", { name: "املأ ببيانات تجريبية" }).click();
    await page.locator('input[value="online"]').check();
    await page.locator("form[novalidate] button[type=submit]").click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("صفحة دفع تجريبية");
    await expect(dialog.locator("input")).toHaveCount(0);
    await dialog.getByRole("button", { name: "أكّد الدفع التجريبي" }).click();
    await expect(page).toHaveURL(/order-confirmed$/, { timeout: 10_000 });
    await expect(page.locator("main")).toContainText("دفع أونلاين (محاكاة)");
  });
});
