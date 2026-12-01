import type { Metadata } from "next";
import { Almarai, Aref_Ruqaa, Fraunces } from "next/font/google";
import SofraShell from "@/components/sofra/Chrome";

// Body text in both languages. Only the Arabic subset is preloaded.
const body = Almarai({
  subsets: ["arabic"],
  weight: ["400", "700", "800"],
  variable: "--font-sofra-body",
});

// Arabic display type and the wordmark.
const ruqaa = Aref_Ruqaa({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-sofra-ruqaa",
});

// English display type: only needed after switching language.
const serif = Fraunces({
  subsets: ["latin"],
  variable: "--font-sofra-serif",
  preload: false,
});

const title = "مطعم مصري تجريبي | نموذج موقع منيو وطلبات وحجوزات";
const description =
  "نموذج تجريبي لموقع مطعم: منيو بالصور والأسعار، طلب استلام أو توصيل، منيو QR للترابيزات، حجز ترابيزة، ولوحة تحكم. المطعم والأصناف والطلبات افتراضية.";

export const metadata: Metadata = {
  title: { default: title, template: "%s | مطعم تجريبي" },
  description,
  // A fictional restaurant shouldn't show up in search results as if it were real.
  robots: { index: false, follow: true },
  alternates: { canonical: "/demo/restaurant" },
  openGraph: {
    title,
    description,
    url: "/demo/restaurant",
    siteName: "ahmedalaa.info",
    locale: "ar_EG",
    type: "website",
    images: [{ url: "/og/restaurant-demo.jpg", width: 1200, height: 630, alt: "نموذج تجريبي لموقع مطعم مصري" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og/restaurant-demo.jpg"] },
};

export default function RestaurantDemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${body.variable} ${ruqaa.variable} ${serif.variable}`}>
      <SofraShell>{children}</SofraShell>
    </div>
  );
}
