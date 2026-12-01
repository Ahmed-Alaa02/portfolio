import { test, expect } from "@playwright/test";
import { SITE_URL } from "../../src/config/site";

/** Reads the bits of <head> we care about from server-rendered HTML. */
async function head(request: import("@playwright/test").APIRequestContext, path: string) {
  const res = await request.get(path);
  const html = await res.text();
  const pick = (re: RegExp) => html.match(re)?.[1];
  return {
    status: res.status(),
    headers: res.headers(),
    html,
    title: pick(/<title>([^<]*)<\/title>/),
    canonical: pick(/<link rel="canonical" href="([^"]*)"/),
    robots: pick(/<meta name="robots" content="([^"]*)"/),
    ogImage: pick(/<meta property="og:image" content="([^"]*)"/),
    ogTitle: pick(/<meta property="og:title" content="([^"]*)"/),
    twitterTitle: pick(/<meta name="twitter:title" content="([^"]*)"/),
    description: pick(/<meta name="description" content="([^"]*)"/),
    ogDescription: pick(/<meta property="og:description" content="([^"]*)"/),
    jsonLd: pick(/<script type="application\/ld\+json">([^<]*)<\/script>/),
  };
}

const DEMO_PAGES = [
  "/demo/gift-shop",
  "/demo/gift-shop/products",
  "/demo/gift-shop/products/mint-box",
  "/demo/gift-shop/cart",
  "/demo/gift-shop/checkout",
  "/demo/gift-shop/order-confirmed",
  "/demo/gift-shop/admin",
  "/demo/dental-clinic",
  "/demo/dental-clinic/services",
  "/demo/dental-clinic/services/whitening",
  "/demo/dental-clinic/doctors",
  "/demo/dental-clinic/book",
  "/demo/dental-clinic/my-booking",
  "/demo/dental-clinic/contact",
  "/demo/dental-clinic/admin",
  "/demo/restaurant",
  "/demo/restaurant/menu",
  "/demo/restaurant/basket",
  "/demo/restaurant/order",
  "/demo/restaurant/reserve",
  "/demo/restaurant/branches",
  "/demo/restaurant/admin",
];

test.describe("SEO", () => {
  test("homepage metadata and Person structured data", async ({ request }) => {
    const h = await head(request, "/");
    expect(h.title).toContain("Ahmed Alaa");
    expect(h.canonical).toBe(SITE_URL);
    expect(h.ogImage).toBe(`${SITE_URL}/og/home.jpg`);
    expect(h.robots ?? "").not.toContain("noindex");
    expect(JSON.parse(h.jsonLd ?? "{}")["@type"]).toBe("Person");
  });

  test("/shops metadata and Service structured data without reviews or ratings", async ({ request }) => {
    const h = await head(request, "/shops");
    expect(h.title).toBe("أحمد علاء | تصميم وتطوير المواقع");
    expect(h.ogTitle).toBe("أحمد علاء | تصميم وتطوير المواقع");
    expect(h.twitterTitle).toBe("أحمد علاء | تصميم وتطوير المواقع");
    expect(h.description).toContain("مواقع تعريفية وكتالوجات منتجات ومتاجر إلكترونية");
    expect(h.description).toContain("أنظمة حجز مواعيد");
    // Social shares lead with the hero line but keep the service keywords.
    expect(h.ogDescription?.startsWith("موقع على مقاس نشاطك، مش قالب جاهز.")).toBe(true);
    expect(h.ogDescription).toContain("متاجر إلكترونية");
    expect(h.canonical).toBe(`${SITE_URL}/shops`);
    expect(h.ogImage).toBe(`${SITE_URL}/og/shops.jpg`);
    expect(h.robots ?? "").not.toContain("noindex");
    const ld = JSON.parse(h.jsonLd ?? "{}");
    expect(ld["@type"]).toBe("Service");
    expect(JSON.stringify(ld)).not.toMatch(/aggregateRating|review/i);
  });

  test("/shops tab title follows the chosen language", async ({ page }) => {
    await page.goto("/shops");
    await expect(page).toHaveTitle("أحمد علاء | تصميم وتطوير المواقع");
    await page.getByRole("button", { name: "Switch to English" }).click();
    await expect(page).toHaveTitle("Ahmed Alaa | Websites, Online Stores & Booking Systems");
    // The choice is remembered, so a reload opens in English with the English title.
    await page.reload();
    await expect(page).toHaveTitle("Ahmed Alaa | Websites, Online Stores & Booking Systems");
    await page.getByRole("button", { name: "التبديل للعربية" }).click();
    await expect(page).toHaveTitle("أحمد علاء | تصميم وتطوير المواقع");
  });

  for (const path of DEMO_PAGES) {
    test(`fictional demo page ${path} is noindex, canonical and has no structured data`, async ({ request }) => {
      const h = await head(request, path);
      expect(h.status).toBe(200);
      expect(h.robots).toContain("noindex");
      // Canonical to the demo it belongs to (clinic pages: to themselves).
      const demoRoot = path.split("/").slice(0, 3).join("/");
      expect(h.canonical?.startsWith(`${SITE_URL}${demoRoot}`)).toBe(true);
      if (demoRoot !== "/demo/gift-shop") expect(h.canonical).toBe(`${SITE_URL}${path}`);
      expect(h.jsonLd).toBeUndefined();
      expect(h.html).toContain('<html lang="ar" dir="rtl"');
    });
  }

  test("the restaurant demo has its own social image", async ({ request }) => {
    const h = await head(request, "/demo/restaurant");
    expect(h.ogImage).toBe(`${SITE_URL}/og/restaurant-demo.jpg`);
    const img = await request.get("/og/restaurant-demo.jpg");
    expect(img.status()).toBe(200);
    expect(img.headers()["content-type"]).toContain("image/jpeg");
  });

  test("the clinic demo has its own social image", async ({ request }) => {
    const h = await head(request, "/demo/dental-clinic");
    expect(h.ogImage).toBe(`${SITE_URL}/og/dental-clinic-demo.jpg`);
    const img = await request.get("/og/dental-clinic-demo.jpg");
    expect(img.status()).toBe(200);
    expect(img.headers()["content-type"]).toContain("image/jpeg");
  });

  test("sitemap lists only real pages and robots.txt points to it", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain(`<loc>${SITE_URL}/</loc>`);
    expect(sitemap).toContain(`<loc>${SITE_URL}/shops</loc>`);
    expect(sitemap).not.toContain("/demo");
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Allow: /");
    expect(robots).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
  });

  test("every absolute production URL uses the canonical www domain", async ({ request }) => {
    expect(SITE_URL).toBe("https://www.ahmedalaa.info");
    for (const path of ["/", "/shops", "/demo/gift-shop", "/demo/gift-shop/products/mint-box", "/demo/dental-clinic", "/demo/restaurant", "/sitemap.xml", "/robots.txt"]) {
      const body = await (await request.get(path)).text();
      expect(body, `${path} links to the bare domain`).not.toMatch(/https?:\/\/ahmedalaa\.info/);
    }
  });

  test("unknown URLs return 404", async ({ request }) => {
    expect((await request.get("/this-page-does-not-exist")).status()).toBe(404);
    expect((await request.get("/demo/dental-clinic/services/not-a-service")).status()).toBe(404);
  });
});

test.describe("security headers", () => {
  test("are set on every surface", async ({ request }) => {
    for (const path of ["/", "/shops", "/demo/gift-shop", "/demo/dental-clinic", "/demo/restaurant"]) {
      const { headers } = await head(request, path);
      const csp = headers["content-security-policy"] ?? "";
      expect(csp).toContain("default-src 'self'");
      expect(csp).toContain("frame-ancestors 'none'");
      expect(csp).toContain("object-src 'none'");
      expect(csp).toContain("connect-src 'self' https://api.emailjs.com");
      // No third-party script origins (Vercel preview builds may add only the
      // Vercel Toolbar, see next.config.js).
      const scriptSrc = csp.split(";").map((d) => d.trim()).find((d) => d.startsWith("script-src"));
      expect(["script-src 'self' 'unsafe-inline'", "script-src 'self' 'unsafe-inline' https://vercel.live"]).toContain(scriptSrc);
      expect(headers["strict-transport-security"]).toBe("max-age=63072000");
      expect(headers["x-frame-options"]).toBe("DENY");
      expect(headers["x-content-type-options"]).toBe("nosniff");
      expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
      expect(headers["permissions-policy"]).toContain("camera=()");
      expect(headers["x-powered-by"]).toBeUndefined();
    }
  });
});
