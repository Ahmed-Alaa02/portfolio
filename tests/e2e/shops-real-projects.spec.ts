import { test, expect, type Page } from "./fixtures";
import { en as portfolioEn } from "../../src/locales/en";
import { ar as portfolioAr } from "../../src/locales/ar";
import { shopsContent } from "../../src/locales/shops";

/* "Real projects" on /shops: completed client work, separate from the demos. */

const PROJECTS: readonly { id: "shehabHousing" | "gym818" | "ketanSchool"; href: string | null; domain: string | null }[] = [
  { id: "shehabHousing", href: "https://alshehabb.com/", domain: "alshehabb.com" },
  { id: "gym818", href: "https://818.ae/", domain: "818.ae" },
  { id: "ketanSchool", href: "https://lms.cyberface-solutions.com/", domain: "lms.cyberface-solutions.com" },
] as const;

const COPY = { ar: shopsContent.ar.realProjects, en: shopsContent.en.realProjects };
const PORTFOLIO = { ar: portfolioAr.projects.projectsList, en: portfolioEn.projects.projectsList };

const section = (page: Page) => page.locator("#real-projects");

async function expectImageLoaded(img: import("@playwright/test").Locator) {
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)).toBeGreaterThan(0);
}

for (const lang of ["ar", "en"] as const) {
  test(`shows the three real projects with the portfolio's own descriptions (${lang})`, async ({ page }) => {
    await page.goto("/shops");
    if (lang === "en") await page.getByRole("button", { name: "Switch to English" }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", lang === "ar" ? "rtl" : "ltr");
    const copy = COPY[lang];
    const s = section(page);
    await s.scrollIntoViewIfNeeded();
    await expect(s.getByRole("heading", { level: 2 })).toHaveText(copy.title);
    const cards = s.locator("[data-project]");
    await expect(cards).toHaveCount(3);
    await expect(cards.locator("h3")).toHaveText(PROJECTS.map((p) => COPY[lang].items.find((i) => i.id === p.id)!.name));

    for (const p of PROJECTS) {
      const item = copy.items.find((i) => i.id === p.id)!;
      const card = s.locator(`[data-project="${p.id}"]`);
      // Names and descriptions are the portfolio's, word for word.
      expect(item.description).toBe(PORTFOLIO[lang][p.id].description);
      expect(item.name).toBe(PORTFOLIO[lang][p.id].title);
      await expect(card).toContainText(item.description);
      await expect(card).toContainText(item.category);
      await expect(card).toContainText(copy.label);
      for (const h of item.highlights) await expect(card).toContainText(h);
      // No role is documented in the portfolio, so none is shown.
      await expect(card).not.toContainText(copy.roleLabel);

      const visit = card.getByRole("link", { name: new RegExp(copy.visit) });
      if (p.href) {
        await expect(visit).toHaveAttribute("href", p.href);
        await expect(visit).toHaveAttribute("target", "_blank");
        await expect(visit).toHaveAttribute("rel", "noopener noreferrer");
        await expect(visit).toContainText(p.domain!);
      } else {
        await expect(card.getByRole("link")).toHaveCount(0);
      }

      const main = card.locator("img").first();
      await expect(main).toHaveAttribute("alt", item.alts[0]);
      await expectImageLoaded(main);
    }
  });
}

test("the tech stacks come from the portfolio projects", async ({ page }) => {
  await page.goto("/shops");
  const s = section(page);
  await s.scrollIntoViewIfNeeded();
  await expect(s.locator('[data-project="shehabHousing"] li.font-mono')).toHaveText(["Laravel", "PHP", "MySQL", "JavaScript", "Fawaterak", "Bootstrap"]);
  await expect(s.locator('[data-project="gym818"] li.font-mono')).toHaveText(["Wordpress", "Elementor", "Plugins", "Custom CSS", "Custom JS"]);
  await expect(s.locator('[data-project="ketanSchool"] li.font-mono')).toHaveText(["Laravel", "PHP", "MySQL", "API", "JavaScript", "Bootstrap"]);
});

test("each project's screenshots switch and every image loads", async ({ page }) => {
  await page.goto("/shops");
  const s = section(page);
  await s.scrollIntoViewIfNeeded();
  for (const p of PROJECTS) {
    const item = COPY.ar.items.find((i) => i.id === p.id)!;
    const card = s.locator(`[data-project="${p.id}"]`);
    const thumbs = card.getByRole("group", { name: COPY.ar.screensLabel }).getByRole("button");
    await expect(thumbs).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      await thumbs.nth(i).click();
      await expect(thumbs.nth(i)).toHaveAttribute("aria-pressed", "true");
      const main = card.locator("img").first();
      await expect(main).toHaveAttribute("alt", item.alts[i]);
      await expect(main).toHaveAttribute("src", new RegExp(`real%2F${p.id === "gym818" ? "gym" : p.id === "ketanSchool" ? "ketan" : "shehab"}-${i + 1}\\.webp`));
      await expectImageLoaded(main);
      await expectImageLoaded(thumbs.nth(i).locator("img"));
    }
  }
});

test("project screenshots are served as optimized WebP", async ({ request }) => {
  for (const name of ["shehab", "gym", "ketan"]) {
    for (const n of [1, 2, 3]) {
      const res = await request.get(`/images/shops/real/${name}-${n}.webp`);
      expect(res.status()).toBe(200);
      expect(res.headers()["content-type"]).toBe("image/webp");
      expect((await res.body()).length).toBeLessThan(80_000);
    }
  }
});

for (const [name, width, columns] of [
  ["desktop", 1280, 3],
  ["tablet", 820, 2],
] as const) {
  test(`real projects lay out in ${columns} columns on ${name} without overflow`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/shops");
    const s = section(page);
    await s.scrollIntoViewIfNeeded();
    const boxes = await s.locator("[data-project]").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()).map((r) => ({ top: Math.round(r.top), left: r.left, right: r.right })));
    expect(new Set(boxes.slice(0, columns).map((b) => b.top)).size).toBe(1);
    for (const b of boxes) {
      expect(b.left).toBeGreaterThanOrEqual(0);
      expect(b.right).toBeLessThanOrEqual(width);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
