import { test, expect, MESSAGES, WHATSAPP_NUMBER, parseWhatsApp } from "./fixtures";

test.describe("/shops landing page", () => {
  test("is Arabic and right-to-left by default, from the server HTML", async ({ page, request }) => {
    const html = await (await request.get("/shops")).text();
    expect(html).toContain('<html lang="ar" dir="rtl"');
    await page.goto("/shops");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("موقع على مقاس نشاطك، مش قالب جاهز.");
    await expect(page.getByText("أو نظام حجز لعيادتك ومواعيدك، أو منيو وطلبات وحجوزات لمطعمك")).toBeVisible();
    // The problems section now speaks to orders and bookings, not just products.
    await expect(page.locator("main")).toContainText("السوشيال ميديا تجيب العميل، وموقعك يساعده يختار ويطلب أو يحجز.");
  });

  test("primary CTA leads to the three demos", async ({ page }) => {
    await page.goto("/shops");
    await page.getByRole("link", { name: "شوف النماذج الشغالة" }).click();
    await expect(page).toHaveURL(/\/shops#demo$/);
    await expect(page.locator("section#demo [data-demo]")).toHaveCount(3);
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
    for (const pkg of ["موقع تعريفي لبيزنسك", "كتالوج منتجات متكامل", "متجر إلكتروني متكامل", "نظام حجز مواعيد"]) {
      expect(texts.some((t) => t.includes(pkg))).toBe(true);
    }
    expect(texts).toContain("أهلاً أحمد، شفت نماذج المواقع وعايز أتكلم عن موقع مناسب لنشاطي.");
  });

  test("shows the packages honestly", async ({ page }) => {
    await page.goto("/shops");
    const packages = page.locator("#packages");
    await expect(packages).toContainText("5,000");
    await expect(packages).toContainText("10,000");
    await expect(packages).toContainText("السعر حسب احتياجات مشروعك");
    await expect(packages).toContainText("مش شاملة الاستضافة والدومين");
    await expect(packages).toContainText("نظام حجز مواعيد");
    await expect(packages).toContainText("السعر حسب احتياجات نشاطك");
  });

  test("in-page navigation anchors exist", async ({ page }) => {
    await page.goto("/shops");
    for (const id of ["benefits", "demo", "dashboard", "packages", "process"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
  });

  test("the gift shop dashboard still labels store-only screens", async ({ page }) => {
    await page.goto("/shops");
    await page.locator("#dashboard").scrollIntoViewIfNeeded();
    const panel = page.locator("#dash-panel");
    await panel.getByRole("button", { name: "الطلبات" }).click();
    await expect(panel.getByRole("button", { name: "الطلبات" })).toHaveAttribute("aria-pressed", "true");
    await expect(panel).toContainText("في المتجر المتكامل فقط");
    const img = panel.locator("img");
    await expect(img).toHaveAttribute("src", /dashboard-orders/);
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  });

  test("switches to English, separately from the portfolio, and remembers it", async ({ page }) => {
    await page.goto("/shops");
    await page.getByRole("button", { name: "Switch to English" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("A website built around your business, not a ready-made template.");
    const stored = await page.evaluate(() => [localStorage.getItem("shops-language"), localStorage.getItem("language")]);
    expect(stored).toEqual(["en", null]);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.locator("#packages")).toContainText("Priced to your project's needs");
  });
});
