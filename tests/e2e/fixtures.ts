import { test as base, expect, type Page } from "@playwright/test";

export const WHATSAPP_NUMBER = "201010137937";

export const MESSAGES = {
  general: "أهلاً أحمد، مهتم بخدمات تصميم وتطوير المواقع وعايز أعرف التفاصيل.",
  giftShopDemo:
    "أهلاً أحمد، شفت نموذج متجر الهدايا وعايز أعرف إمكانية تنفيذ متجر مشابه لبراند بتاعي.",
  pageReviewPrefix: "أهلاً أحمد، عايز أطلب مراجعة مجانية لصفحة البيزنس بتاعي.",
  portfolio: "Hi Ahmed, I came across your portfolio and would like to get in touch.",
};

export const DEMO_NOTICE =
  "هذا نموذج تجريبي لأغراض العرض فقط. جميع المنتجات والأسعار والطلبات افتراضية وليست متجرًا حقيقيًا.";

export const PRODUCT_IDS = [
  "mint-box",
  "blush-box",
  "tower-box",
  "red-roses-box",
  "pink-roses",
  "garden-bouquet",
  "heart-chocolates",
  "dark-tray",
  "truffles-tin",
  "heart-mug",
  "initials-tote",
  "name-necklace",
];

/** Parses a wa.me link into its phone number and decoded prefilled message. */
export function parseWhatsApp(href: string | null) {
  const url = new URL(href ?? "");
  return { host: url.host, number: url.pathname.slice(1), text: url.searchParams.get("text") ?? "" };
}

/** Totals shown in the demo store's order summary, as numbers (EGP). */
export async function orderTotals(page: Page) {
  const values = await page.locator("dl dd").allTextContents();
  return values.map((v) => Number(v.replace(/[^\d]/g, "")));
}

/**
 * Every test fails if the page logs a console error or throws an uncaught
 * exception (this also catches Content-Security-Policy violations).
 */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      page.on("pageerror", (err) => errors.push(String(err)));
      await use(errors);
      expect(errors, "console errors / uncaught exceptions").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export type { Page } from "@playwright/test";
