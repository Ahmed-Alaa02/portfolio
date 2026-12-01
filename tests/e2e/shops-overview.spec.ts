import { test, expect } from "./fixtures";

/* Hero, "suitable for" tiles and the three dashboards on /shops. */

const HERO = [
  { id: "store", label: "متجر إلكتروني", href: "/demo/gift-shop", src: /hero%2Ffarha/ },
  { id: "booking", label: "حجز مواعيد", href: "/demo/dental-clinic", src: /hero%2Flumina/ },
  { id: "restaurant", label: "موقع مطعم", href: "/demo/restaurant", src: /hero%2Fsofra-mobile/ },
];

const AUDIENCES = [
  ["المتاجر والبراندات", "كتالوج أو متجر إلكتروني"],
  ["العيادات والمراكز الطبية", "نظام حجز مواعيد"],
  ["المطاعم والكافيهات", "منيو وطلبات وحجوزات"],
  ["مراكز التجميل والخدمات الشخصية", "نظام حجز مواعيد"],
  ["الشركات ومقدمو الخدمات", "موقع تعريفي"],
];

const DASHBOARDS = [
  { id: "store", name: "متجر «فرحة»", href: "/demo/gift-shop", views: [["نظرة عامة", /dashboard-overview/], ["المنتجات والأسعار", /dashboard-products/], ["الأقسام", /dashboard-categories/], ["الطلبات", /dashboard-orders/]] },
  { id: "booking", name: "عيادات «لومينا»", href: "/demo/dental-clinic", views: [["جدول اليوم", /lumina-calendar/], ["المواعيد", /lumina-appointments/], ["الأطباء", /lumina-doctors/], ["الخدمات", /lumina-services/]] },
  { id: "restaurant", name: "مطعم «سُفرة»", href: "/demo/restaurant", views: [["الطلبات", /sofra-orders/], ["المنيو", /sofra-menu/], ["الحجوزات", /sofra-reservations/], ["الفروع", /sofra-branches/]] },
] as const;

test.describe("/shops hero, audiences and dashboards", () => {
  test("the hero shows all three demos with real screenshots and links", async ({ page }) => {
    await page.goto("/shops");
    const hero = page.getByTestId("hero-previews");
    await expect(hero.locator("[data-preview]")).toHaveCount(3);
    for (const p of HERO) {
      const link = hero.locator(`[data-preview="${p.id}"]`);
      await expect(link).toHaveAttribute("href", p.href);
      await expect(link).toContainText(p.label);
      const img = link.locator("img");
      await expect(img).toHaveAttribute("src", p.src);
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
    }
    // No longer a gift-shop-only hero.
    await expect(page.locator("main section").first()).not.toContainText("شوف نموذج متجر الهدايا");
  });

  for (const p of HERO) {
    test(`the ${p.id} hero preview opens ${p.href}`, async ({ page }) => {
      await page.goto("/shops");
      // The previews overlap, so click the visible label like a visitor would.
      await page.getByTestId("hero-previews").locator(`[data-preview="${p.id}"]`).getByText(p.label).click();
      await expect(page).toHaveURL(new RegExp(`${p.href}$`));
      await expect(page.getByRole("note")).toContainText("نموذج تجريبي");
    });
  }

  test("'suitable for' covers stores, clinics, restaurants, beauty and companies with the right solution", async ({ page }) => {
    await page.goto("/shops");
    const tiles = page.getByTestId("audiences").locator("li");
    await expect(tiles).toHaveCount(5);
    for (let i = 0; i < AUDIENCES.length; i++) {
      const [title, solution] = AUDIENCES[i];
      await expect(tiles.nth(i).getByRole("heading", { level: 3 })).toHaveText(title);
      await expect(tiles.nth(i)).toContainText(solution);
    }
    // Only the store tile mentions an online store.
    const withStore = await tiles.evaluateAll((els) => els.filter((e) => e.textContent?.includes("متجر")).length);
    expect(withStore).toBe(1);
  });

  test("the three dashboards switch, show their own screens and link to their demo", async ({ page }) => {
    await page.goto("/shops");
    await page.locator("#dashboard").scrollIntoViewIfNeeded();
    const tabs = page.locator("#dashboard").getByRole("tab");
    await expect(tabs).toHaveCount(3);
    const panel = page.locator("#dash-panel");
    for (const d of DASHBOARDS) {
      const tab = tabs.filter({ hasText: d.name });
      await tab.click();
      await expect(tab).toHaveAttribute("aria-selected", "true");
      await expect(panel).toHaveAttribute("data-dashboard", d.id);
      await expect(panel.getByRole("heading", { level: 3 })).toHaveText(d.name);
      await expect(panel.getByRole("link", { name: "جرّب لوحة التحكم" })).toHaveAttribute("href", `${d.href}/admin`);
      await expect(panel.getByRole("link", { name: "شوف الموقع" })).toHaveAttribute("href", d.href);
      for (const [label, src] of d.views) {
        await panel.getByRole("button", { name: label, exact: true }).click();
        const img = panel.locator("img");
        await expect(img).toHaveAttribute("src", src);
        await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
      }
    }
    // Each dashboard keeps its own view when switching back.
    await tabs.filter({ hasText: "عيادات «لومينا»" }).click();
    await expect(panel.locator("img")).toHaveAttribute("src", /lumina-services/);
  });

  test("dashboard links open the demo admin", async ({ page }) => {
    await page.goto("/shops");
    await page.locator("#dashboard").scrollIntoViewIfNeeded();
    await page.locator("#dashboard").getByRole("tab", { name: /مطعم «سُفرة»/ }).click();
    await page.locator("#dash-panel").getByRole("link", { name: "جرّب لوحة التحكم" }).click();
    await expect(page).toHaveURL(/\/demo\/restaurant\/admin$/);
  });

  test("hero, audiences and dashboards are translated to English", async ({ page }) => {
    await page.goto("/shops");
    await page.getByRole("button", { name: "Switch to English" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    const hero = page.getByTestId("hero-previews");
    for (const label of ["Online store", "Appointment booking", "Restaurant website"]) await expect(hero).toContainText(label);
    const tiles = page.getByTestId("audiences");
    for (const t of ["Shops & brands", "Clinics & medical centres", "Restaurants & cafés", "Beauty & personal services", "Companies & service providers"]) {
      await expect(tiles).toContainText(t);
    }
    await page.locator("#dashboard").scrollIntoViewIfNeeded();
    const tabs = page.locator("#dashboard").getByRole("tab");
    await expect(tabs).toHaveText([/Farha Gift Shop/, /Lumina Dental/, /Sofra Kitchen/]);
    await tabs.filter({ hasText: "Sofra Kitchen" }).click();
    await expect(page.locator("#dash-panel")).toContainText("Mark dishes as sold out instantly");
    await expect(page.locator("#dash-panel").getByRole("button", { name: "Menu", exact: true })).toBeVisible();
  });
});
