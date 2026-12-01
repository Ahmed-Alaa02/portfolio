import { test, expect, WHATSAPP_NUMBER, parseWhatsApp, type Page } from "./fixtures";

const BASE = "/demo/dental-clinic";
const CLINIC_MESSAGE = "أهلاً أحمد، شفت نموذج عيادة الأسنان وعايز أعرف إمكانية تنفيذ موقع حجز مواعيد مشابه لعيادتي.";
const CLINIC_MESSAGE_EN =
  "Hi Ahmed, I saw the dental clinic demo and would like to discuss a similar appointment-booking website for my clinic.";

const NAME = "Playwright Visitor Qz";
const PHONE = "01098765432";

const next = (page: Page) => page.getByRole("button", { name: "التالي" }).click();

/** Books a check-up at the New Cairo branch through the wizard and returns the code. */
async function bookCheckup(page: Page) {
  await page.goto(`${BASE}/book`);
  await page.locator('label:has(input[name="service"][value="checkup"])').click();
  await next(page);
  await page.locator('label:has(input[name="branch"][value="tagamoa"])').click();
  await next(page);
  // The first day with free times is preselected.
  await expect(page.locator("[data-date][aria-checked=true]")).toHaveCount(1);
  await page.locator("[data-time]:not([disabled])").first().click();
  await next(page);
  await page.locator("#book-name").fill(NAME);
  await page.locator("#book-phone").fill(PHONE);
  await page.locator("#book-ack").check();
  await next(page);
  await expect(page.getByRole("heading", { name: "راجع الحجز" })).toBeVisible();
  await page.getByRole("button", { name: "تأكيد الحجز التجريبي" }).click();
  const code = (await page.getByTestId("booking-code").textContent())?.trim() ?? "";
  expect(code).toMatch(/^LM-\d{4}$/);
  return code;
}

async function sessionDump(page: Page) {
  return page.evaluate(() => JSON.stringify({ ...sessionStorage }));
}

test.describe("dental clinic demo", () => {
  test("is Arabic, right-to-left and labelled as a demo from the server HTML", async ({ page, request }) => {
    const html = await (await request.get(BASE)).text();
    expect(html).toContain('<html lang="ar" dir="rtl"');
    await page.goto(BASE);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("ابتسامة صحية تبدأ بحجز سهل.");
    await expect(page.getByRole("note")).toContainText("نموذج تجريبي");
    await expect(page.getByRole("note")).toContainText("العيادة والأطباء والأسعار والمواعيد افتراضية");
    await expect(page.getByRole("note").locator('a[href="/shops"]')).toBeVisible();
  });

  test("books an appointment end to end without storing personal details", async ({ page }) => {
    const code = await bookCheckup(page);
    await expect(page.locator("main")).toContainText("الاسم ورقم الموبايل اللي كتبتهم اتمسحوا");
    await expect(page.locator("main")).toContainText("محفوظة في جلسة المتصفح دي بس");

    const stored = await sessionDump(page);
    expect(stored).toContain(code);
    expect(stored).not.toContain(NAME);
    expect(stored).not.toContain(PHONE);
    expect(stored).not.toContain("98765432");
    const local = await page.evaluate(() => JSON.stringify({ ...localStorage }));
    expect(local).not.toContain(code);

    // The booking shows up in the admin preview, without a name.
    await page.getByRole("link", { name: "شوف الحجز في لوحة التحكم" }).click();
    const row = page.locator("[data-testid=appointments-list] li", { hasText: code });
    await expect(row).toContainText("حجزك التجريبي");
    await expect(row).toContainText("مؤكد");
  });

  test("validates the details step", async ({ page }) => {
    await page.goto(`${BASE}/book?service=checkup&branch=maadi`);
    // Service and branch come from the URL, so the wizard opens on the time step.
    await expect(page.locator("[data-date][aria-checked=true]")).toHaveCount(1);
    await page.locator("[data-time]:not([disabled])").first().click();
    await next(page);
    await page.locator("#book-phone").fill("12345");
    await next(page);
    await expect(page.locator("#err-name")).toBeVisible();
    await expect(page.locator("#err-phone")).toBeVisible();
    await expect(page.locator("#err-ack")).toBeVisible();
    await expect(page.locator("#book-name")).toBeFocused();
    // Arabic-Indic digits are accepted.
    await page.getByRole("button", { name: "املأ ببيانات تجريبية" }).click();
    await page.locator("#book-phone").fill("٠١١٢٣٤٥٦٧٨٩");
    await page.locator("#book-ack").check();
    await next(page);
    await expect(page.getByRole("heading", { name: "راجع الحجز" })).toBeVisible();
  });

  test("disables Fridays and booked times", async ({ page }) => {
    await page.goto(`${BASE}/book?service=checkup&branch=tagamoa`);
    const days = page.locator("[data-date]");
    await expect(days).toHaveCount(14);
    const dates = await days.evaluateAll((els) => els.map((e) => e.getAttribute("data-date")!));
    const friday = dates.find((d) => new Date(`${d}T12:00`).getDay() === 5)!;
    await expect(page.locator(`[data-date="${friday}"]`)).toBeDisabled();
    // Somewhere in the next two weeks, some times are already taken.
    let taken = 0;
    for (const date of dates.slice(0, 6)) {
      const day = page.locator(`[data-date="${date}"]`);
      if (await day.isDisabled()) continue;
      await day.click();
      taken += await page.locator("[data-time][disabled]").count();
    }
    expect(taken).toBeGreaterThan(0);
  });

  test("looks up, reschedules and cancels a booking by code", async ({ page }) => {
    const code = await bookCheckup(page);
    await page.goto(`${BASE}/my-booking`);
    await page.getByPlaceholder("LM-1234").fill(code.toLowerCase());
    await page.getByRole("button", { name: "ابحث" }).click();
    const card = page.getByTestId("booking-card");
    await expect(card).toContainText(code);

    const before = await card.textContent();
    await card.getByRole("button", { name: "تغيير المعاد" }).click();
    // Move to a different day: late in the evening the original time can be
    // the only free one left today, which wouldn't change anything.
    await card.locator("[data-date]:not([disabled])").last().click();
    const free = card.locator("[data-time]:not([disabled])");
    await free.first().click();
    await card.getByRole("button", { name: "تأكيد المعاد الجديد" }).click();
    await expect(page.getByRole("status").filter({ hasText: "تم تغيير المعاد" })).toBeVisible();
    await expect(card).not.toHaveText(before ?? "");

    await card.getByRole("button", { name: "إلغاء الحجز" }).click();
    await card.getByRole("button", { name: "أيوه، الغي الحجز" }).click();
    await expect(card).toContainText("ملغي");
    await expect(card).toContainText("الحجز ده مش ممكن يتعدل");

    // Unknown codes explain that demo bookings are session-only.
    await page.getByPlaceholder("LM-1234").fill("LM-0000");
    await page.getByRole("button", { name: "ابحث" }).click();
    await expect(page.getByRole("status").filter({ hasText: "مفيش حجز بالكود ده" })).toBeVisible();
  });

  test("admin changes are reflected on the site for this session", async ({ page }) => {
    await page.goto(`${BASE}/admin?tab=services`);
    await page.getByRole("switch", { name: /تبييض الأسنان/ }).click();
    await expect(page.locator('[data-service="whitening"]')).toContainText("مخفية من الموقع");

    await page.goto(`${BASE}/services`);
    await expect(page.locator(`a[href="${BASE}/services/whitening"]`)).toHaveCount(0);
    await page.goto(`${BASE}/services/whitening`);
    await expect(page.locator("main")).toContainText("الخدمة دي مش متاحة للحجز حاليًا");

    // Pausing the only orthodontist removes orthodontics from booking.
    await page.goto(`${BASE}/admin?tab=doctors`);
    await page.getByRole("switch", { name: /كريم عادل/ }).click();
    await page.goto(`${BASE}/book`);
    await expect(page.locator('input[name="service"][value="checkup"]')).toHaveCount(1);
    await expect(page.locator('input[name="service"][value="orthodontics"]')).toHaveCount(0);
    await expect(page.locator('input[name="service"][value="whitening"]')).toHaveCount(0);

    // Restoring sample data brings everything back.
    await page.goto(`${BASE}/admin?tab=services`);
    await page.getByRole("button", { name: "استرجاع البيانات الأصلية" }).first().click();
    await page.getByRole("dialog").getByRole("button", { name: "استرجاع البيانات الأصلية" }).click();
    await expect(page.locator('[data-service="whitening"]')).toContainText("ظاهرة ومتاحة للحجز");
    expect(await sessionDump(page)).not.toContain("lumina-demo-catalog");
  });

  test("admin calendar and status changes", async ({ page }) => {
    await page.goto(`${BASE}/admin`);
    await expect(page.getByRole("tab", { name: "جدول اليوم" })).toHaveAttribute("aria-selected", "true");
    // Step forward to a working day if today is a Friday.
    if (!(await page.getByTestId("day-calendar").isVisible().catch(() => false))) {
      await page.getByRole("button", { name: "اليوم اللي بعده" }).click();
    }
    const block = page.locator("[data-testid=day-calendar] [data-appointment]").first();
    await block.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toContainText("تفاصيل الموعد");
    await dialog.getByRole("button", { name: "لم يحضر", exact: true }).click();
    await expect(dialog.getByRole("button", { name: "لم يحضر", exact: true })).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    // Kept for the session.
    await page.reload();
    const patches = await page.evaluate(() => JSON.parse(sessionStorage.getItem("lumina-demo-bookings") ?? "{}").patches ?? {});
    expect(Object.values(patches)).toContainEqual({ status: "no-show" });
  });

  test("switches to English and keeps it across pages for the session only", async ({ page }) => {
    await page.goto(BASE);
    await page.getByRole("button", { name: "Switch to English" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("A healthy smile starts with an easy booking.");
    await page.locator(`header a[href="${BASE}/services"]`).first().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Services & prices");
    await page.goto(`${BASE}/doctors`);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Doctors");
    const stored = await page.evaluate(() => ({
      session: sessionStorage.getItem("lumina-language"),
      local: [localStorage.getItem("lumina-language"), localStorage.getItem("shops-language"), localStorage.getItem("language")],
    }));
    expect(stored).toEqual({ session: "en", local: [null, null, null] });
    const wa = parseWhatsApp(await page.locator('a.fixed[href^="https://wa.me/"]').getAttribute("href"));
    expect(wa.text).toBe(CLINIC_MESSAGE_EN);
  });

  test("an English session never shows the Arabic prerender, even for a frame", async ({ page }) => {
    await page.goto(BASE);
    await expect(page.locator("html")).not.toHaveAttribute("data-lang-pending", /.*/);
    await page.getByRole("button", { name: "Switch to English" }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    // Record what every frame would paint while the next pages load.
    await page.addInitScript(() => {
      const w = window as unknown as { __frames: { t: number; hidden: boolean; dir: string; text: string }[] };
      w.__frames = [];
      const sample = () => {
        // Only text the browser would actually paint counts.
        const shown = [document.querySelector("h1"), document.querySelector('[role="note"]')].filter(
          (el): el is Element => !!el && getComputedStyle(el).visibility === "visible",
        );
        w.__frames.push({
          t: performance.now(),
          hidden: shown.length === 0,
          dir: document.documentElement.dir,
          text: shown.map((el) => el.textContent ?? "").join(" "),
        });
        if (w.__frames.length < 400) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });

    for (const [path, heading] of [
      [BASE, "A healthy smile starts with an easy booking."],
      [`${BASE}/services/checkup`, "Check-up & exam"],
      [`${BASE}/book`, "Book an appointment"],
      [`${BASE}/admin`, "Today's schedule"],
    ]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
      await expect(page.locator("html")).not.toHaveAttribute("data-lang-pending", /.*/);
      const frames = await page.evaluate(() => (window as unknown as { __frames: { t: number; hidden: boolean; dir: string; text: string }[] }).__frames);
      expect(frames.length).toBeGreaterThan(0);
      expect(frames.every((f) => f.dir === "ltr"), `${path}: right-to-left frame`).toBe(true);
      const shownArabic = frames.filter((f) => !f.hidden && /[؀-ۿ]/.test(f.text));
      expect(shownArabic, `${path}: Arabic copy visible in an English session`).toEqual([]);
      // Revealed well before the 3 s safety timeout.
      const firstShown = frames.find((f) => !f.hidden);
      expect(firstShown?.t ?? Infinity).toBeLessThan(2500);
    }
  });

  test("WhatsApp links go to the developer's existing number, clearly labelled", async ({ page }) => {
    await page.goto(`${BASE}/contact`);
    const links = page.locator('a[href^="https://wa.me/"]');
    expect(await links.count()).toBeGreaterThanOrEqual(1);
    for (const link of await links.all()) {
      const wa = parseWhatsApp(await link.getAttribute("href"));
      expect(wa.number).toBe(WHATSAPP_NUMBER);
      expect(wa.text).toBe(CLINIC_MESSAGE);
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
    await expect(page.locator("main")).toContainText("ده مش رقم العيادة");
    // The clinic's own call button is a disabled placeholder.
    await expect(page.getByRole("button", { name: "اتصل بالعيادة" }).first()).toBeDisabled();
    // No tel: links or real phone numbers for the fictional clinic.
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  });

  test("the next-available card links into the details step", async ({ page }) => {
    await page.goto(BASE);
    const link = page.locator(`a[href^="${BASE}/book?service=checkup"]`).first();
    await expect(link).toBeVisible();
    await link.click();
    await expect(page.getByRole("heading", { name: "بياناتك" })).toBeVisible();
  });
});
