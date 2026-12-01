import "../globals.css";
import { baseMetadata, baseViewport } from "@/config/metadata";

// Root layout for the Arabic-first business pages (/shops and the gift shop
// demo): the server-rendered HTML is lang="ar" dir="rtl", so crawlers and
// assistive tech see the right language without running JavaScript.

export const metadata = baseMetadata;
export const viewport = baseViewport;

// /shops (localStorage) and the demo sites (sessionStorage) can be switched
// to English. Apply that choice before first paint so the page doesn't flash
// right-to-left.
//
// The demo pages are prerendered in Arabic, so in an English session they
// are also marked "language pending": globals.css keeps their content
// invisible until LanguageProvider has rendered the English copy and removes
// the mark. A timeout reveals the page anyway if JavaScript fails to load.
/** Demo base path → sessionStorage key of its language preference. */
const DEMO_LANGUAGE_KEYS: Record<string, string> = {
  "/demo/dental-clinic": "lumina-language",
  "/demo/restaurant": "sofra-language",
};

const languageScript = `(function(){try{var p=location.pathname,en=false,hold=false,demos=${JSON.stringify(DEMO_LANGUAGE_KEYS)};if(p==="/shops"||p.indexOf("/shops/")===0){en=localStorage.getItem("shops-language")==="en"}else{for(var b in demos){if(p===b||p.indexOf(b+"/")===0){en=sessionStorage.getItem(demos[b])==="en";hold=en}}}if(en){var d=document.documentElement;d.lang="en";d.dir="ltr";if(hold){d.setAttribute("data-lang-pending","");setTimeout(function(){d.removeAttribute("data-lang-pending")},3000)}}}catch(e){}})();`;

export default function BusinessRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: languageScript }} />
      </head>
      <body className="font-sans antialiased bg-matte-bg text-matte-text">
        {children}
      </body>
    </html>
  );
}
