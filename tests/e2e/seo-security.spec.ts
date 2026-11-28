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
    expect(h.title).toBe("تصميم مواقع للمحلات والبراندات | أحمد علاء");
    expect(h.description).toContain("مواقع تعريفية وكتالوجات منتجات ومتاجر إلكترونية");
    // Social shares lead with the slogan but keep the service keywords.
    expect(h.ogDescription?.startsWith("منتجاتك تستاهل أكتر من بوست.")).toBe(true);
    expect(h.ogDescription).toContain("متاجر إلكترونية");
    expect(h.canonical).toBe(`${SITE_URL}/shops`);
    expect(h.ogImage).toBe(`${SITE_URL}/og/shops.jpg`);
    expect(h.robots ?? "").not.toContain("noindex");
    const ld = JSON.parse(h.jsonLd ?? "{}");
    expect(ld["@type"]).toBe("Service");
    expect(JSON.stringify(ld)).not.toMatch(/aggregateRating|review/i);
  });

  for (const path of DEMO_PAGES) {
    test(`fictional demo page ${path} is noindex, canonical and has no structured data`, async ({ request }) => {
      const h = await head(request, path);
      expect(h.status).toBe(200);
      expect(h.robots).toContain("noindex");
      expect(h.canonical?.startsWith(`${SITE_URL}/demo/gift-shop`)).toBe(true);
      expect(h.jsonLd).toBeUndefined();
      expect(h.html).toContain('<html lang="ar" dir="rtl"');
    });
  }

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
    for (const path of ["/", "/shops", "/demo/gift-shop", "/demo/gift-shop/products/mint-box", "/sitemap.xml", "/robots.txt"]) {
      const body = await (await request.get(path)).text();
      expect(body, `${path} links to the bare domain`).not.toMatch(/https?:\/\/ahmedalaa\.info/);
    }
  });

  test("unknown URLs return 404", async ({ request }) => {
    expect((await request.get("/this-page-does-not-exist")).status()).toBe(404);
  });
});

test.describe("security headers", () => {
  test("are set on every surface", async ({ request }) => {
    for (const path of ["/", "/shops", "/demo/gift-shop"]) {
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
