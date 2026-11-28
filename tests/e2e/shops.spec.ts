import { test, expect, MESSAGES, WHATSAPP_NUMBER, parseWhatsApp } from "./fixtures";

test.describe("/shops landing page", () => {
  test("is Arabic and right-to-left by default, from the server HTML", async ({ page, request }) => {
    const html = await (await request.get("/shops")).text();
    expect(html).toContain('<html lang="ar" dir="rtl"');
    await page.goto("/shops");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("منتجاتك تستاهل أكتر من بوست.");
    await expect(page.getByText("اعرض منتجاتك وأسعارك في موقع خاص ببراندك")).toBeVisible();
    // The original campaign line now answers the problems section.
    await expect(page.locator("main")).toContainText("السوشيال ميديا تجيب العميل، وموقعك يساعده يختار ويطلب.");
  });

  test("primary CTA opens the gift shop demo", async ({ page }) => {
    await page.goto("/shops");
    await page.getByRole("link", { name: "شوف نموذج متجر الهدايا" }).click();
    await expect(page).toHaveURL(/\/demo\/gift-shop$/);
  });

  test("every WhatsApp link targets the right number with a prepared message", async ({ page }) => {
    await page.goto("/shops");
    const links = page.locator('a[href^="https://wa.me/"]');
    const count = await links.count();
    expect(count).toBeGreaterThanOrEqual(6);
    const texts: string[] = [];
    for (let i = 0; i < count; i++) {
      const link = links.nth(i);
      const wa = parseWhatsApp(await link.getAttribute("href"));
      expect(wa.number).toBe(WHATSAPP_NUMBER);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
      texts.push(wa.text);
    }
    expect(texts).toContain(MESSAGES.general);
    expect(texts.some((t) => t.startsWith(MESSAGES.pageReviewPrefix))).toBe(true);
    for (const pkg of ["موقع تعريفي لبيزنسك", "كتالوج منتجات متكامل", "متجر إلكتروني متكامل"]) {
      expect(texts.some((t) => t.includes(pkg))).toBe(true);
    }
  });

  test("shows the packages honestly", async ({ page }) => {
    await page.goto("/shops");
    const packages = page.locator("#packages");
    await expect(packages).toContainText("5,000");
    await expect(packages).toContainText("10,000");
    await expect(packages).toContainText("السعر حسب احتياجات مشروعك");
    await expect(packages).toContainText("مش شاملة الاستضافة والدومين");
  });

  test("in-page navigation anchors exist", async ({ page }) => {
    await page.goto("/shops");
    for (const id of ["benefits", "demo", "dashboard", "packages", "process"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
  });

  test("dashboard preview tabs switch and label store-only features", async ({ page }) => {
    await page.goto("/shops");
    const tabs = page.getByRole("tab");
    await expect(tabs).toHaveCount(6);
    await page.locator("#dashboard").scrollIntoViewIfNeeded();
    await tabs.filter({ hasText: "الطلبات" }).click();
    await expect(tabs.filter({ hasText: "الطلبات" })).toHaveAttribute("aria-selected", "true");
    await expect(page.locator("#dash-panel")).toContainText("المتجر المتكامل فقط");
    const img = page.locator("#dash-panel img");
    await expect(img).toHaveAttribute("src", /dashboard-orders/);
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  });

  test("switches to English, separately from the portfolio, and remembers it", async ({ page }) => {
    await page.goto("/shops");
    await page.getByRole("button", { name: "Switch to English" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Your products deserve more than a post.");
    const stored = await page.evaluate(() => [localStorage.getItem("shops-language"), localStorage.getItem("language")]);
    expect(stored).toEqual(["en", null]);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.locator("#packages")).toContainText("Priced to your project's needs");
  });
});
