"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { LUMINA_BRAND, branches, specialties, type SpecialtyId } from "@/data/lumina";
import { formatDuration, formatEGP, formatTime } from "@/lib/format";
import { WHATSAPP_MESSAGES, whatsappLink } from "@/config/site";
import { WhatsAppIcon } from "@/components/ui/WhatsAppButton";
import { DoctorCard, ServiceCard } from "./Cards";
import { useLumina, useLuminaCopy } from "./LuminaContext";
import { CalendarIcon, CheckIcon, ClockIcon, InfoIcon, PhoneIcon, PinIcon, ServiceGlyph } from "./icons";
import { eligibleDoctors } from "./schedule";
import { Container, Monogram, OpenNowBadge, SectionHeading, btn, card } from "./ui";

const base = LUMINA_BRAND.basePath;

function FilterChips<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T | "all";
  onChange: (v: T | "all") => void;
  options: { id: T | "all"; label: string }[];
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="-mx-4 mb-8 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          onClick={() => onChange(o.id)}
          className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
            value === o.id
              ? "border-lumina-teal bg-lumina-teal text-white"
              : "border-lumina-line bg-white text-lumina-ink hover:border-lumina-teal/50"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------ services ------------------------------ */

export function ServicesList() {
  const { t, pick } = useLuminaCopy();
  const { services } = useLumina();
  const [filter, setFilter] = useState<SpecialtyId | "all">("all");
  const active = services.filter((s) => s.active);
  const used = specialties.filter((sp) => active.some((s) => s.specialty === sp.id));
  const shown = active.filter((s) => filter === "all" || s.specialty === filter);
  return (
    <Container className="py-12 sm:py-16">
      <SectionHeading as="h1" title={t.services.title} lead={t.services.lead} />
      <FilterChips
        label={t.common.allSpecialties}
        value={filter}
        onChange={setFilter}
        options={[{ id: "all", label: t.common.allSpecialties }, ...used.map((s) => ({ id: s.id, label: pick(s.name) }))]}
      />
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {shown.map((s) => (
          <ServiceCard key={s.id} service={s} />
        ))}
      </div>
      <p className="mt-6 text-xs text-lumina-muted">{t.common.priceNote}</p>
    </Container>
  );
}

export function ServiceDetails({ slug }: { slug: string }) {
  const { t, pick, lang } = useLuminaCopy();
  const { services, doctors } = useLumina();
  const service = services.find((s) => s.id === slug);
  if (!service) {
    return (
      <Container className="py-20 text-center">
        <p className="text-lumina-muted">{t.services.notFound}</p>
      </Container>
    );
  }
  const specialty = specialties.find((s) => s.id === service.specialty);
  const providers = branches.flatMap((b) => eligibleDoctors(service, b.id, doctors));
  const atBranches = branches.filter((b) => providers.some((d) => d.branch === b.id));
  const bookable = service.active && providers.length > 0;
  const others = services.filter((s) => s.active && s.id !== service.id).slice(0, 4);

  return (
    <>
      <Container className="py-10 sm:py-14">
        <nav aria-label="breadcrumb" className="mb-6 text-sm text-lumina-muted">
          <Link href={`${base}/services`} className="hover:text-lumina-teal">
            {t.nav.services}
          </Link>
          <span className="mx-2">/</span>
          <span className="text-lumina-ink">{pick(service.name)}</span>
        </nav>
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            {specialty && (
              <p className="text-sm font-medium text-lumina-teal">{pick(specialty.name)}</p>
            )}
            <h1 className="mt-2 text-[2rem] font-bold leading-tight text-lumina-ink sm:text-[2.5rem]">{pick(service.name)}</h1>
            <p className="mt-4 text-base leading-relaxed text-lumina-muted sm:text-lg">{pick(service.description)}</p>
            <h2 className="mt-8 text-lg font-semibold text-lumina-ink">{t.services.includes}</h2>
            <ul className="mt-3 space-y-2.5">
              {service.includes[lang].map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-[15px] text-lumina-ink">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lumina-mint text-lumina-teal">
                    <CheckIcon className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            {providers.length > 0 && (
              <>
                <h2 className="mt-10 text-lg font-semibold text-lumina-ink">{t.services.doctorsFor}</h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {providers.map((d) => (
                    <li key={d.id} className={`${card} flex items-center gap-3 p-3`}>
                      <Monogram doctor={d} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-lumina-ink">{pick(d.name)}</p>
                        <p className="truncate text-xs text-lumina-muted">{pick(branches.find((b) => b.id === d.branch)!.name)}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className={`${card} overflow-hidden`}>
              {service.image ? (
                <div className="relative aspect-[16/10]">
                  <Image src={service.image} alt="" fill sizes="(min-width: 1024px) 440px, 100vw" className="object-cover" />
                </div>
              ) : (
                <div className="flex aspect-[16/10] items-center justify-center bg-gradient-to-br from-lumina-mint to-white text-lumina-teal">
                  <ServiceGlyph icon={service.icon} className="h-20 w-20" />
                </div>
              )}
              <div className="space-y-4 p-5">
                <div className="flex items-end justify-between">
                  <div>
                    <span className="block text-xs text-lumina-muted">{t.common.from}</span>
                    <span className="text-2xl font-bold text-lumina-ink">{formatEGP(service.priceFrom, lang)}</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-lumina-bg px-3 py-1.5 text-sm text-lumina-ink">
                    <ClockIcon className="h-4 w-4 text-lumina-teal" />
                    {formatDuration(service.duration, lang)}
                  </span>
                </div>
                {atBranches.length > 0 && (
                  <p className="flex items-center gap-1.5 text-sm text-lumina-muted">
                    <PinIcon className="h-4 w-4" />
                    {t.services.availableAt}: {atBranches.map((b) => pick(b.name)).join(lang === "ar" ? "، " : ", ")}
                  </p>
                )}
                {bookable ? (
                  <Link href={`${base}/book?service=${service.id}`} className={`${btn.primary} w-full`}>
                    <CalendarIcon className="h-4 w-4" />
                    {t.common.bookThis}
                  </Link>
                ) : (
                  <p className="rounded-xl bg-[#FFF2D9] px-4 py-3 text-sm text-[#8A5A0F]">{t.services.unavailable}</p>
                )}
                <p className="text-xs leading-relaxed text-lumina-muted">{t.common.priceNote}</p>
              </div>
            </div>
          </aside>
        </div>
      </Container>
      {others.length > 0 && (
        <section className="bg-white py-14">
          <Container>
            <SectionHeading title={t.services.otherServices} />
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {others.map((s) => (
                <ServiceCard key={s.id} service={s} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}

/* ------------------------------ doctors ------------------------------ */

export function DoctorsList() {
  const { t, pick } = useLuminaCopy();
  const { doctors } = useLumina();
  const [branch, setBranch] = useState<"tagamoa" | "maadi" | "all">("all");
  const [specialty, setSpecialty] = useState<SpecialtyId | "all">("all");
  const shown = doctors.filter(
    (d) => (branch === "all" || d.branch === branch) && (specialty === "all" || d.specialties.includes(specialty)),
  );
  return (
    <Container className="py-12 sm:py-16">
      <SectionHeading as="h1" title={t.doctors.title} lead={t.doctors.lead} />
      <FilterChips
        label={t.common.allBranches}
        value={branch}
        onChange={setBranch}
        options={[{ id: "all", label: t.common.allBranches }, ...branches.map((b) => ({ id: b.id, label: pick(b.name) }))]}
      />
      <div className="-mt-5">
        <FilterChips
          label={t.common.allSpecialties}
          value={specialty}
          onChange={setSpecialty}
          options={[{ id: "all", label: t.common.allSpecialties }, ...specialties.map((s) => ({ id: s.id, label: pick(s.name) }))]}
        />
      </div>
      {shown.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((d) => (
            <DoctorCard key={d.id} doctor={d} />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-lumina-line py-12 text-center text-lumina-muted">{t.doctors.none}</p>
      )}
    </Container>
  );
}

/* ------------------------------ contact ------------------------------ */

/** A stylised, made-up street map (no third-party map embed). */
function IllustrativeMap({ label, variant }: { label: string; variant: number }) {
  const roads =
    variant === 0
      ? ["M-10 70 L420 40", "M60 -10 L120 260", "M-10 180 L420 200", "M260 -10 L300 260", "M150 120 L420 110"]
      : ["M-10 110 L420 90", "M90 -10 L60 260", "M-10 200 L420 230", "M300 -10 L250 260", "M120 30 L400 170"];
  return (
    <svg viewBox="0 0 400 250" role="img" aria-label={label} className="h-full w-full">
      <rect width="400" height="250" fill="#E8F1EE" />
      <path d={variant === 0 ? "M300 150 h90 v90 h-90Z" : "M20 20 h80 v60 h-80Z"} fill="#CFE7DC" />
      <path d={variant === 0 ? "M-10 230 C120 200 220 250 410 215 L410 260 L-10 260Z" : "M-10 20 C120 40 240 0 410 30 L410 -10 L-10 -10Z"} fill="#CBE3EE" />
      {roads.map((d, i) => (
        <g key={d}>
          <path d={d} stroke="#FFFFFF" strokeWidth={i < 2 ? 14 : 9} strokeLinecap="round" fill="none" />
          <path d={d} stroke="#DCE6E3" strokeWidth={1} fill="none" />
        </g>
      ))}
      <g transform="translate(200 118)">
        <circle r="26" fill="#0E5E6F" opacity=".14" />
        <path d="M0 -26c-9 0-16 7-16 16 0 12 16 26 16 26s16-14 16-26c0-9-7-16-16-16Z" fill="#C84C37" />
        <circle cy="-10" r="5.5" fill="#fff" />
      </g>
    </svg>
  );
}

export function Contact() {
  const { t, pick, lang } = useLuminaCopy();
  const order = [6, 0, 1, 2, 3, 4, 5];
  return (
    <Container className="py-12 sm:py-16">
      <SectionHeading as="h1" title={t.contact.title} lead={t.contact.lead} />
      <div className="grid gap-6 lg:grid-cols-2">
        {branches.map((b, i) => (
          <article key={b.id} className={`${card} overflow-hidden`}>
            <div className="relative aspect-[16/9] border-b border-lumina-line">
              <IllustrativeMap label={t.contact.mapLabel(pick(b.area))} variant={i} />
              <div className="absolute bottom-3 start-3 h-16 w-24 overflow-hidden rounded-xl border-2 border-white shadow-md">
                <Image src={b.image} alt="" fill sizes="96px" className="object-cover" />
              </div>
            </div>
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-semibold text-lumina-ink">{pick(b.name)}</h2>
                <OpenNowBadge branch={b} />
              </div>
              <p className="mt-2 flex items-center gap-1.5 text-[15px] text-lumina-muted">
                <PinIcon className="h-4 w-4" />
                {pick(b.area)}
              </p>
              <p className="mt-1 text-sm text-lumina-muted">{pick(b.notes)}</p>
              <table className="mt-5 w-full text-sm">
                <caption className="sr-only">{t.common.hours}</caption>
                <tbody>
                  {order.map((d) => {
                    const closed = b.closedDays.includes(d);
                    return (
                      <tr key={d} className="border-t border-lumina-line/70">
                        <th scope="row" className="py-2 text-start font-medium text-lumina-ink">
                          {t.contact.week[d]}
                        </th>
                        <td className={`py-2 text-end ${closed ? "text-lumina-coral" : "text-lumina-muted"}`}>
                          {closed ? (
                            t.common.closed
                          ) : (
                            <span>
                              {formatTime(b.open, lang)} – {formatTime(b.close, lang)}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={`${base}/book?branch=${b.id}`} className={btn.primary}>
                  <CalendarIcon className="h-4 w-4" />
                  {t.common.bookNow}
                </Link>
                <button type="button" disabled aria-describedby={`call-note-${b.id}`} className={btn.outline}>
                  <PhoneIcon className="h-4 w-4" />
                  {t.contact.callClinic}
                </button>
              </div>
              <p id={`call-note-${b.id}`} className="mt-2 flex items-start gap-1.5 text-xs text-lumina-muted">
                <InfoIcon className="mt-px h-3.5 w-3.5 shrink-0" />
                {t.contact.callDisabled}
              </p>
            </div>
          </article>
        ))}
      </div>
      <p className="mt-4 text-xs text-lumina-muted">{t.contact.mapNote}</p>

      <section className="mt-12 rounded-[28px] border border-[#2B271C] bg-[#0D0C0A] p-6 text-[#F4EFE6] sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <p className="text-xs font-semibold text-[#C9A96E]">{t.demo.badge}</p>
            <h2 className="mt-1 text-xl font-bold sm:text-2xl">{t.contact.devTitle}</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#D9D0BF]">{t.contact.devBody}</p>
          </div>
          <a
            href={whatsappLink(lang === "ar" ? WHATSAPP_MESSAGES.clinicDemo : WHATSAPP_MESSAGES.clinicDemoEn)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-[15px] font-semibold text-[#0D0C0A] transition hover:brightness-110"
          >
            <WhatsAppIcon className="h-5 w-5" />
            {t.contact.devCta}
          </a>
        </div>
      </section>
    </Container>
  );
}
