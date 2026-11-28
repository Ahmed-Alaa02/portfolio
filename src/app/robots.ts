import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";

// Preview deployments are kept out of search by Vercel's automatic
// `X-Robots-Tag: noindex` header. Crawling isn't blocked here, because a
// disallowed URL can't be fetched and its noindex would never be seen.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
