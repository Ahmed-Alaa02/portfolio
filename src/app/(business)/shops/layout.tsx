import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { LanguageProvider } from "@/context/LanguageState";
import { shopsContent } from "@/locales/shops";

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

// Search results: the page renders in Arabic first, so the Arabic title (from
// the /shops copy) is the one served; the English one is applied when a
// visitor switches language. Description built on the service keywords.
const title = shopsContent.ar.meta.title;
const description =
  "موقع مصمّم على مقاس نشاطك: مواقع تعريفية وكتالوجات منتجات ومتاجر إلكترونية وأنظمة حجز مواعيد للمحلات والعيادات والمطاعم والمشاريع الصغيرة.";
// Social shares lead with the hero line, then the same service keywords.
const socialDescription =
  "موقع على مقاس نشاطك، مش قالب جاهز. مواقع تعريفية وكتالوجات منتجات ومتاجر إلكترونية وأنظمة حجز مواعيد للمحلات والعيادات والمطاعم.";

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
    "نظام حجز مواعيد",
    "موقع عيادة",
    "موقع مطعم",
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
        alt: "موقع على مقاس نشاطك — متاجر إلكترونية وأنظمة حجز مواعيد ومواقع مطاعم، أحمد علاء",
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
