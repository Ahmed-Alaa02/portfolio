"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/context/LanguageState";
import DemoNotice from "@/components/demo-kit/DemoNotice";
import WhatsAppButton from "@/components/ui/WhatsAppButton";
import { WHATSAPP_MESSAGES } from "@/config/site";
import { DEMO_NOTICE, SOFRA_BRAND } from "@/data/sofra";
import { SofraProvider, useSofra, useSofraCopy } from "./SofraContext";
import { BagIcon, CalendarIcon, GlobeIcon, HomeIcon, MenuBookIcon, PinIcon } from "./icons";
import { OpenStatus, StarPattern, Wrap, btn } from "./ui";

const base = SOFRA_BRAND.basePath;

export function Wordmark({ light = false, size = "md" }: { light?: boolean; size?: "md" | "lg" }) {
  const { pick } = useSofraCopy();
  return (
    <Link href={base} className="group flex items-baseline gap-2" aria-label={pick(SOFRA_BRAND.name)}>
      <span
        className={`sofra-brand leading-none ${size === "lg" ? "text-5xl" : "text-[2rem]"} ${light ? "text-sofra-cream" : "text-sofra-olive"}`}
        aria-hidden="true"
      >
        سُفرة
      </span>
      <span className={`text-[11px] font-bold ${light ? "text-sofra-saffron" : "text-sofra-terracotta"}`} aria-hidden="true">
        {pick(SOFRA_BRAND.descriptor)}
      </span>
    </Link>
  );
}

export function LanguageButton({ light = false }: { light?: boolean }) {
  const { t, lang, toggleLanguage } = useSofraCopy();
  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={t.langSwitchLabel}
      lang={lang === "ar" ? "en" : "ar"}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold transition ${
        light ? "text-sofra-cream hover:bg-white/10" : "text-sofra-olive hover:bg-sofra-sand"
      }`}
    >
      <GlobeIcon className="h-4 w-4" />
      {t.langSwitch}
    </button>
  );
}

function useNav() {
  const { t } = useSofraCopy();
  return [
    { href: base, label: t.nav.home, short: t.nav.home, icon: HomeIcon },
    { href: `${base}/menu`, label: t.nav.menu, short: t.nav.menu, icon: MenuBookIcon },
    { href: `${base}/basket`, label: t.nav.basket, short: t.nav.basket, icon: BagIcon },
    { href: `${base}/reserve`, label: t.nav.reserve, short: t.nav.reserveShort, icon: CalendarIcon },
    { href: `${base}/branches`, label: t.nav.branches, short: t.nav.branches, icon: PinIcon },
  ];
}

const isActive = (pathname: string, href: string) =>
  href === base ? pathname === base : pathname === href || pathname.startsWith(`${href}/`);

function Header() {
  const { t } = useSofraCopy();
  const { basketCount, ready } = useSofra();
  const pathname = usePathname() ?? "";
  const overlay = pathname === base;
  const nav = useNav().filter((n) => n.href !== base && !n.href.endsWith("/basket"));
  return (
    <header
      className={
        overlay
          ? "absolute inset-x-0 top-0 z-40"
          : "sticky top-0 z-40 border-b border-sofra-line/80 bg-sofra-cream/95 backdrop-blur"
      }
    >
      <Wrap className="flex h-[4.5rem] items-center justify-between gap-4">
        <Wordmark light={overlay} />
        <nav aria-label={t.nav.main} className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              className={`relative px-3 py-2 text-[15px] font-bold transition ${
                overlay ? "text-sofra-cream/90 hover:text-white" : "text-sofra-ink/80 hover:text-sofra-olive"
              } ${isActive(pathname, item.href) ? "after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:bg-sofra-terracotta" : ""}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <LanguageButton light={overlay} />
          <Link
            href={`${base}/basket`}
            aria-label={`${t.nav.basket} (${ready ? basketCount : 0})`}
            className={`relative hidden h-10 w-10 items-center justify-center rounded-full md:flex ${
              overlay ? "text-sofra-cream hover:bg-white/10" : "text-sofra-olive hover:bg-sofra-sand"
            }`}
          >
            <BagIcon className="h-5 w-5" />
            {ready && basketCount > 0 && (
              <span className="absolute -end-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-sofra-terracotta px-1 text-[11px] font-bold text-white">
                {basketCount}
              </span>
            )}
          </Link>
          <Link href={`${base}/reserve`} className={`${btn.primary} ms-1 hidden !px-5 !py-2.5 lg:inline-flex`}>
            {t.nav.reserve}
          </Link>
        </div>
      </Wrap>
    </header>
  );
}

function BottomNav() {
  const { t } = useSofraCopy();
  const { basketCount, ready } = useSofra();
  const pathname = usePathname() ?? "";
  return (
    <nav
      aria-label={t.nav.main}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-sofra-line bg-sofra-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      data-testid="bottom-nav"
    >
      <ul className="grid grid-cols-5">
        {useNav().map(({ href, short, icon: Icon }) => {
          const active = isActive(pathname, href);
          const isBasket = href.endsWith("/basket");
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-bold ${active ? "text-sofra-terracotta" : "text-sofra-ink/70"}`}
              >
                <span className="relative">
                  <Icon className="h-6 w-6" />
                  {isBasket && ready && basketCount > 0 && (
                    <span className="absolute -end-2 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sofra-terracotta px-1 text-[10px] text-white">
                      {basketCount}
                    </span>
                  )}
                </span>
                {short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Footer() {
  const { t, pick } = useSofraCopy();
  const { branches } = useSofra();
  const links = useNav().slice(1);
  return (
    <footer className="relative mt-auto overflow-hidden bg-sofra-olive text-sofra-cream/85">
      <StarPattern color="#E3A72F" opacity={0.09} />
      <Wrap className="relative grid gap-10 py-14 md:grid-cols-[1.3fr_1fr_1.2fr]">
        <div>
          <Wordmark light size="lg" />
          <p className="mt-5 max-w-sm text-sm leading-7">{t.footer.about}</p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-sofra-saffron">{t.footer.links}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2.5 text-sm md:grid-cols-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={`${base}/admin`} className="hover:text-white">
                {t.nav.admin}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold text-sofra-saffron">{t.nav.branches}</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {branches.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sofra-cream">{pick(b.name)}</span>
                <OpenStatus branch={b} tone="dark" />
              </li>
            ))}
          </ul>
        </div>
      </Wrap>
      <div className="relative border-t border-white/10">
        <Wrap className="flex flex-col gap-2 py-5 text-xs text-sofra-cream/60 sm:flex-row sm:items-center sm:justify-between">
          <p>{t.footer.fictional}</p>
          <p>
            {t.footer.madeBy}{" "}
            <Link href="/shops" className="font-bold text-sofra-saffron hover:underline">
              {t.footer.developer}
            </Link>
          </p>
        </Wrap>
      </div>
    </footer>
  );
}

function Toast() {
  const { toast } = useSofra();
  if (!toast) return null;
  return (
    <div
      key={toast.id}
      role="status"
      aria-live="polite"
      className="toast-in pointer-events-none fixed left-1/2 top-[calc(5rem+env(safe-area-inset-top))] z-[95] md:top-[7.5rem] w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-full bg-sofra-olive px-5 py-3 text-center text-sm font-bold text-sofra-cream shadow-xl ring-2 ring-sofra-saffron"
    >
      {toast.message}
    </div>
  );
}

/** Site pages: header, footer and the phone bottom navigation. */
export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <>
      {/* Positioned wrapper: on the homepage the header floats over the hero. */}
      <div className="relative flex flex-1 flex-col">
        <Header />
        <main className="flex-1">{children}</main>
      </div>
      <Footer />
      {/* Keeps the footer clear of the bottom navigation on phones. */}
      <div aria-hidden="true" className="h-[calc(4rem+env(safe-area-inset-bottom))] bg-sofra-olive md:hidden" />
      <BottomNav />
    </>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const { t, pick, lang } = useSofraCopy();
  return (
    <div className="sofra-root flex min-h-screen flex-col">
      <DemoNotice badge={t.demo.badge} text={pick(DEMO_NOTICE)} cta={t.demo.cta} />
      {children}
      <Toast />
      <WhatsAppButton
        message={lang === "ar" ? WHATSAPP_MESSAGES.restaurantDemo : WHATSAPP_MESSAGES.restaurantDemoEn}
        label={t.demo.whatsappLabel}
        // Phones have the bottom navigation; the basket keeps a WhatsApp option.
        hideOnMobile
      />
    </div>
  );
}

export default function SofraShell({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider defaultLanguage="ar" storageKey="sofra-language" storage="session">
      <SofraProvider>
        <Frame>{children}</Frame>
      </SofraProvider>
    </LanguageProvider>
  );
}
