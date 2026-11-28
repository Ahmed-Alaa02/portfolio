import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { LanguageProvider } from "@/context/LanguageState";

// Arabic type for /shops (self-hosted by next/font, no requests to Google).
// Three static weights make up the whole type system: 400 for text, 500 for
// labels and buttons, 600 for headings (see the /shops rules in globals.css).
// `subsets` only controls preloading: the Arabic files are preloaded for the
// first paint, the Latin faces (digits, "WhatsApp") load on demand.
const plexArabic = IBM_Plex_Sans_Arabic({
  weight: ["400", "500", "600"],
  subsets: ["arabic"],
  variable: "--font-shops-ar",
});

// Search results: descriptive title and description built on the service keywords.
const title = "تصميم مواقع للمحلات والبراندات | أحمد علاء";
const description =
  "اعرض منتجات براندك بشكل احترافي من خلال موقع خاص بيك. مواقع تعريفية وكتالوجات منتجات ومتاجر إلكترونية للمشاريع الصغيرة.";
// Social shares lead with the brand slogan, then the same service keywords.
const socialDescription =
  "منتجاتك تستاهل أكتر من بوست. مواقع تعريفية وكتالوجات منتجات ومتاجر إلكترونية للمحلات والبراندات الصغيرة.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "تصميم مواقع",
    "تصميم مواقع للمحلات",
    "متجر إلكتروني",
    "كتالوج منتجات",
    "موقع لمحل هدايا",
    "موقع براند",
    "مصر",
  ],
  alternates: { canonical: "/shops" },
  openGraph: {
    title,
    description: socialDescription,
    url: "/shops",
    siteName: "ahmedalaa.info",
    locale: "ar_EG",
    type: "website",
    images: [
      {
        url: "/og/shops.jpg",
        width: 1200,
        height: 630,
        alt: "منتجاتك تستاهل أكتر من بوست — مواقع إلكترونية للمحلات والبراندات الصغيرة، أحمد علاء",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: socialDescription,
    images: ["/og/shops.jpg"],
  },
};

export default function ShopsLayout({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider defaultLanguage="ar" storageKey="shops-language">
      <div className={`shops-root ${plexArabic.variable}`}>{children}</div>
    </LanguageProvider>
  );
}
