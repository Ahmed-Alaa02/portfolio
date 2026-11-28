import { test, expect, type Page } from "./fixtures";

async function setField(page: Page, label: string, value: string) {
  const field = page.getByLabel(label, { exact: true });
  if ((await field.evaluate((el) => el.tagName)) === "SELECT") await field.selectOption(value);
  else await field.fill(value);
}

test.describe("gift shop demo — dashboard preview", () => {
  test("is clearly a demo with no login", async ({ page }) => {
    await page.goto("/demo/gift-shop/admin");
    await expect(page.locator("body")).toContainText("مفيش تسجيل دخول ولا قاعدة بيانات");
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
    for (const tab of ["overview", "products", "categories", "orders", "customers"]) {
      await page.goto(`/demo/gift-shop/admin?tab=${tab}`);
      await expect(page.locator('[aria-current="page"]')).toBeVisible();
    }
  });

  test("catalog edits appear in the store and reset restores them", async ({ page }) => {
    await page.goto("/demo/gift-shop/admin?tab=products");
    await setField(page, "سعر بوكس النعناع", "999");
    await setField(page, "حالة مج القلب بالاسم", "out");

    await page.getByRole("button", { name: "إضافة منتج" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("اسم المنتج").fill("منتج تجريبي جديد");
    await dialog.getByLabel("السعر (ج.م)").fill("333");
    await dialog.getByRole("button", { name: "حفظ" }).click();

    await page.getByRole("button", { name: "حذف شنطة قماش بالحروف" }).click();
    await page.getByRole("button", { name: "تأكيد الحذف" }).click();

    await page.getByRole("link", { name: "افتح المتجر" }).click();
    await page.getByRole("link", { name: "كل المنتجات" }).first().click();
    const main = page.locator("main");
    await expect(main.locator("article", { hasText: "بوكس النعناع" })).toContainText("999 ج.م");
    await expect(main.locator("article", { hasText: "منتج تجريبي جديد" })).toContainText("333 ج.م");
    await expect(main).not.toContainText("شنطة قماش بالحروف");
    await expect(main.locator("article", { hasText: "مج القلب" }).getByRole("button", { name: /غير متاح/ })).toBeDisabled();

    await page.goto("/demo/gift-shop/admin");
    await page.getByRole("button", { name: "إعادة ضبط النموذج" }).click();
    await page.getByRole("button", { name: "أيوه، ارجع للأصل" }).click();
    await page.goto("/demo/gift-shop/products");
    await expect(page.locator("main")).toContainText("شنطة قماش بالحروف");
    await expect(page.locator("main")).not.toContainText("منتج تجريبي جديد");
    await expect(page.locator("main article", { hasText: "بوكس النعناع" })).toContainText("950 ج.م");
  });

  test("order status can be changed", async ({ page }) => {
    await page.goto("/demo/gift-shop/admin?tab=orders");
    const order = page.locator("li", { hasText: "D-1048" });
    await order.locator("select").selectOption("shipping");
    await expect(order.locator("select")).toHaveValue("shipping");
  });
});
