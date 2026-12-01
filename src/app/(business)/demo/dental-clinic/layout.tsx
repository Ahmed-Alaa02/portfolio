import type { Metadata } from "next";
import { Readex_Pro } from "next/font/google";
import LuminaShell from "@/components/lumina/LuminaShell";

// One variable family for Arabic and English. Only the Arabic subset is
// preloaded (the default language); the Latin face loads on demand.
const readex = Readex_Pro({
  subsets: ["arabic"],
  variable: "--font-lumina",
});

const title = "عيادة أسنان تجريبية | نموذج موقع حجز مواعيد";
const description =
  "نموذج تجريبي لموقع عيادة أسنان بحجز مواعيد أونلاين: الخدمات والأسعار، والأطباء، واختيار المعاد، ولوحة تحكم للمواعيد. العيادة والأطباء والمواعيد افتراضية.";

export const metadata: Metadata = {
  title: { default: title, template: "%s | عيادة أسنان تجريبية" },
  description,
  // A fictional clinic shouldn't show up in search results as if it were real.
  robots: { index: false, follow: true },
  alternates: { canonical: "/demo/dental-clinic" },
  openGraph: {
    title,
    description,
    url: "/demo/dental-clinic",
    siteName: "ahmedalaa.info",
    locale: "ar_EG",
    type: "website",
    images: [
      {
        url: "/og/dental-clinic-demo.jpg",
        width: 1200,
        height: 630,
        alt: "نموذج تجريبي لموقع عيادة أسنان بحجز مواعيد",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og/dental-clinic-demo.jpg"],
  },
};

export default function DentalClinicDemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={readex.variable}>
      <LuminaShell>{children}</LuminaShell>
    </div>
  );
}
