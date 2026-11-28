import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { LanguageProvider } from "@/context/LanguageState";

// Arabic is this page's default, so preload Cairo's Arabic subset here.
// `subsets` only controls preloading: the Latin face (digits, "Instagram")
// is still declared and loads on demand, without competing with the hero.
const cairo = Cairo({
  subsets: ["arabic"],
  variable: "--font-shops-ar",
});

const title = "تصميم مواقع للمحلات والبراندات | أحمد علاء";
const description =
  "اعرض منتجات براندك بشكل احترافي من خلال موقع خاص بيك. مواقع تعريفية وكتالوجات منتجات ومتاجر إلكترونية للمشاريع الصغيرة.";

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
    description,
    url: "/shops",
    siteName: "ahmedalaa.info",
    locale: "ar_EG",
    type: "website",
    images: [
      {
        url: "/og/shops.jpg",
        width: 1200,
        height: 630,
        alt: "مواقع إلكترونية للمحلات والبراندات الصغيرة — أحمد علاء",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og/shops.jpg"],
  },
};

export default function ShopsLayout({ children }: { children: React.ReactNode }) {
  return (
    <LanguageProvider defaultLanguage="ar" storageKey="shops-language">
      <div className={`shops-root ${cairo.variable}`}>{children}</div>
    </LanguageProvider>
  );
}
