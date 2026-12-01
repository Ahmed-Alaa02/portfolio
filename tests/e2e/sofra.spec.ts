import { test, expect, WHATSAPP_NUMBER, parseWhatsApp, type Page } from "./fixtures";

const BASE = "/demo/restaurant";
const RESTAURANT_MESSAGE = "أهلاً أحمد، شفت نموذج المطعم وعايز أعرف إمكانية تنفيذ موقع بمنيو وطلبات وحجوزات لمطعمي.";
const NAME = "Playwright Diner Qx";
const PHONE = "01234567890";
const ADDRESS = "Playwright Street 77";

const dialog = (page: Page) => page.getByRole("dialog");

async function addDish(page: Page, id: string, opts: { size?: string; extras?: string[]; plus?: number } = {}) {
  await page.locator(`[data-dish="${id}"] button`).first().click();
  const d = dialog(page);
  await expect(d).toBeVisible();
  if (opts.size) await d.locator("label", { hasText: opts.size }).click();
  for (const x of opts.extras ?? []) await d.locator("label", { hasText: x }).click();
  for (let i = 0; i < (opts.plus ?? 0); i++) await d.getByRole("button", { name: "زوّد واحد" }).click();
  await d.getByRole("button", { name: /أضف للسلة/ }).click();
  await expect(d).toHaveCount(0);
}

const totals = async (page: Page) => ({
  subtotal: Number(await page.locator("[data-testid=totals] dd").first().getAttribute("data-value")),
  total: Number(await page.getByTestId("total").getAttribute("data-value")),
});

const session = (page: Page) => page.evaluate(() => JSON.stringify({ ...sessionStorage }));

test.describe("restaurant demo", () => {
  test("homepage is Arabic, labelled as a demo and links to the main actions", async ({ page, request }) => {
    const html = await (await request.get(BASE)).text();
    expect(html).toContain('<html lang="ar" dir="rtl"');
    await page.goto(BASE);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("أكل البيت، على سُفرتك.");
    await expect(page.getByRole("note")).toContainText("المطعم والفروع والأصناف والأسعار افتراضية");
    // Every branch shows an open/closed status computed from its hours.
    for (const id of ["zamalek", "heliopolis", "zayed"]) {
      await expect(page.locator(`section [data-branch="${id}"] [data-open]`)).toHaveCount(1);
    }
    await page.getByRole("link", { name: "اطلب من المنيو" }).click();
    await expect(page).toHaveURL(/\/menu$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("المنيو");
    await page.goto(BASE);
    // Wait until the page is interactive (statuses render after hydration).
    await expect(page.locator("main [data-open]").first()).toBeVisible();
    // The hero is bottom-aligned, so its buttons shift when the display font arrives.
    await page.evaluate(() => document.fonts.ready);
    await page.getByRole("main").getByRole("link", { name: "احجز ترابيزة" }).first().click();
    await expect(page).toHaveURL(/\/reserve$/);
    await page.locator('header a[href$="/branches"]').first().click();
    await expect(page.locator("[data-branch]")).toHaveCount(3);
  });

  test("menu search and dietary filters", async ({ page }) => {
    await page.goto(`${BASE}/menu`);
    await expect(page.locator("[data-dish]")).toHaveCount(30);
    // Every dish has a real photo (no designed placeholder tiles).
    await expect(page.locator("[data-dish] img")).toHaveCount(30);
    await expect(page.locator('[data-dish] [role="img"]')).toHaveCount(0);
    await page.getByRole("searchbox").fill("كشري");
    await expect(page.locator("[data-dish]")).toHaveCount(1);
    await expect(page.locator('[data-dish="koshari"]')).toBeVisible();
    // English names and descriptions match too (the mixed grill includes kofta).
    await page.getByRole("searchbox").fill("kofta");
    await expect(page.locator("[data-dish]")).toHaveCount(2);
    expect(await page.locator("[data-dish]").evaluateAll((els) => els.map((e) => e.getAttribute("data-dish")).sort())).toEqual(["kofta", "mixed-grill"]);
    await page.getByRole("searchbox").fill("");
    await page.getByRole("button", { name: "حار", exact: true }).click();
    const spicy = await page.locator("[data-dish]").evaluateAll((els) => els.map((e) => e.getAttribute("data-dish")));
    expect(spicy.sort()).toEqual(["half-chicken", "hawawshi"]);
    await page.getByRole("searchbox").fill("حلويات غير موجودة");
    await expect(page.getByText("مفيش أطباق بالبحث أو الفلاتر دي.")).toBeVisible();
    await page.getByRole("button", { name: "امسح البحث والفلاتر" }).click();
    await expect(page.locator("[data-dish]")).toHaveCount(30);
    // Sticky section navigation jumps to a section.
    const strip = page.getByRole("navigation", { name: "أقسام المنيو" });
    await strip.getByRole("link", { name: "حلويات" }).click();
    await expect(page).toHaveURL(/#cat-desserts$/);
    await expect(strip.getByRole("link", { name: "حلويات" })).toHaveAttribute("aria-current", "true");
  });

  test("the section strip highlights the section being read, including the last one", async ({ page }) => {
    await page.goto(`${BASE}/menu`);
    const strip = page.getByRole("navigation", { name: "أقسام المنيو" });
    const current = strip.locator('[aria-current="true"]');
    await expect(current).toHaveText("مقبلات وشوربة");
    // Jumping straight to the last section.
    await strip.getByRole("link", { name: "مشروبات" }).click();
    await expect(current).toHaveText("مشروبات");
    // Scrolling to the very bottom.
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(current).toHaveText("مقبلات وشوربة");
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await expect(current).toHaveText("مشروبات");
    // Scrolling back up into the middle of the menu.
    await page.locator("#cat-grills").evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 150));
    await expect(current).toHaveText("مشويات على الفحم");
  });

  test("dish sizes, extras and quantities give correct basket totals", async ({ page }) => {
    await page.goto(`${BASE}/menu`);
    await page.locator('[data-dish="koshari"] button').first().click();
    const d = dialog(page);
    await expect(d.getByRole("button", { name: /أضف للسلة/ })).toContainText("85");
    await d.locator("label", { hasText: "وسط" }).click();
    await d.locator("label", { hasText: "بصل محمّر زيادة" }).click();
    await d.getByRole("button", { name: "زوّد واحد" }).click();
    // (110 + 15) × 2
    await expect(d.getByRole("button", { name: /أضف للسلة/ })).toContainText("250");
    await d.getByRole("button", { name: /أضف للسلة/ }).click();
    await addDish(page, "kofta", { size: "نص كيلو" });
    await expect(page.getByTestId("basket-bar")).toContainText("790");

    await page.goto(`${BASE}/basket`);
    expect(await totals(page)).toEqual({ subtotal: 790, total: 790 });
    await page.locator('[data-line="koshari"]').getByRole("button", { name: "زوّد واحد" }).click();
    expect(await totals(page)).toEqual({ subtotal: 915, total: 915 });
    await page.locator('[data-line="kofta"]').getByRole("button", { name: "قلّل واحد" }).click();
    await expect(page.locator('[data-line="kofta"]')).toHaveCount(0);
    expect(await totals(page)).toEqual({ subtotal: 375, total: 375 });
  });

  test("pickup order is simulated, reaches the admin and stores no personal details", async ({ page }) => {
    await page.goto(`${BASE}/menu`);
    await addDish(page, "taameya");
    await page.goto(`${BASE}/basket`);
    await page.locator("#co-name").fill(NAME);
    await page.locator("#co-phone").fill(PHONE);
    await page.locator("#co-ack").check();
    await page.getByRole("button", { name: "تأكيد الطلب التجريبي" }).click();
    await expect(page).toHaveURL(/\/order\?code=SF-\d{4}$/);
    const code = (await page.getByTestId("order-code").textContent())!.trim();
    await expect(page.getByTestId("order-status")).toHaveAttribute("data-status", "new");
    await expect(page.locator("main")).toContainText("بيانات التواصل اللي كتبتها اتمسحت");

    const stored = await session(page);
    expect(stored).toContain(code);
    for (const secret of [NAME, PHONE, "34567890"]) expect(stored).not.toContain(secret);

    await page.getByRole("link", { name: "غيّر الحالة من لوحة التحكم" }).click();
    const card = page.locator(`[data-testid=orders-board] [data-code="${code}"]`);
    await expect(card).toContainText("طلبك التجريبي");
    await card.getByRole("button", { name: /حرّكه لـ/ }).click();
    await expect(card).toHaveAttribute("data-status", "preparing");
    // The order page follows the admin's change.
    await page.goto(`${BASE}/order?code=${code}`);
    await expect(page.getByTestId("order-status")).toHaveAttribute("data-status", "preparing");
  });

  test("delivery order validates the form and adds the area's fee", async ({ page }) => {
    await page.goto(`${BASE}/menu`);
    await addDish(page, "mixed-grill");
    await page.goto(`${BASE}/basket`);
    await page.locator("label", { hasText: "توصيل" }).first().click();
    await page.getByRole("button", { name: "تأكيد الطلب التجريبي" }).click();
    for (const id of ["zone", "name", "phone", "address", "ack"]) await expect(page.locator(`#err-${id}`)).toBeVisible();
    await expect(page.locator("#co-zone")).toBeFocused();

    await page.locator("#co-zone").selectOption("zamalek:mohandessin");
    expect(await totals(page)).toEqual({ subtotal: 980, total: 1025 });
    await page.locator("#co-name").fill(NAME);
    await page.locator("#co-phone").fill(PHONE);
    await page.locator("#co-address").fill(ADDRESS);
    await page.locator("#co-ack").check();
    await page.getByRole("button", { name: "تأكيد الطلب التجريبي" }).click();
    await expect(page.getByTestId("order-code")).toHaveText(/SF-\d{4}/);
    await expect(page.locator("main")).toContainText("المهندسين");
    const stored = await session(page);
    for (const secret of [NAME, PHONE, ADDRESS]) expect(stored).not.toContain(secret);
  });

  test("WhatsApp order goes to the developer's number as a labelled demo order", async ({ page }) => {
    await page.goto(`${BASE}/menu`);
    await addDish(page, "koshari", { size: "كبير" });
    await page.goto(`${BASE}/basket`);
    await page.locator("#co-name").fill(NAME);
    const link = page.getByTestId("whatsapp-order");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    const wa = parseWhatsApp(await link.getAttribute("href"));
    expect(wa.number).toBe(WHATSAPP_NUMBER);
    expect(wa.text).toContain("طلب تجريبي من نموذج مطعم سُفرة");
    expect(wa.text).toContain("مش طلب حقيقي");
    expect(wa.text).toContain("كشري سُفرة (كبير)");
    expect(wa.text).toContain("140 ج.م");
    expect(wa.text).not.toContain(NAME);
    // The floating contact button uses the restaurant-demo message.
    const floating = parseWhatsApp(await page.locator('a.fixed[href^="https://wa.me/"]').getAttribute("href"));
    expect(floating).toMatchObject({ number: WHATSAPP_NUMBER, text: RESTAURANT_MESSAGE });
  });

  test("QR table mode sends a dine-in order to the waiter without personal details", async ({ page }) => {
    await page.goto(`${BASE}/menu?table=12&branch=heliopolis`);
    const banner = page.getByTestId("table-banner");
    await expect(banner).toContainText("ترابيزة 12");
    await expect(banner).toContainText("سُفرة مصر الجديدة");
    await expect(banner).toContainText("مفيش طلب هيوصل لأي مطعم حقيقي");
    await banner.getByRole("button", { name: "نادي الجرسون" }).click();
    const waiterToast = page.getByRole("status").filter({ hasText: "تم نداء الجرسون لترابيزة 12 (تجريبي)" });
    // The toast is a compact pill near the top, not stretched down the page.
    // Measured in one step: the toast disappears after a few seconds.
    const box = await waiterToast.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { height: r.height, y: r.top };
    });
    expect(box.height).toBeLessThan(80);
    expect(box.y).toBeLessThan(200);

    await addDish(page, "karkade");
    const addedToast = page.getByRole("status").filter({ hasText: "اتضاف للسلة" });
    await expect(addedToast).toBeVisible();
    expect(await addedToast.evaluate((el) => el.getBoundingClientRect().height)).toBeLessThan(80);
    await page.goto(`${BASE}/basket`);
    await expect(page.locator("#co-name")).toHaveCount(0);
    await page.getByRole("button", { name: "ابعت الطلب للجرسون (تجريبي)" }).click();
    await expect(page.getByTestId("order-code")).toHaveText(/SF-\d{4}/);
    await expect(page.locator("main")).toContainText("على الترابيزة");
    await expect(page.locator("main")).toContainText("ترابيزة 12");

    // Table mode stays on until the visitor leaves it.
    await page.goto(`${BASE}/menu`);
    await page.getByRole("button", { name: "اخرج من وضع الترابيزة" }).click();
    await expect(page.getByTestId("table-banner")).toHaveCount(0);
    await page.goto(`${BASE}/menu?table=99`);
    await expect(page.getByTestId("table-banner")).toHaveCount(0);
  });

  test("reservation validates and confirms a demo booking", async ({ page }) => {
    await page.goto(`${BASE}/reserve?branch=zayed`);
    await expect(page.locator('input[name="branch"][value="zayed"]')).toBeChecked();
    await page.getByRole("button", { name: "تأكيد الحجز التجريبي" }).click();
    for (const id of ["time", "name", "phone", "ack"]) await expect(page.locator(`#err-${id}`)).toBeVisible();

    await page.getByRole("group", { name: "عدد الأفراد" }).getByRole("button", { name: "زوّد واحد" }).click();
    await page.locator("[data-time]:not([disabled])").first().click();
    await page.locator("#rs-name").fill(NAME);
    await page.locator("#rs-phone").fill(PHONE);
    await page.locator("#rs-ack").check();
    await page.getByRole("button", { name: "تأكيد الحجز التجريبي" }).click();
    const confirmed = page.getByTestId("reservation-confirmed");
    await expect(confirmed).toContainText("3 أفراد");
    await expect(confirmed).toContainText("سُفرة الشيخ زايد");
    const code = (await page.getByTestId("reservation-code").textContent())!.trim();
    expect(code).toMatch(/^RS-\d{4}$/);
    const stored = await session(page);
    expect(stored).toContain(code);
    for (const secret of [NAME, PHONE]) expect(stored).not.toContain(secret);

    await page.getByRole("link", { name: "شوف الحجز في لوحة التحكم" }).click();
    const row = page.locator(`[data-testid=reservations-list] [data-code="${code}"]`);
    await expect(row).toContainText("حجزك التجريبي");
    await row.getByRole("combobox").selectOption("seated");
    await page.goto(`${BASE}/reserve`);
    // The visitor's own booking status follows the admin.
    const saved = await page.evaluate(() => sessionStorage.getItem("sofra-demo-reservations") ?? "");
    expect(saved).toContain('"status":"seated"');
  });

  test("admin price, sold-out and section changes reach the public menu immediately", async ({ page }) => {
    await page.goto(`${BASE}/admin?tab=menu`);
    const koshari = page.locator('[data-testid=admin-dishes] [data-dish="koshari"]');
    await koshari.getByRole("textbox").fill("95");
    await koshari.getByRole("button", { name: "حفظ" }).click();
    await page.getByRole("switch", { name: "متاح: طعمية بالسمسم" }).click();
    await page.getByRole("switch", { name: "ظاهر في المنيو: حلويات" }).click();

    await page.goto(`${BASE}/menu`);
    await expect(page.locator('[data-dish="koshari"]')).toContainText("95");
    await expect(page.locator("#cat-desserts")).toHaveCount(0);
    const taameya = page.locator('[data-dish="taameya"]');
    await expect(taameya).toHaveAttribute("data-available", "false");
    await expect(taameya).toContainText("خلصت النهارده");
    await taameya.locator("button").first().click();
    await expect(dialog(page).getByRole("button", { name: /أضف للسلة/ })).toHaveCount(0);
    await expect(dialog(page)).toContainText("خلصت النهارده");
    await page.keyboard.press("Escape");

    // Sizes move with the edited price (medium 110 → 120).
    await page.locator('[data-dish="koshari"] button').first().click();
    await expect(dialog(page).locator("label", { hasText: "وسط" })).toContainText("120");
    await page.keyboard.press("Escape");

    // Restore.
    await page.goto(`${BASE}/admin?tab=menu`);
    await page.getByRole("button", { name: "استرجاع البيانات الأصلية" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "استرجاع البيانات الأصلية" }).click();
    await page.goto(`${BASE}/menu`);
    await expect(page.locator('[data-dish="taameya"]')).toHaveAttribute("data-available", "true");
    await expect(page.locator("#cat-desserts")).toHaveCount(1);
    expect(await session(page)).not.toContain("sofra-demo-catalog");
  });

  test("a dish sold out after it was added blocks checkout until removed", async ({ page }) => {
    await page.goto(`${BASE}/menu`);
    await addDish(page, "taameya");
    await addDish(page, "basbousa");
    await page.goto(`${BASE}/admin?tab=menu`);
    await page.getByRole("switch", { name: "متاح: طعمية بالسمسم" }).click();
    await page.goto(`${BASE}/basket`);
    await expect(page.locator('[data-line="taameya"]')).toContainText("الصنف ده خلص");
    await expect(page.getByRole("button", { name: "تأكيد الطلب التجريبي" })).toBeDisabled();
    expect(await totals(page)).toEqual({ subtotal: 90, total: 90 });
    await page.locator('[data-line="taameya"]').getByRole("button", { name: "شيل" }).click();
    await expect(page.getByRole("button", { name: "تأكيد الطلب التجريبي" })).toBeEnabled();
  });

  test("branch hours edited in the admin change the open/closed status", async ({ page }) => {
    await page.goto(`${BASE}/admin?tab=branches`);
    const editor = page.locator('[data-branch-editor="zamalek"]');
    const boxes = editor.getByRole("checkbox");
    for (let i = 0; i < 7; i++) await boxes.nth(i).check();
    await editor.getByRole("button", { name: "حفظ" }).click();
    await expect(page.locator('[data-branch-editor="zamalek"] [data-open]')).toHaveAttribute("data-open", "false");
    await page.goto(`${BASE}/branches`);
    await expect(page.locator('[data-branch="zamalek"] [data-open]')).toHaveAttribute("data-open", "false");
    await expect(page.locator('[data-branch="zamalek"] tbody')).toContainText("مقفول");

    // Pausing online orders disables the branch at checkout.
    await page.goto(`${BASE}/admin?tab=branches`);
    await page.getByRole("switch", { name: "بيستقبل طلبات أونلاين: سُفرة مصر الجديدة" }).click();
    await page.goto(`${BASE}/menu`);
    await addDish(page, "mint-tea");
    await page.goto(`${BASE}/basket`);
    await expect(page.locator('input[name="branch"][value="heliopolis"]')).toBeDisabled();
  });

  test("switches to English for the session without an Arabic flash", async ({ page }) => {
    await page.goto(BASE);
    await page.getByRole("button", { name: "Switch to English" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Home cooking, set at your table.");
    await page.locator('header a[href$="/menu"]').first().click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Menu");
    await expect(page.locator('[data-dish="koshari"]')).toContainText("Sofra koshari");
    await expect(page.locator('[data-dish="koshari"]')).toContainText("EGP 85");

    await page.addInitScript(() => {
      const w = window as unknown as { __frames: { hidden: boolean; dir: string; text: string }[] };
      w.__frames = [];
      const sample = () => {
        const shown = [document.querySelector("h1"), document.querySelector('[role="note"]')].filter(
          (el): el is Element => !!el && getComputedStyle(el).visibility === "visible",
        );
        w.__frames.push({ hidden: !shown.length, dir: document.documentElement.dir, text: shown.map((e) => e.textContent).join(" ") });
        if (w.__frames.length < 300) requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    for (const [path, h1] of [
      [`${BASE}/reserve`, "Book a table"],
      [`${BASE}/branches`, "Branches"],
    ]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(h1);
      const frames = await page.evaluate(() => (window as unknown as { __frames: { hidden: boolean; dir: string; text: string }[] }).__frames);
      expect(frames.every((f) => f.dir === "ltr")).toBe(true);
      expect(frames.filter((f) => !f.hidden && /[؀-ۿ]/.test(f.text))).toEqual([]);
    }
    const stored = await page.evaluate(() => ({
      session: sessionStorage.getItem("sofra-language"),
      local: [localStorage.getItem("sofra-language"), localStorage.getItem("language"), localStorage.getItem("shops-language")],
    }));
    expect(stored).toEqual({ session: "en", local: [null, null, null] });
  });
});
