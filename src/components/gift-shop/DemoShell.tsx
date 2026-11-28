"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { GiftShopProvider, useGiftShop } from "./GiftShopContext";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { DEMO_NOTICE, DEMO_STORE } from "@/data/giftShop";
import { WHATSAPP_MESSAGES } from "@/config/site";

function DemoBanner() {
  return (
    <div
      role="note"
      className="relative z-[60] bg-[#2A1E1B] text-[#FBEFD9] text-[12px] sm:text-[13px] leading-relaxed"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-1.5 px-4 py-2.5 text-center sm:flex-row sm:justify-between sm:text-start">
        <p className="flex items-start gap-2">
          <span className="mt-0.5 shrink-0 rounded bg-[#F2C46D] px-1.5 py-px text-[10px] font-bold text-[#2A1E1B]">
            نموذج تجريبي
          </span>
          <span>{DEMO_NOTICE}</span>
        </p>
        <Link
          href="/shops"
          className="shrink-0 font-semibold text-[#F2C46D] underline-offset-4 hover:underline"
        >
          عايز موقع زي ده لبراندك؟
        </Link>
      </div>
    </div>
  );
}

function Toast() {
  const { toast } = useGiftShop();
  if (!toast) return null;
  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="toast-in pointer-events-none fixed top-[calc(4.75rem+env(safe-area-inset-top))] left-1/2 z-[95] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full bg-farha-ink px-5 py-3 text-center text-sm font-semibold text-white shadow-xl"
    >
      {toast.message}
    </div>
  );
}

export default function DemoShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isProductPage = pathname?.startsWith(`${DEMO_STORE.basePath}/products/`) ?? false;

  // Client-side navigation from an English page keeps the old <html> attrs.
  useEffect(() => {
    const html = document.documentElement;
    html.lang = "ar";
    html.dir = "rtl";
  }, []);

  return (
    <GiftShopProvider>
      <DemoBanner />
      {children}
      <Toast />
      <WhatsAppButton
        message={WHATSAPP_MESSAGES.giftShopDemo}
        label="تواصل مع أحمد على واتساب بخصوص متجر مشابه"
        hideOnMobile={isProductPage}
      />
    </GiftShopProvider>
  );
}
