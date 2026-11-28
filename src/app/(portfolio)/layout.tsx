import "../globals.css";
import { baseMetadata, baseViewport } from "@/config/metadata";

// Root layout for the developer portfolio (English by default; the visitor's
// language choice is applied on the client by LanguageProvider).
// The business pages have their own root layout in app/(business) so their
// server-rendered HTML is Arabic and right-to-left from the first byte.
// Fonts are declared on the page itself, not here, so they're only preloaded
// where they're used.

export const metadata = baseMetadata;
export const viewport = baseViewport;

export default function PortfolioRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      // Keep Next.js <=15 behaviour: globals.css sets smooth scrolling for
      // in-page anchors, but route changes should jump to the top instantly.
      data-scroll-behavior="smooth"
    >
      <body className="font-sans antialiased bg-matte-bg text-matte-text">
        {children}
      </body>
    </html>
  );
}
