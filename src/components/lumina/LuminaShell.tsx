"use client";

import type { ReactNode } from "react";
import { LanguageProvider } from "@/context/LanguageState";
import DemoNotice from "@/components/demo-kit/DemoNotice";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { WHATSAPP_MESSAGES } from "@/config/site";
import { DEMO_NOTICE } from "@/data/lumina";
import { LuminaProvider, useLumina, useLuminaCopy } from "./LuminaContext";

function Toast() {
  const { toast } = useLumina();
  if (!toast) return null;
  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="toast-in pointer-events-none fixed left-1/2 top-[calc(5rem+env(safe-area-inset-top))] z-[95] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full bg-lumina-ink px-5 py-3 text-center text-sm font-semibold text-white shadow-xl"
    >
      {toast.message}
    </div>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const { t, pick, lang } = useLuminaCopy();
  return (
    <div className="lumina-root flex min-h-screen flex-col">
      <DemoNotice badge={t.demo.badge} text={pick(DEMO_NOTICE)} cta={t.demo.cta} />
      {children}
      <Toast />
      <WhatsAppButton
        message={lang === "ar" ? WHATSAPP_MESSAGES.clinicDemo : WHATSAPP_MESSAGES.clinicDemoEn}
        label={t.demo.whatsappLabel}
        // On phones every page has its own bottom bar (the booking button or
        // the wizard's navigation); the contact page keeps a WhatsApp card.
        hideOnMobile
      />
    </div>
  );
}

export default function LuminaShell({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider defaultLanguage="ar" storageKey="lumina-language" storage="session">
      <LuminaProvider>
        <Frame>{children}</Frame>
      </LuminaProvider>
    </LanguageProvider>
  );
}
