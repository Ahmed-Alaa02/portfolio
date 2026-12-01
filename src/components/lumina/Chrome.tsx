"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { LUMINA_BRAND, branches } from "@/data/lumina";
import { formatTime } from "@/lib/format";
import { useLuminaCopy } from "./LuminaContext";
import { CalendarIcon, CloseIcon, GlobeIcon, MenuIcon } from "./icons";
import { Container, btn } from "./ui";

const base = LUMINA_BRAND.basePath;

export function Logo({ light = false }: { light?: boolean }) {
  const { pick } = useLuminaCopy();
  return (
    <Link href={base} className="flex items-center gap-2.5" aria-label={pick(LUMINA_BRAND.name)}>
      <span
        aria-hidden="true"
        className={`flex h-9 w-9 items-center justify-center rounded-xl text-lg font-bold ${
          light ? "bg-white text-lumina-teal" : "bg-lumina-teal text-white"
        }`}
      >
        {LUMINA_BRAND.mark}
      </span>
      <span className={`text-lg font-bold leading-none ${light ? "text-white" : "text-lumina-ink"}`}>
        {pick(LUMINA_BRAND.name)}
      </span>
    </Link>
  );
}

export function LanguageToggle({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { t, toggleLanguage, lang } = useLuminaCopy();
  return (
    <button
      type="button"
      onClick={toggleLanguage}
      aria-label={t.langSwitchLabel}
      lang={lang === "ar" ? "en" : "ar"}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition ${
        tone === "light" ? "text-lumina-ink hover:bg-lumina-mint/60" : "text-white hover:bg-white/10"
      }`}
    >
      <GlobeIcon className="h-4 w-4" />
      {t.langSwitch}
    </button>
  );
}

function useNav() {
  const { t } = useLuminaCopy();
  return [
    { href: base, label: t.nav.home },
    { href: `${base}/services`, label: t.nav.services },
    { href: `${base}/doctors`, label: t.nav.doctors },
    { href: `${base}/contact`, label: t.nav.contact },
    { href: `${base}/my-booking`, label: t.nav.myBooking },
  ];
}

const isActive = (pathname: string, href: string) =>
  href === base ? pathname === base : pathname === href || pathname.startsWith(`${href}/`);

export function SiteHeader() {
  const { t } = useLuminaCopy();
  const nav = useNav();
  const pathname = usePathname() ?? "";
  const [open, setOpen] = useState(false);

  // Close the mobile menu after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-lumina-line/80 bg-white/90 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label={t.nav.menu} className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(pathname, item.href) ? "page" : undefined}
              className={`rounded-full px-3.5 py-2 text-[15px] font-medium transition ${
                isActive(pathname, item.href)
                  ? "bg-lumina-mint text-lumina-teal-dark"
                  : "text-lumina-ink/80 hover:bg-lumina-mint/50 hover:text-lumina-ink"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <LanguageToggle />
          <Link href={`${base}/book`} className={`${btn.primary} hidden !px-5 !py-2.5 sm:inline-flex`}>
            <CalendarIcon className="h-4 w-4" />
            {t.nav.book}
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-lumina-ink hover:bg-lumina-mint/60 lg:hidden"
            aria-expanded={open}
            aria-controls="lumina-menu"
            aria-label={open ? t.nav.close : t.nav.menu}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </Container>
      {open && (
        <nav id="lumina-menu" aria-label={t.nav.menu} className="border-t border-lumina-line bg-white lg:hidden">
          <Container className="flex flex-col py-3">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={`rounded-xl px-3 py-3 text-base font-medium ${
                  isActive(pathname, item.href) ? "bg-lumina-mint text-lumina-teal-dark" : "text-lumina-ink"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </Container>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  const { t, pick, lang } = useLuminaCopy();
  const nav = useNav();
  const hours = `${formatTime(branches[0].open, lang)} – ${formatTime(branches[0].close, lang)}`;
  return (
    <footer className="mt-auto bg-lumina-ink text-white/80">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">{t.footer.about}</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-white">{t.footer.links}</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm sm:grid-cols-1">
            {nav.slice(1).map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-white">
                  {item.label}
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
          <h2 className="text-sm font-semibold text-white">{t.footer.hours}</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {branches.map((b) => (
              <li key={b.id}>
                <span className="block text-white">{pick(b.name)}</span>
                <span>
                  {t.common.satToThu}: <span>{hours}</span>
                </span>
              </li>
            ))}
            <li className="text-white/60">{t.common.closedFriday}</li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-2 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>{t.footer.rights}</p>
          <p>
            {t.footer.madeBy}{" "}
            <Link href="/shops" className="font-semibold text-[#F2C46D] hover:underline">
              {t.footer.developer}
            </Link>
          </p>
        </Container>
      </div>
    </footer>
  );
}

/** Phone-only bottom bar with the booking action. */
export function MobileBookBar() {
  const { t } = useLuminaCopy();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-lumina-line bg-white/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
      <Link href={`${base}/book`} className={`${btn.primary} w-full`}>
        <CalendarIcon className="h-4 w-4" />
        {t.nav.book}
      </Link>
    </div>
  );
}

export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const showBar = !pathname.startsWith(`${base}/book`);
  return (
    <>
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      {showBar && (
        <>
          {/* Keeps the footer clear of the fixed bar on phones. */}
          <div aria-hidden="true" className="h-[calc(4.5rem+env(safe-area-inset-bottom))] bg-lumina-ink md:hidden" />
          <MobileBookBar />
        </>
      )}
    </>
  );
}
