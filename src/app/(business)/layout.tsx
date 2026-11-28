import "../globals.css";
import { baseMetadata, baseViewport } from "@/config/metadata";

// Root layout for the Arabic-first business pages (/shops and the gift shop
// demo): the server-rendered HTML is lang="ar" dir="rtl", so crawlers and
// assistive tech see the right language without running JavaScript.

export const metadata = baseMetadata;
export const viewport = baseViewport;

// /shops can be switched to English (stored in localStorage). Apply that
// choice before first paint so the page doesn't flash right-to-left.
const shopsLanguageScript = `(function(){try{var p=location.pathname;if((p==="/shops"||p.indexOf("/shops/")===0)&&localStorage.getItem("shops-language")==="en"){var d=document.documentElement;d.lang="en";d.dir="ltr"}}catch(e){}})();`;

export default function BusinessRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: shopsLanguageScript }} />
      </head>
      <body className="font-sans antialiased bg-matte-bg text-matte-text">
        {children}
      </body>
    </html>
  );
}
