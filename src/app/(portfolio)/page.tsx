import type { Metadata } from "next";
import { Cairo, Inter, Lora } from "next/font/google";
import HomePage from "@/components/HomePage";
import { LanguageProvider } from "@/context/LanguageContext";
import { SITE_URL } from "@/config/site";

// The portfolio's fonts live on this page (not the root layout) so they are
// only preloaded here, not on the Arabic-first business pages.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  // Body text uses Tailwind's `font-sans` system stack, so Inter is only a
  // fallback in globals.css; preloading it would download an unused file.
  preload: false,
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-serif",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  // Only applied when the user switches to Arabic (see globals.css), so don't
  // force-preload it for the default English visit.
  preload: false,
});

const title =
  "Ahmed Alaa | PHP Laravel Backend Developer — أحمد علاء مطور مواقع وتطبيقات ويب";
const description =
  "PHP & Laravel backend developer building professional web applications, plus websites and online stores for small shops and brands. مطور Laravel وPHP متخصص في بناء مواقع وتطبيقات ويب احترافية، ومواقع ومتاجر إلكترونية للمحلات والبراندات الصغيرة.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "backend developer",
    "PHP developer",
    "Laravel developer",
    "web development",
    "MySQL",
    "REST API",
    "portfolio",
    "مطور Laravel",
    "مطور مواقع",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "Ahmed Alaa | PHP Laravel Backend Developer",
    description,
    url: "/",
    siteName: "ahmedalaa.info",
    type: "website",
    images: [
      {
        url: "/og/home.jpg",
        width: 1200,
        height: 630,
        alt: "Ahmed Alaa — PHP Laravel Backend Developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ahmed Alaa | PHP Laravel Backend Developer",
    description,
    images: ["/og/home.jpg"],
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Ahmed Alaa",
  alternateName: "أحمد علاء",
  url: SITE_URL,
  jobTitle: "PHP Laravel Backend Developer",
  sameAs: [
    "https://github.com/Ahmed-Alaa02",
    "https://www.linkedin.com/in/ahmedalaa02",
  ],
  knowsAbout: ["PHP", "Laravel", "MySQL", "REST APIs", "Web development"],
};

export default function Home() {
  return (
    <div className={`portfolio-root ${inter.variable} ${lora.variable} ${cairo.variable}`}>
      <LanguageProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <HomePage />
      </LanguageProvider>
    </div>
  );
}
