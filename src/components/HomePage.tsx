"use client";

import Hero from "@/components/sections/Hero";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import Contact from "@/components/sections/Contact";
import BusinessServices from "@/components/sections/BusinessServices";
import Navbar from "@/components/Navbar";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { useLanguage } from "@/context/LanguageContext";
import { WHATSAPP_MESSAGES } from "@/config/site";

export default function HomePage() {
  const { translations, language } = useLanguage();
  const t = translations.footer;
  // Arabic visitors are most likely shop owners; English visitors are most
  // likely recruiters, so they get a neutral portfolio message instead.
  const whatsappMessage =
    language === "ar" ? WHATSAPP_MESSAGES.general : WHATSAPP_MESSAGES.portfolio;

  return (
    <div className="page-cyber-bg">
      <div className="noise-overlay motion-safe-only" aria-hidden />
      <div className="page-cyber-inner">
        <Navbar />
        <main className="min-h-screen">
          <Hero />
          <About />
          <Projects />
          <BusinessServices />
          <Skills />
          <Experience />
          <Contact />

          <footer className="py-10 px-4 sm:px-6 border-t border-matte-border">
            <div className="max-w-7xl mx-auto text-center text-matte-muted text-sm">
              <p>
                © {new Date().getFullYear()} {t.copyright}
              </p>
            </div>
          </footer>
        </main>
        <WhatsAppButton
          message={whatsappMessage}
          label={translations.whatsapp.floatingLabel}
        />
      </div>
    </div>
  );
}
