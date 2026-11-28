import type { MetadataRoute } from "next";
import { SITE_URL } from "@/config/site";

// The gift shop demo is fictional and marked noindex, so it isn't listed here.
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/shops`, changeFrequency: "monthly", priority: 0.9 },
  ];
}
