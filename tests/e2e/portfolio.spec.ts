import { test, expect, MESSAGES, WHATSAPP_NUMBER, parseWhatsApp } from "./fixtures";

test.describe("portfolio homepage", () => {
  test("shows the developer profile and the ahmedalaa.info brand", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Ahmed Alaa");
    const brand = page.locator("header nav button").first();
    await expect(brand).toHaveText("<ahmedalaa.info/>");
    await expect(page.locator("body")).not.toContainText("ahmedalaa.dev");
    // Unverified numeric claims were removed from the hero.
    await expect(page.locator("body")).not.toContainText("Years shipping");
    await expect(page.locator("body")).not.toContainText("Commitment to clean code");
  });

  test("navigates to the website services page", async ({ page }) => {
    await page.goto("/");
    await page.locator('header nav a[href="/shops"]').click();
    await expect(page).toHaveURL(/\/shops$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("switches to Arabic and keeps the portfolio preference separate", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /Switch language to Arabic/ }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator('header nav a[href="/shops"]')).toContainText("خدمات المواقع");
    await expect(page.locator("#services h2")).toHaveText("عندك محل أو براند وعايز تعمله موقع إلكتروني؟");
    const stored = await page.evaluate(() => [localStorage.getItem("language"), localStorage.getItem("shops-language")]);
    expect(stored).toEqual(["ar", null]);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  });

  test("keeps existing project links and labels the gift shop as a demo", async ({ page }) => {
    await page.goto("/");
    for (const url of ["https://lms.cyberface-solutions.com/", "https://818.ae/", "https://alshehabb.com/"]) {
      const link = page.locator(`#projects a[href="${url}"]`);
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
    }
    const demo = page.locator('#projects a[href="/demo/gift-shop"]');
    await expect(demo).not.toHaveAttribute("target", /.+/);
    await expect(page.locator("#projects")).toContainText("Fictional demo — not a client project");
    await expect(page.locator("#projects")).toContainText("Live business website");
  });

  test("shows Lumina Dental and Sofra Kitchen as concept projects linking to their demos", async ({ page }) => {
    await page.goto("/");
    const projects = page.locator("#projects");
    for (const [href, title, category] of [
      ["/demo/dental-clinic", "Lumina Dental — Appointment Booking Demo", "Concept Project / Appointment Booking"],
      ["/demo/restaurant", "Sofra Kitchen — Restaurant Website Demo", "Concept Project / Restaurant Website"],
    ]) {
      const card = projects.locator("article", { has: page.locator(`a[href="${href}"]`) });
      await expect(card).toHaveCount(1);
      await expect(card.getByRole("heading", { level: 3 })).toHaveText(title);
      await expect(card).toContainText(category);
      await expect(card).toContainText("Fictional demo — not a client project");
      // Same-tab internal link, like the gift shop demo.
      await expect(card.locator(`a[href="${href}"]`)).not.toHaveAttribute("target", /.+/);
      const img = card.locator("img").first();
      await img.scrollIntoViewIfNeeded();
      await expect(img).toHaveAttribute("src", new RegExp(href.includes("dental") ? "lumina-demo" : "sofra-demo"));
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
    }
    // The gift shop card isn't duplicated.
    await expect(projects.locator('a[href="/demo/gift-shop"]')).toHaveCount(1);
    await expect(projects.getByText("Fictional demo — not a client project")).toHaveCount(3);

    await page.getByRole("button", { name: /Switch language to Arabic/ }).click();
    await expect(projects).toContainText("مشروع تصوري / نظام حجز مواعيد");
    await expect(projects).toContainText("مشروع تصوري / موقع مطعم");
    await expect(projects).toContainText("مشروع تصوري / متجر إلكتروني");
  });

  test("the restaurant concept card opens the demo", async ({ page }) => {
    await page.goto("/");
    const link = page.locator('#projects a[href="/demo/restaurant"]');
    await link.scrollIntoViewIfNeeded();
    await link.click();
    await expect(page).toHaveURL(/\/demo\/restaurant$/);
    await expect(page.getByRole("note")).toContainText("نموذج تجريبي");
  });

  test("business card links to /shops, the demo and WhatsApp", async ({ page }) => {
    await page.goto("/");
    const card = page.locator("#services");
    await expect(card.locator('a[href="/shops"]')).toBeVisible();
    await expect(card.locator('a[href="/demo/gift-shop"]')).toBeVisible();
    const wa = parseWhatsApp(await card.locator('a[href^="https://wa.me/"]').getAttribute("href"));
    expect(wa.number).toBe(WHATSAPP_NUMBER);
    expect(wa.text).toBe(MESSAGES.general);
  });

  test("WhatsApp contact uses the language-appropriate message", async ({ page }) => {
    await page.goto("/");
    const floating = page.locator('a.fixed[href^="https://wa.me/"]');
    await expect(floating).toHaveAttribute("aria-label", /WhatsApp/);
    expect(parseWhatsApp(await floating.getAttribute("href")).text).toBe(MESSAGES.portfolio);
    const contact = page.locator('#contact-section a[href^="https://wa.me/"]');
    expect(parseWhatsApp(await contact.getAttribute("href")).text).toBe(MESSAGES.portfolio);

    await page.getByRole("button", { name: /Switch language to Arabic/ }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    expect(parseWhatsApp(await floating.getAttribute("href")).text).toBe(MESSAGES.general);
  });
});

test.describe("contact form spam protection", () => {
  async function fillContactForm(page: import("@playwright/test").Page) {
    await page.locator("#name").fill("Playwright");
    await page.locator("#email").fill("test@example.com");
    await page.locator("#message").fill("Automated test message");
  }

  test("drops honeypot submissions without contacting EmailJS", async ({ page }) => {
    const emailjsRequests: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("api.emailjs.com")) emailjsRequests.push(r.url());
    });
    await page.goto("/");
    await fillContactForm(page);
    await page.locator("#company").fill("spam-bot", { force: true });
    await page.waitForTimeout(1700);
    await page.locator("#contact-section form button[type=submit]").click();
    await expect(page.locator(".swal2-title")).toHaveText("Message Sent!");
    expect(emailjsRequests).toEqual([]);
  });

  test("refuses to send from a headless browser (EmailJS blockHeadless)", async ({ page }) => {
    const emailjsRequests: string[] = [];
    page.on("request", (r) => {
      if (r.url().includes("api.emailjs.com")) emailjsRequests.push(r.url());
    });
    await page.goto("/");
    await fillContactForm(page);
    await page.waitForTimeout(1700);
    await page.locator("#contact-section form button[type=submit]").click();
    await expect(page.locator(".swal2-title")).toHaveText("Error!");
    expect(emailjsRequests).toEqual([]);
  });
});
