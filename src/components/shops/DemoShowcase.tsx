"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SITE_DOMAIN, WHATSAPP_MESSAGES, whatsappLink } from "@/config/site";
import { WhatsAppIcon } from "@/components/ui/WhatsAppButton";
import { BrowserFrame, PhoneFrame } from "@/components/ui/DeviceFrames";
import type { ShopsContent } from "@/locales/shops";
import { ACCENTS, type AccentKey } from "./accents";
import { Arrow, Check, Reveal, SectionHeading } from "./parts";

/** A few gift-shop products, prepared on the server (see app/(business)/shops/page.tsx). */
export type DemoProductPreview = { id: string; name: string; price: string; image: string };

type Demo = ShopsContent["demos"]["items"][number];



function CardText({ demo, index, t, isRTL, children }: { demo: Demo; index: number; t: ShopsContent; isRTL: boolean; children?: ReactNode }) {
  const a = ACCENTS[demo.id as AccentKey];
  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-sm text-matte-gold" aria-hidden>
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className={`t-label rounded-full border px-3 py-1 text-xs font-bold ${a.pill}`}>{demo.category}</span>
        <span className="t-label rounded-full border border-matte-border px-2.5 py-1 text-[11px] text-matte-muted">{t.demos.concept}</span>
      </div>
      <h3 className="t-title-lg mt-4 text-2xl font-extrabold leading-snug text-matte-text sm:text-[1.75rem]">{demo.name}</h3>
      <p className="t-body mt-3 text-[15px] leading-relaxed text-matte-secondary sm:text-base">{demo.description}</p>
      <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {demo.features.map((f) => (
          <li key={f} className="flex items-start gap-2.5 text-sm text-matte-secondary">
            <Check className={`mt-0.5 h-4 w-4 shrink-0 ${a.text}`} />
            {f}
          </li>
        ))}
      </ul>
      {children}
      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Link href={demo.href} className={`t-button inline-flex items-center justify-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-bold transition ${a.button}`}>
          {demo.cta}
          <Arrow isRTL={isRTL} />
        </Link>
        <Link href={`${demo.href}/admin`} className={`t-button inline-flex items-center justify-center gap-1.5 px-2 py-2 text-sm font-bold underline-offset-4 hover:underline ${a.text}`}>
          {t.demos.adminCta}
        </Link>
      </div>
    </div>
  );
}

function CardShell({ demo, children }: { demo: Demo; children: ReactNode }) {
  const a = ACCENTS[demo.id as AccentKey];
  return (
    <Reveal as="article" className="relative overflow-hidden rounded-[2rem] border border-matte-border bg-matte-surface">
      <div aria-hidden className={`pointer-events-none absolute inset-0 ${a.glow}`} />
      <div aria-hidden className={`absolute inset-x-10 top-0 h-px bg-gradient-to-r ${a.rule}`} />
      <div className="relative" data-demo={demo.id}>
        {children}
      </div>
    </Reveal>
  );
}

/* ---------- 1. Online store: browser + phone, a strip of real catalog items ---------- */

function StoreCard({ demo, t, isRTL, products }: { demo: Demo; t: ShopsContent; isRTL: boolean; products: DemoProductPreview[] }) {
  return (
    <CardShell demo={demo}>
      <div className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        <CardText demo={demo} index={0} t={t} isRTL={isRTL}>
          <div className="mt-7">
            <p className="t-label mb-3 text-xs font-bold text-matte-muted">{demo.signatureTitle}</p>
            <ul className="grid grid-cols-4 gap-2">
              {products.map((p) => (
                <li key={p.id}>
                  <Link href={`${demo.href}/products/${p.id}`} className="group block overflow-hidden rounded-xl border border-matte-border bg-[#FBF6EF]">
                    <span className="relative block aspect-square">
                      <Image src={p.image} alt={p.name} fill sizes="(min-width: 1024px) 110px, 22vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                    </span>
                    <span className="block truncate px-1.5 py-1 text-center text-[11px] font-bold text-[#7A2E3A]" dir="rtl">
                      {p.price}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </CardText>
        <div className="relative order-first mx-auto w-full max-w-xl pb-8 lg:order-none lg:max-w-none">
          <BrowserFrame src="/images/shops/demo-listing-desktop.webp" alt={demo.desktopAlt ?? ""} url={`${SITE_DOMAIN}${demo.href}/products`} sizes="(min-width: 1024px) 560px, 90vw" />
          <div className="absolute -bottom-2 end-[-0.25rem] w-[28%] min-w-[6.5rem] max-w-[9.5rem] sm:end-[-1rem]">
            <PhoneFrame src="/images/shops/demo-product-mobile.webp" alt={demo.mobileAlt ?? ""} sizes="152px" />
          </div>
        </div>
      </div>
    </CardShell>
  );
}

/* ---------- 2. Booking: stacked booking + dashboard windows, the real booking steps ---------- */

function BookingCard({ demo, t, isRTL }: { demo: Demo; t: ShopsContent; isRTL: boolean }) {
  return (
    <CardShell demo={demo}>
      <div className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
        <div className="relative mx-auto w-full max-w-xl pb-14 pe-6 sm:pb-16 sm:pe-10 lg:max-w-none">
          <BrowserFrame src="/images/shops/showcase/lumina-admin.webp" alt={demo.adminAlt ?? ""} url={`${SITE_DOMAIN}${demo.href}/admin`} sizes="(min-width: 1024px) 480px, 80vw" className="w-[82%] opacity-90" />
          <div className="absolute bottom-0 end-0 w-[78%]">
            <BrowserFrame src="/images/shops/showcase/lumina-booking.webp" alt={demo.desktopAlt ?? ""} url={`${SITE_DOMAIN}${demo.href}/book`} sizes="(min-width: 1024px) 460px, 76vw" />
          </div>
        </div>
        <CardText demo={demo} index={1} t={t} isRTL={isRTL}>
          <div className="mt-7">
            <p className="t-label mb-3 text-xs font-bold text-matte-muted">{demo.signatureTitle}</p>
            <ol className="flex items-center gap-1.5">
              {(demo.steps ?? []).map((step, i, all) => (
                <li key={step} className="flex min-w-0 flex-1 items-center gap-1.5">
                  <span className="flex min-w-0 flex-1 flex-col items-center gap-1.5 rounded-xl border border-[#7FD3C3]/25 bg-[#0E5E6F]/15 px-1.5 py-2.5 text-center">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0E5E6F] text-[11px] font-bold text-white">{i + 1}</span>
                    <span className="truncate text-[11px] font-semibold text-[#A6E3D7] sm:text-xs">{step}</span>
                  </span>
                  {i < all.length - 1 && <Arrow isRTL={isRTL} className="h-3 w-3 shrink-0 text-[#7FD3C3]/60" />}
                </li>
              ))}
            </ol>
          </div>
        </CardText>
      </div>
    </CardShell>
  );
}

/* ---------- 3. Restaurant: two phones and a QR badge, the ways to order ---------- */

const QrMark = () => (
  <svg viewBox="0 0 29 29" className="h-full w-full" aria-hidden>
    <rect width="29" height="29" rx="3" fill="#F4EBDD" />
    <g fill="#22392C">
      <path d="M2 2h9v9H2zM18 2h9v9h-9zM2 18h9v9H2z" />
      <path d="M4 4h5v5H4zM20 4h5v5h-5zM4 20h5v5H4z" fill="#F4EBDD" />
      <path d="M5 5h3v3H5zM21 5h3v3h-3zM5 21h3v3H5z" />
      <path d="M13 2h2v2h-2zM13 6h3v2h-3zM16 9h2v3h-2zM13 12h2v2h-2zM2 13h3v2H2zM7 13h4v2H7zM18 13h2v2h-2zM22 13h5v2h-5zM13 16h4v2h-4zM20 17h3v2h-3zM25 18h2v4h-2zM13 20h2v3h-2zM17 21h4v2h-4zM18 25h2v2h-2zM22 24h2v3h-2zM14 25h2v2h-2z" />
    </g>
  </svg>
);

function RestaurantCard({ demo, t, isRTL }: { demo: Demo; t: ShopsContent; isRTL: boolean }) {
  const icons = [
    <path key="p" d="M4 10.5 5.5 5h13L20 10.5M4 10.5h16v9.5H4zM10 20v-5h4v5" />,
    <path key="d" d="M3.5 6.5h10v9h-10zM13.5 10h4l3 3v2.5h-7M7 19a1.8 1.8 0 1 0 0-.01M17 19a1.8 1.8 0 1 0 0-.01" />,
    <path key="q" d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2M14 18h2M18 18h2v2" />,
  ];
  return (
    <CardShell demo={demo}>
      <div className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1fr_1fr] lg:gap-12">
        <CardText demo={demo} index={2} t={t} isRTL={isRTL}>
          <div className="mt-7">
            <p className="t-label mb-3 text-xs font-bold text-matte-muted">{demo.signatureTitle}</p>
            <ul className="grid grid-cols-3 gap-2">
              {(demo.modes ?? []).map((m, i) => (
                <li key={m} className="flex flex-col items-center gap-2 rounded-xl border border-[#F0B84A]/25 bg-[#C4532F]/10 px-2 py-3 text-center">
                  <svg className="h-6 w-6 text-[#F0B84A]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    {icons[i]}
                  </svg>
                  <span className="text-[11px] font-semibold leading-snug text-[#F6CE7A] sm:text-xs">{m}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardText>
        <div className="relative order-first mx-auto flex w-full max-w-md items-end justify-center gap-4 pb-4 sm:gap-6 lg:order-none">
          <div className="w-[44%] max-w-[13rem]">
            <PhoneFrame src="/images/shops/showcase/sofra-menu-mobile.webp" alt={demo.menuAlt ?? ""} sizes="208px" />
          </div>
          <div className="relative mb-10 w-[44%] max-w-[13rem]">
            <PhoneFrame src="/images/shops/showcase/sofra-qr-mobile.webp" alt={demo.qrAlt ?? ""} sizes="208px" />
            <div className="absolute -top-6 start-[-1.5rem] w-16 rotate-[-8deg] rounded-xl bg-[#F4EBDD] p-1.5 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.8)] ring-2 ring-[#F0B84A] sm:w-20">
              <QrMark />
            </div>
          </div>
        </div>
      </div>
    </CardShell>
  );
}

export default function DemoShowcase({ t, isRTL, products }: { t: ShopsContent; isRTL: boolean; products: DemoProductPreview[] }) {
  const [store, booking, restaurant] = t.demos.items;
  return (
    <section id="demo" className="relative scroll-mt-16 py-20 sm:py-28">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[600px] bg-[radial-gradient(ellipse_55%_45%_at_50%_0%,rgba(201,169,110,0.10),transparent_70%)]" />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow={t.demos.eyebrow} title={t.demos.title} intro={t.demos.intro} center />
        <div className="space-y-6 sm:space-y-8">
          <StoreCard demo={store} t={t} isRTL={isRTL} products={products} />
          <BookingCard demo={booking} t={t} isRTL={isRTL} />
          <RestaurantCard demo={restaurant} t={t} isRTL={isRTL} />
        </div>
        <p className="mx-auto mt-8 max-w-3xl text-center text-xs leading-relaxed text-matte-muted sm:text-sm">{t.demos.disclaimer}</p>
      </div>
    </section>
  );
}

/** "Every business works its own way" — the conversion block after the demos. */
export function ConsultBand({ t, isRTL }: { t: ShopsContent; isRTL: boolean }) {
  return (
    <section id="consult" className="mx-auto max-w-6xl scroll-mt-16 px-4 pb-20 sm:px-6 sm:pb-28">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] border border-matte-gold/35 bg-gradient-to-br from-matte-gold/[0.13] via-matte-surface to-matte-bg p-6 sm:p-10 lg:p-12">
          <div aria-hidden className="pointer-events-none absolute -end-24 -top-24 h-72 w-72 rounded-full bg-matte-gold/10 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <p className="t-label text-sm font-semibold text-matte-gold">{t.consult.eyebrow}</p>
              <h2 className="t-heading mt-3 text-[1.9rem] font-extrabold leading-[1.3] text-matte-text sm:text-[2.5rem]">{t.consult.title}</h2>
              <p className="t-lead mt-4 text-base leading-relaxed text-matte-secondary sm:text-lg">{t.consult.text}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <a
                  href={whatsappLink(WHATSAPP_MESSAGES.demosConsult)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="t-button inline-flex items-center justify-center gap-2 rounded-full bg-[#0F7A40] px-7 py-4 text-base font-bold text-white transition hover:bg-[#0B6635]"
                  data-testid="consult-whatsapp"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  {t.consult.cta}
                </a>
                <a href="#packages" className="t-button inline-flex items-center justify-center gap-2 px-3 py-2 text-sm font-bold text-matte-gold underline-offset-4 hover:underline">
                  {t.consult.secondary}
                  <Arrow isRTL={isRTL} />
                </a>
              </div>
              <p className="mt-3 text-xs text-matte-muted">{t.consult.note}</p>
            </div>
            <ol className="grid gap-3">
              {t.consult.points.map((p, i) => (
                <li key={p.title} className="flex items-start gap-4 rounded-2xl border border-matte-border bg-matte-bg/60 p-4 sm:p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-matte-gold/50 font-mono text-sm text-matte-gold">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>
                    <span className="t-title block font-bold text-matte-text">{p.title}</span>
                    <span className="mt-1 block text-sm leading-relaxed text-matte-muted">{p.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
