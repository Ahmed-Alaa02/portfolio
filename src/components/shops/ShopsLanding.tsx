"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useLanguageState } from "@/context/LanguageState";
import { shopsContent } from "@/locales/shops";
import { SITE_DOMAIN, WHATSAPP_MESSAGES, whatsappLink } from "@/config/site";
import WhatsAppButton, { WhatsAppIcon } from "@/components/ui/WhatsAppButton";
import { BrowserFrame, PhoneFrame } from "@/components/ui/DeviceFrames";
import DemoShowcase, { ConsultBand, type DemoProductPreview } from "./DemoShowcase";
import RealProjects from "./RealProjects";
import DashboardShowcase from "./DashboardShowcase";
import { accentOf } from "./accents";
import { Arrow, Check, Reveal, SectionHeading } from "./parts";

export type { DemoProductPreview };

/** Hero previews: the three demos, each with a real screenshot. */
const HERO_PREVIEWS = {
  store: { href: "/demo/gift-shop", src: "/images/shops/hero/farha.webp" },
  booking: { href: "/demo/dental-clinic", src: "/images/shops/hero/lumina.webp" },
  restaurant: { href: "/demo/restaurant", src: "/images/shops/hero/sofra-mobile.webp" },
} as const;

/** A demo's label, in its own accent, pinned to a hero preview. */
function PreviewChip({ id, label, className = "" }: { id: string; label: string; className?: string }) {
  const a = accentOf(id);
  return (
    <span className={`absolute z-30 rounded-full bg-matte-bg shadow-[0_10px_30px_-10px_rgba(0,0,0,0.9)] ${className}`}>
      <span className={`t-label inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold sm:text-xs ${a.chip}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${a.dot}`} aria-hidden />
        {label}
      </span>
    </span>
  );
}

const benefitIcons: Record<string, ReactNode> = {
  link: <path d="M10 14a4 4 0 005.66 0l3-3a4 4 0 00-5.66-5.66l-1 1M14 10a4 4 0 00-5.66 0l-3 3a4 4 0 005.66 5.66l1-1" />,
  grid: (
    <>
      <rect x="4" y="4" width="7" height="7" rx="1.5" />
      <rect x="13" y="4" width="7" height="7" rx="1.5" />
      <rect x="4" y="13" width="7" height="7" rx="1.5" />
      <rect x="13" y="13" width="7" height="7" rx="1.5" />
    </>
  ),
  tag: (
    <>
      <path d="M3 12V4h8l10 10-8 8L3 12z" />
      <circle cx="7.5" cy="8.5" r="1.3" />
    </>
  ),
  whatsapp: <path d="M4 20l1.3-3.9A8 8 0 1112 20a8 8 0 01-4-1.1L4 20z" />,
  bag: (
    <>
      <path d="M6 7h12l1 13H5L6 7z" />
      <path d="M9 7a3 3 0 016 0" />
    </>
  ),
  dashboard: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M3 9h18M9 9v11" />
    </>
  ),
  phone: (
    <>
      <rect x="7" y="2.5" width="10" height="19" rx="2" />
      <path d="M11 18.5h2" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  share: (
    <>
      <circle cx="18" cy="5.5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="18.5" r="2.5" />
      <path d="M8.3 10.8l7.4-4M8.3 13.2l7.4 4" />
    </>
  ),
};

const InstagramIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
  </svg>
);

const FacebookIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H8v3h2.5V21h3z" />
  </svg>
);

/* ---------- page ---------- */

export default function ShopsLanding({ demoProducts }: { demoProducts: DemoProductPreview[] }) {
  const { language, isRTL, toggleLanguage } = useLanguageState();
  const t = shopsContent[language];
  const [menuOpen, setMenuOpen] = useState(false);

  const generalLink = whatsappLink(WHATSAPP_MESSAGES.general);
  const reviewLink = whatsappLink(WHATSAPP_MESSAGES.pageReview);

  // Client navigation from another surface keeps the old <html> attributes.
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
  }, [language, isRTL]);

  // The browser tab title follows the chosen language. The server sends the
  // Arabic title, and Next.js can re-apply it after this effect has run (its
  // metadata may finish rendering later), so put the chosen title back
  // whenever it's replaced by the other /shops title. Titles of other pages
  // are never touched, so navigating away isn't affected.
  useEffect(() => {
    const wanted = t.meta.title;
    const shopsTitles = new Set(Object.values(shopsContent).map((c) => c.meta.title));
    const apply = () => {
      if (document.title !== wanted && shopsTitles.has(document.title)) document.title = wanted;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [t]);

  return (
    <>
      <div dir={isRTL ? "rtl" : "ltr"} lang={language} className="relative min-h-screen overflow-x-clip bg-matte-bg text-matte-text">
        {/* warm ambient light */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[900px] bg-[radial-gradient(ellipse_70%_55%_at_70%_0%,rgba(201,169,110,0.16),transparent_65%),radial-gradient(ellipse_50%_40%_at_10%_20%,rgba(196,134,106,0.10),transparent_60%)]" />

        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-matte-border/70 bg-matte-bg/90 backdrop-blur supports-[backdrop-filter]:bg-matte-bg/75">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
            {/* Links to the portfolio skip prefetching: it has its own root layout,
                so navigating there is a full page load and a prefetch would only
                download data and fonts that get thrown away. */}
            <Link href="/" prefetch={false} dir="ltr" className="font-mono text-sm text-matte-text transition-colors hover:text-matte-highlight sm:text-base" aria-label={t.nav.portfolio}>
              <span className="text-matte-muted">&lt;</span>ahmedalaa<span className="text-matte-gold">.info</span>
              <span className="text-matte-muted">/&gt;</span>
            </Link>
            <nav aria-label="Primary" className="hidden flex-1 justify-center lg:flex">
              <ul className="flex items-center gap-1">
                {t.nav.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="rounded-full px-3 py-2 text-sm text-matte-muted transition-colors hover:text-matte-gold">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="ms-auto flex items-center gap-2 lg:ms-0">
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label={t.meta.langToggleLabel}
                className="rounded-full border border-matte-border px-3 py-2 text-xs font-semibold text-matte-gold transition-colors hover:border-matte-gold/40"
              >
                {t.meta.langToggle}
              </button>
              <a
                href={generalLink}
                target="_blank"
                rel="noopener noreferrer"
                className="t-button hidden items-center gap-2 rounded-full bg-[#0F7A40] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0B6635] sm:inline-flex"
              >
                <WhatsAppIcon className="h-4 w-4" />
                {t.nav.cta}
              </a>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-controls="shops-menu"
                aria-label={t.nav.menu}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-matte-border text-matte-secondary lg:hidden"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
                  {menuOpen ? <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" /> : <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />}
                </svg>
              </button>
            </div>
          </div>
          {menuOpen && (
            <nav id="shops-menu" aria-label={t.nav.menu} className="border-t border-matte-border bg-matte-bg lg:hidden">
              <ul className="mx-auto grid max-w-6xl gap-1 px-4 py-3">
                {t.nav.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} onClick={() => setMenuOpen(false)} className="block rounded-xl px-3 py-3 text-sm text-matte-secondary hover:bg-matte-surface">
                      {l.label}
                    </a>
                  </li>
                ))}
                <li className="border-t border-matte-border pt-2">
                  <Link href="/" prefetch={false} className="block rounded-xl px-3 py-3 text-sm text-matte-muted hover:bg-matte-surface">
                    {t.nav.portfolio}
                  </Link>
                </li>
              </ul>
            </nav>
          )}
        </header>

        <main className="relative">
          {/* 1 — Hero */}
          <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 sm:pt-16 lg:grid-cols-[1.12fr_1fr] lg:gap-10 lg:pb-24">
            <div>
              {/* Rendered without a JS entrance animation: it's the LCP element on phones. */}
              <h1>
                <span className="t-label mb-4 inline-flex items-center gap-2 rounded-full border border-matte-gold/30 bg-matte-gold/[0.07] px-3.5 py-1.5 text-xs font-semibold text-matte-highlight sm:text-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-matte-gold" aria-hidden />
                  {t.hero.eyebrow}
                </span>
                <span className="t-display block text-balance text-[2.1rem] font-bold leading-[1.2] text-matte-text sm:text-[3rem]">
                  {t.hero.title}
                </span>
              </h1>
              <p className="t-lead mt-5 max-w-xl text-base leading-relaxed text-matte-secondary sm:text-lg">
                {t.hero.description}
              </p>
              <div className="motion-safe:animate-slide-up mt-5 flex flex-wrap items-center gap-2 text-sm text-matte-muted">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-matte-border px-2.5 py-1 text-matte-secondary"><InstagramIcon /> Instagram</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-matte-border px-2.5 py-1 text-matte-secondary"><FacebookIcon /> Facebook</span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-matte-border px-2.5 py-1 text-matte-secondary"><WhatsAppIcon className="h-4 w-4" /> WhatsApp</span>
                <span className="t-pretty basis-full pt-1 sm:basis-auto sm:pt-0">{t.hero.worksWith}</span>
              </div>
              <div className="motion-safe:animate-slide-up mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#demo" className="btn-cyber-primary inline-flex items-center justify-center gap-2 px-7 py-4 text-base">
                  {t.hero.primaryCta}
                  <Arrow isRTL={isRTL} />
                </a>
                <a href={reviewLink} target="_blank" rel="noopener noreferrer" className="btn-cyber-secondary inline-flex items-center justify-center gap-2 px-7 py-4 text-base">
                  <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
                  {t.hero.secondaryCta}
                </a>
              </div>
            </div>

            {/* Three demos, layered: the store behind, the clinic in front, the restaurant on a phone. */}
            <div className="motion-safe-only relative mx-auto w-full max-w-xl animate-fade-in pb-4 pt-5 lg:max-w-none" data-testid="hero-previews">
              {(() => {
                const [store, booking, restaurant] = t.hero.previews;
                return (
                  <>
                    <span className="t-label absolute -top-1 left-0 z-30 rounded-full border border-matte-teal/40 bg-matte-bg px-3 py-1 text-[11px] font-bold text-matte-teal shadow-lg">
                      {t.hero.demoLabel}
                    </span>
                    <Link href={HERO_PREVIEWS.store.href} data-preview="store" aria-label={`${store.label}: ${store.alt}`} className="group relative z-0 block w-[80%] pt-3.5">
                      <PreviewChip id="store" label={store.label} className="right-4 top-0" />
                      <BrowserFrame src={HERO_PREVIEWS.store.src} alt={store.alt} url={`${SITE_DOMAIN}${HERO_PREVIEWS.store.href}`} priority sizes="(min-width: 1024px) 440px, 74vw" className="opacity-95" />
                    </Link>
                    <Link href={HERO_PREVIEWS.booking.href} data-preview="booking" aria-label={`${booking.label}: ${booking.alt}`} className="group relative z-10 -mt-[30%] ms-auto block w-[80%]">
                      <PreviewChip id="booking" label={booking.label} className="-bottom-3 end-3" />
                      <BrowserFrame src={HERO_PREVIEWS.booking.src} alt={booking.alt} url={`${SITE_DOMAIN}${HERO_PREVIEWS.booking.href}`} priority sizes="(min-width: 1024px) 440px, 74vw" />
                    </Link>
                    <Link href={HERO_PREVIEWS.restaurant.href} data-preview="restaurant" aria-label={`${restaurant.label}: ${restaurant.alt}`} className="group absolute bottom-0 start-[4%] z-20 block w-[24%] min-w-[5.75rem] max-w-[9.5rem]">
                      <PreviewChip id="restaurant" label={restaurant.label} className="-top-3 start-1/2 -translate-x-1/2 rtl:translate-x-1/2" />
                      <PhoneFrame src={HERO_PREVIEWS.restaurant.src} alt={restaurant.alt} sizes="152px" />
                    </Link>
                  </>
                );
              })()}
            </div>
          </section>

          {/* Audiences */}
          <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
            <Reveal>
              <h2 className="t-label mb-6 text-center text-sm font-semibold text-matte-gold">{t.audiences.title}</h2>
            </Reveal>
            <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5" data-testid="audiences">
              {t.audiences.items.map((a, i) => (
                <Reveal
                  as="li"
                  key={a.title}
                  delay={i * 0.05}
                  className={`group relative overflow-hidden rounded-3xl border border-matte-border ${
                    i === 0 ? "col-span-2 aspect-[16/10] sm:aspect-[16/8] lg:col-span-1 lg:aspect-[3/4.4]" : "aspect-[3/4.4]"
                  }`}
                >
                    <Image src={a.image} alt="" fill sizes={i === 0 ? "(min-width: 1024px) 220px, 100vw" : "(min-width: 1024px) 220px, 50vw"} className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10" />
                    <span className="t-label absolute start-3 top-3 rounded-full border border-matte-gold/35 bg-black/60 px-2.5 py-1 text-[11px] font-semibold text-matte-highlight backdrop-blur-sm">
                      {a.solution}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <h3 className="t-title text-base font-bold leading-snug text-white">{a.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-white/80 sm:text-[13px]">{a.text}</p>
                    </div>
                </Reveal>
              ))}
            </ul>
          </section>

          {/* 2 — Problems */}
          <section className="border-y border-matte-border bg-matte-surface/60 py-20 sm:py-24">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <SectionHeading title={t.problems.title} intro={t.problems.intro} />
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {t.problems.items.map((p, i) => (
                  <Reveal as="li" key={p} delay={i * 0.04} className="flex h-full items-start gap-3 rounded-2xl border border-matte-border bg-matte-bg/60 p-5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C4866A]/15 text-sm font-bold text-[#E0A585]">?</span>
                      <p className="t-body text-[15px] leading-relaxed text-matte-secondary">{p}</p>
                  </Reveal>
                ))}
              </ul>
              <Reveal className="mt-8">
                <div className="rounded-3xl border border-matte-gold/30 bg-gradient-to-br from-matte-gold/[0.12] to-transparent p-6 sm:p-8">
                  <h3 className="t-title-lg text-xl font-extrabold text-matte-highlight sm:text-2xl">{t.problems.solutionTitle}</h3>
                  <p className="t-lead mt-3 max-w-3xl text-base leading-relaxed text-matte-secondary">{t.problems.solution}</p>
                </div>
              </Reveal>
            </div>
          </section>

          {/* 3 — Benefits */}
          <section id="benefits" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6 sm:py-28">
            <SectionHeading title={t.benefits.title} />
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {t.benefits.items.map((b, i) => (
                <Reveal as="li" key={b.title} delay={(i % 5) * 0.04} className="h-full rounded-2xl border border-matte-border bg-matte-surface p-5 transition-colors hover:border-matte-gold/35">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-matte-gold/10 text-matte-gold">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        {benefitIcons[b.icon]}
                      </svg>
                    </span>
                    <h3 className="t-title mt-4 font-bold leading-snug text-matte-text">{b.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-matte-muted">{b.text}</p>
                </Reveal>
              ))}
            </ul>
            <Reveal className="mt-6">
              <p className="rounded-2xl border border-matte-border bg-matte-bg p-5 text-sm leading-relaxed text-matte-muted">
                <span className="font-bold text-matte-secondary">ⓘ </span>
                {t.benefits.seoNote}
              </p>
            </Reveal>
          </section>

          {/* 4 — Demos: one per kind of business */}
          <DemoShowcase t={t} isRTL={isRTL} products={demoProducts} />

          {/* Real, completed projects (not concept demos) */}
          <RealProjects copy={t.realProjects} />

          {/* Every business is different — talk to us */}
          <ConsultBand t={t} isRTL={isRTL} />

          {/* Done for you */}
          <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-start">
              <div className="lg:sticky lg:top-24">
                <SectionHeading title={t.doneForYou.title} intro={t.doneForYou.intro} />
                <Reveal>
                  <p className="rounded-2xl border border-matte-border bg-matte-surface p-5 text-sm leading-relaxed text-matte-muted">{t.doneForYou.note}</p>
                </Reveal>
              </div>
              <ol className="grid gap-3 sm:grid-cols-2">
                {t.doneForYou.items.map((item, i) => (
                  <Reveal as="li" key={item} delay={(i % 2) * 0.05} className="flex h-full items-center gap-3 rounded-2xl border border-matte-border bg-matte-surface p-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-matte-gold/40 font-mono text-sm text-matte-gold">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="t-body text-[15px] font-semibold leading-snug text-matte-secondary">{item}</span>
                  </Reveal>
                ))}
              </ol>
            </div>
          </section>

          {/* 5 — Dashboards: one per kind of business */}
          <DashboardShowcase t={t} isRTL={isRTL} />

          {/* 6 — Packages */}
          <section id="packages" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28">
            <SectionHeading title={t.packages.title} intro={t.packages.intro} center />
            {/* The three kinds of service, each with an example demo where there is one. */}
            <ul className="mb-12 grid gap-3 md:grid-cols-3" data-testid="service-groups">
              {t.packages.groups.map((g, i) => (
                <Reveal as="li" key={g.id} delay={i * 0.05} className="h-full">
                  <div className="flex h-full flex-col rounded-2xl border border-matte-border bg-matte-surface/70 p-5" data-group={g.id}>
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-matte-gold/50 font-mono text-sm font-bold text-matte-gold">{g.id}</span>
                      <h3 className="t-title font-bold leading-snug text-matte-text">{g.title}</h3>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-matte-secondary">{g.text}</p>
                    <p className="mt-2 text-xs text-matte-muted">{g.fit}</p>
                    {g.example && g.exampleHref && (
                      <Link href={g.exampleHref} className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-matte-gold hover:text-matte-highlight">
                        {g.example}
                        <Arrow isRTL={isRTL} />
                      </Link>
                    )}
                  </div>
                </Reveal>
              ))}
            </ul>
            <div className="grid gap-5 md:grid-cols-2 lg:items-stretch">
              {t.packages.items.map((pkg, i) => (
                <Reveal key={pkg.id} delay={(i % 2) * 0.06} className="h-full">
                  <article
                    data-package={pkg.id}
                    className={`relative flex h-full flex-col rounded-3xl border p-6 sm:p-7 ${
                      pkg.highlight
                        ? "border-matte-gold/60 bg-gradient-to-b from-matte-gold/[0.12] to-matte-surface shadow-[0_40px_90px_-50px_rgba(201,169,110,0.6)]"
                        : "border-matte-border bg-matte-surface"
                    }`}
                  >
                    {pkg.highlight && (
                      <span className="t-label absolute -top-3 start-6 rounded-full bg-matte-gold px-3 py-1 text-[11px] font-bold text-matte-bg">
                        {t.packages.highlightLabel}
                      </span>
                    )}
                    <span className="t-label mb-3 inline-flex w-fit items-center gap-2 text-xs font-semibold text-matte-muted">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full border border-matte-border font-mono text-[11px] text-matte-gold">{pkg.group}</span>
                      {t.packages.groups.find((g) => g.id === pkg.group)?.title}
                    </span>
                    <h3 className="t-title-lg text-xl font-extrabold text-matte-text">{pkg.name}</h3>
                    <p className="mt-2 min-h-[3rem] text-sm leading-relaxed text-matte-muted">{pkg.forWho}</p>
                    <div className="mt-5 border-y border-matte-border py-5">
                      {pkg.price ? (
                        <p className="text-matte-muted">
                          <span className="block text-xs">{t.packages.from}</span>
                          <span className="mt-1 flex items-baseline gap-2">
                            <span className="text-4xl font-extrabold tracking-tight text-matte-highlight" dir="ltr">{pkg.price}</span>
                            <span className="text-sm font-semibold text-matte-secondary">{t.packages.currency}</span>
                          </span>
                        </p>
                      ) : (
                        <p className="t-title-lg text-xl font-extrabold leading-snug text-matte-highlight">{pkg.customPrice}</p>
                      )}
                    </div>
                    <ul className="mt-5 space-y-2.5">
                      {pkg.features.map((f) => (
                        <li key={f} className="flex items-start gap-2.5 text-sm text-matte-secondary">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-matte-gold" />
                          {f}
                        </li>
                      ))}
                    </ul>
                    {pkg.extraTitle && (
                      <div className="mt-5 rounded-2xl border border-matte-gold/25 bg-matte-bg/50 p-4">
                        <p className="text-sm font-bold text-matte-highlight">{pkg.extraTitle}</p>
                        <ul className="mt-2 space-y-1.5">
                          {pkg.extra.map((e) => (
                            <li key={e} className="flex items-center gap-2 text-sm text-matte-secondary">
                              <span className="h-1.5 w-1.5 rounded-full bg-matte-gold" aria-hidden />
                              {e}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {pkg.note && <p className="mt-5 text-xs leading-relaxed text-matte-muted">{pkg.note}</p>}
                    <div className="mt-auto pt-6">
                      <a
                        href={whatsappLink(pkg.message)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex w-full items-center justify-center gap-2 px-5 py-3.5 text-sm ${pkg.highlight ? "btn-cyber-primary" : "btn-cyber-secondary"}`}
                      >
                        <WhatsAppIcon className="h-4 w-4" />
                        {t.packages.ctaLabel}
                      </a>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-6">
              <p className="mx-auto max-w-3xl rounded-2xl border border-matte-border bg-matte-surface/60 px-5 py-4 text-center text-sm leading-relaxed text-matte-secondary">
                {t.packages.oneTimeNote}
              </p>
            </Reveal>
          </section>

          {/* Hosting & annual service */}
          <section className="border-y border-matte-border bg-matte-surface/60 py-20 sm:py-24">
            <div className="mx-auto max-w-6xl px-4 sm:px-6">
              <SectionHeading title={t.hosting.title} intro={t.hosting.intro} />
              <div className="grid gap-5 lg:grid-cols-2">
                <Reveal className="h-full">
                  <div className="h-full rounded-3xl border border-matte-border bg-matte-bg p-6 sm:p-7">
                    <span className="t-label rounded-full bg-matte-gold/10 px-3 py-1 text-xs font-bold text-matte-highlight">{t.hosting.oneTime.badge}</span>
                    <h3 className="t-title-lg mt-4 text-xl font-extrabold text-matte-text">{t.hosting.oneTime.title}</h3>
                    <p className="t-body mt-2 text-[15px] leading-relaxed text-matte-secondary">{t.hosting.oneTime.text}</p>
                  </div>
                </Reveal>
                <Reveal delay={0.06} className="h-full">
                  <div className="h-full rounded-3xl border border-matte-border bg-matte-bg p-6 sm:p-7">
                    <span className="t-label rounded-full bg-matte-teal/10 px-3 py-1 text-xs font-bold text-matte-teal">{t.hosting.annual.badge}</span>
                    <h3 className="t-title-lg mt-4 text-xl font-extrabold text-matte-text">{t.hosting.annual.title}</h3>
                    <p className="t-body mt-2 text-[15px] leading-relaxed text-matte-secondary">{t.hosting.annual.text}</p>
                    <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                      {t.hosting.annual.items.map((item) => (
                        <li key={item} className="flex items-start gap-2 text-sm text-matte-secondary">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-matte-teal" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              </div>
              <ul className="mt-5 grid gap-3 md:grid-cols-3">
                {t.hosting.points.map((p) => (
                  <li key={p} className="rounded-2xl border border-matte-border px-4 py-3 text-sm leading-relaxed text-matte-muted">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* How it works */}
          <section id="process" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28">
            <SectionHeading title={t.process.title} />
            <ol className="relative grid gap-4 md:grid-cols-5">
              <span aria-hidden className="absolute inset-x-[10%] top-6 hidden h-px bg-gradient-to-r from-transparent via-matte-gold/40 to-transparent md:block" />
              {t.process.steps.map((s, i) => (
                <Reveal as="li" key={s.title} delay={i * 0.06} className="relative flex gap-4 md:flex-col md:items-center md:text-center">
                    <span className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-matte-gold/50 bg-matte-bg text-lg font-extrabold text-matte-gold">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="t-title font-bold text-matte-text">{s.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-matte-muted">{s.text}</p>
                    </div>
                </Reveal>
              ))}
            </ol>
            <Reveal className="mt-10">
              <p className="mx-auto max-w-3xl text-center text-sm leading-relaxed text-matte-muted">{t.process.note}</p>
            </Reveal>
          </section>

          {/* Free page review */}
          <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
            <Reveal>
              <div className="grid items-center gap-6 rounded-3xl border border-[#25D366]/25 bg-gradient-to-br from-[#25D366]/[0.08] via-matte-surface to-matte-surface p-6 sm:p-10 md:grid-cols-[1fr_auto]">
                <div>
                  <h2 className="t-heading text-2xl font-extrabold leading-snug text-matte-text sm:text-3xl">{t.review.title}</h2>
                  <p className="t-lead mt-3 max-w-2xl text-base leading-relaxed text-matte-secondary">{t.review.description}</p>
                  <p className="mt-4 max-w-2xl text-xs leading-relaxed text-matte-muted">{t.review.fine}</p>
                </div>
                <a href={reviewLink} target="_blank" rel="noopener noreferrer" className="t-button inline-flex items-center justify-center gap-2 rounded-full bg-[#0F7A40] px-6 py-4 text-base font-bold text-white transition hover:bg-[#0B6635]">
                  <WhatsAppIcon className="h-5 w-5" />
                  {t.review.cta}
                </a>
              </div>
            </Reveal>
          </section>

          {/* Final CTA */}
          <section className="relative overflow-hidden border-t border-matte-border py-20 sm:py-24">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_80%_at_50%_100%,rgba(201,169,110,0.16),transparent_70%)]" />
            <Reveal className="relative mx-auto max-w-2xl px-4 text-center">
              <h2 className="t-heading text-3xl font-extrabold leading-snug text-matte-text sm:text-4xl">{t.final.title}</h2>
              <p className="t-lead mt-3 text-base text-matte-secondary sm:text-lg">{t.final.text}</p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <a href={generalLink} target="_blank" rel="noopener noreferrer" className="t-button inline-flex items-center justify-center gap-2 rounded-full bg-[#0F7A40] px-7 py-4 text-base font-bold text-white transition hover:bg-[#0B6635]">
                  <WhatsAppIcon className="h-5 w-5" />
                  {t.final.cta}
                </a>
                <a href="#demo" className="btn-cyber-secondary inline-flex items-center justify-center px-7 py-4 text-base">
                  {t.final.demo}
                </a>
              </div>
            </Reveal>
          </section>
        </main>

        <footer className="border-t border-matte-border px-4 py-10 sm:px-6">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-matte-muted sm:flex-row">
            <p>
              © {new Date().getFullYear()} {t.footer.by}. {t.footer.rights}
            </p>
            <Link href="/" prefetch={false} className="text-matte-gold hover:text-matte-highlight">
              {t.footer.portfolio}
            </Link>
          </div>
        </footer>

        <WhatsAppButton message={WHATSAPP_MESSAGES.general} label={t.whatsappLabel} />
      </div>
    </>
  );
}
