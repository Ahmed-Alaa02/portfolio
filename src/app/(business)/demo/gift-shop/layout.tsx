import type { Metadata } from "next";
import { Cairo, El_Messiri } from "next/font/google";
import DemoShell from "@/components/gift-shop/DemoShell";

// Headings only: not preloaded, so it doesn't compete with the hero image.
// It swaps in once loaded (next/font sizes the fallback to limit layout shift).
const display = El_Messiri({
  subsets: ["arabic", "latin"],
  variable: "--font-farha-display",
  preload: false,
});

// Body text: preload only the Arabic subset; `subsets` only controls
// preloading, so the Latin face (prices, digits) still loads on demand.
const body = Cairo({
  subsets: ["arabic"],
  variable: "--font-farha-body",
});

const title = "متجر هدايا تجريبي | نموذج متجر إلكتروني";
const description =
  "نموذج تجريبي لمتجر هدايا إلكتروني: تصفح المنتجات، السلة، وإتمام طلب تجريبي. كل المنتجات والأسعار والطلبات افتراضية، والمتجر مش حقيقي.";

export const metadata: Metadata = {
  title: { default: title, template: "%s | متجر هدايا تجريبي" },
  description,
  // A fictional store shouldn't show up in search results as if it were real.
  robots: { index: false, follow: true },
  alternates: { canonical: "/demo/gift-shop" },
  openGraph: {
    title,
    description,
    url: "/demo/gift-shop",
    siteName: "ahmedalaa.info",
    locale: "ar_EG",
    type: "website",
    images: [
      {
        url: "/og/gift-shop-demo.jpg",
        width: 1200,
        height: 630,
        alt: "نموذج تجريبي لمتجر هدايا إلكتروني",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og/gift-shop-demo.jpg"],
  },
};

export default function GiftShopDemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div lang="ar" dir="rtl" className={`farha-root ${display.variable} ${body.variable}`}>
      <DemoShell>{children}</DemoShell>
    </div>
  );
}
