import { test, expect, WHATSAPP_NUMBER, parseWhatsApp, type Page } from "./fixtures";

const CONSULT_MESSAGE = "أهلاً أحمد، شفت نماذج المواقع وعايز أتكلم عن موقع مناسب لنشاطي.";
const BOOKING_MESSAGE = "أهلاً أحمد، مهتم بـ «نظام حجز مواعيد» لنشاطي وعايز أعرف التفاصيل.";

const DEMOS = [
  {
    id: "store",
    name: "متجر هدايا «فرحة»",
    category: "متجر إلكتروني",
    cta: "استعرض المتجر التجريبي",
    href: "/demo/gift-shop",
    features: ["كتالوج منتجات بالأقسام", "بحث وفلترة في المنتجات", "سلة مشتريات وإتمام طلب", "لوحة تحكم للمنتجات والطلبات"],
  },
  {
    id: "booking",
    name: "عيادات «لومينا» للأسنان",
    category: "نظام حجز مواعيد",
    cta: "استعرض نظام الحجز",
    href: "/demo/dental-clinic",
    features: ["حجز مواعيد أونلاين", "صفحات للأطباء والتخصصات", "جدولة المواعيد وتعديلها وإلغاؤها", "لوحة تحكم لإدارة العيادة"],
  },
  {
    id: "restaurant",
    name: "مطعم «سُفرة»",
    category: "موقع مطعم",
    cta: "استعرض موقع المطعم",
    href: "/demo/restaurant",
    features: ["منيو رقمي تفاعلي", "منيو QR للترابيزات", "تجربة طلب أونلاين", "حجز ترابيزات", "لوحة تحكم للمنيو والطلبات والفروع"],
  },
];

/** Waits for every image inside `scope` to finish loading with real pixels. */
async function expectImagesLoaded(page: Page, scope: string) {
  const images = page.locator(`${scope} img`);
  expect(await images.count()).toBeGreaterThan(0);
  for (const img of await images.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
  }
}

test.describe("/shops demo showcase", () => {
  test("shows the three demos with their category, features and real screenshots", async ({ page }) => {
    await page.goto("/shops");
    const section = page.locator("section#demo");
    await expect(section.getByRole("heading", { level: 2 })).toHaveText("3 أنواع بيزنس، 3 حلول مختلفة");
    await expect(section.locator("[data-demo]")).toHaveCount(3);
    for (const demo of DEMOS) {
      const card = section.locator(`[data-demo="${demo.id}"]`);
      await expect(card.getByRole("heading", { level: 3 })).toHaveText(demo.name);
      await expect(card).toContainText(demo.category);
      await expect(card).toContainText("مشروع تصوري");
      for (const f of demo.features) await expect(card).toContainText(f);
      await expect(card.getByRole("link", { name: demo.cta })).toHaveAttribute("href", demo.href);
      await expect(card.getByRole("link", { name: "شوف لوحة التحكم" })).toHaveAttribute("href", `${demo.href}/admin`);
      await expectImagesLoaded(page, `section#demo [data-demo="${demo.id}"]`);
    }
    await expect(section).toContainText("مش مواقع لعملاء حقيقيين");
  });

  for (const demo of DEMOS) {
    test(`the ${demo.id} card opens ${demo.href}`, async ({ page }) => {
      await page.goto("/shops");
      await page.locator(`[data-demo="${demo.id}"]`).getByRole("link", { name: demo.cta }).click();
      await expect(page).toHaveURL(new RegExp(`${demo.href}$`));
      // Every demo shows its own demo notice once loaded.
      await expect(page.getByRole("note")).toContainText("نموذج تجريبي");
    });
  }

  test("conversion section invites visitors to WhatsApp with the configured number", async ({ page }) => {
    await page.goto("/shops");
    const consult = page.locator("section#consult");
    await expect(consult.getByRole("heading", { level: 2 })).toHaveText("كل بيزنس ليه طريقته.");
    const link = consult.getByTestId("consult-whatsapp");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    const wa = parseWhatsApp(await link.getAttribute("href"));
    expect(wa).toMatchObject({ number: WHATSAPP_NUMBER, text: CONSULT_MESSAGE });
    await expect(consult.getByRole("link", { name: "شوف الخدمات والباقات" })).toHaveAttribute("href", "#packages");
    // The conversion section follows the demos and the real projects.
    const order = await page.evaluate(() => [...document.querySelectorAll("main > section")].map((s) => s.id).filter(Boolean));
    expect(order.indexOf("real-projects")).toBe(order.indexOf("demo") + 1);
    expect(order.indexOf("consult")).toBe(order.indexOf("real-projects") + 1);
  });

  test("services cover business websites, catalogs/stores and booking systems (custom quote)", async ({ page }) => {
    await page.goto("/shops");
    const groups = page.getByTestId("service-groups");
    await expect(groups.locator("[data-group]")).toHaveCount(3);
    await expect(groups.locator('[data-group="A"]')).toContainText("مواقع الشركات والأنشطة");
    await expect(groups.locator('[data-group="B"]')).toContainText("كتالوجات ومتاجر إلكترونية");
    await expect(groups.locator('[data-group="C"]')).toContainText("أنظمة حجز المواعيد");
    await expect(groups.locator('[data-group="C"] a')).toHaveAttribute("href", "/demo/dental-clinic");

    const booking = page.locator('#packages [data-package="booking"]');
    await expect(booking.getByRole("heading", { level: 3 })).toHaveText("نظام حجز مواعيد");
    await expect(booking).toContainText("السعر حسب احتياجات نشاطك");
    // No fixed price is published for booking systems.
    await expect(booking).not.toContainText("يبدأ من");
    expect(await booking.textContent()).not.toMatch(/\d{1,3},\d{3}/);
    for (const f of ["حجز مواعيد أونلاين", "إدارة الخدمات وفريق العمل", "لوحة تحكم لإدارة الحجوزات"]) await expect(booking).toContainText(f);
    const wa = parseWhatsApp(await booking.locator('a[href^="https://wa.me/"]').getAttribute("href"));
    expect(wa).toMatchObject({ number: WHATSAPP_NUMBER, text: BOOKING_MESSAGE });

    // Existing prices are unchanged.
    await expect(page.locator('#packages [data-package="business"]')).toContainText("5,000");
    await expect(page.locator('#packages [data-package="catalog"]')).toContainText("10,000");
    await expect(page.locator('#packages [data-package="store"]')).toContainText("السعر حسب احتياجات مشروعك");
    await expect(page.locator("#packages [data-package]")).toHaveCount(4);
  });

  test("the showcase, conversion and services are translated to English", async ({ page }) => {
    await page.goto("/shops");
    await page.getByRole("button", { name: "Switch to English" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    const section = page.locator("section#demo");
    await expect(section.getByRole("heading", { level: 2 })).toHaveText("Three kinds of business, three different solutions");
    for (const [id, name, cta] of [
      ["store", "Farha Gift Shop", "Explore the store demo"],
      ["booking", "Lumina Dental", "Explore the booking system"],
      ["restaurant", "Sofra Kitchen", "Explore the restaurant site"],
    ]) {
      const card = section.locator(`[data-demo="${id}"]`);
      await expect(card.getByRole("heading", { level: 3 })).toHaveText(name);
      await expect(card).toContainText("Concept project");
      await expect(card.getByRole("link", { name: cta })).toBeVisible();
    }
    await expect(page.locator("section#consult")).toContainText("Every business works its own way.");
    await expect(page.locator('#packages [data-package="booking"]')).toContainText("Appointment Booking System");
    await expect(page.locator('#packages [data-package="booking"]')).toContainText("Custom quote based on your needs");
    // Arabic text never shows inside the translated cards.
    expect(await section.locator("[data-demo] h3").allTextContents()).not.toContainEqual(expect.stringMatching(/[؀-ۿ]/));
  });
});
