"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LUMINA_BRAND, branches, faqs } from "@/data/lumina";
import { formatDate, formatTime } from "@/lib/format";
import { BranchCard, DoctorCard, MoreLink, ServiceCard, useNextSlot } from "./Cards";
import { useLumina, useLuminaCopy } from "./LuminaContext";
import { ArrowIcon, CalendarIcon, CheckIcon, ChevronDownIcon, ClockIcon, InfoIcon, PinIcon } from "./icons";
import { addDays } from "./schedule";
import { Container, SectionHeading, btn, card, field } from "./ui";

const base = LUMINA_BRAND.basePath;

/** "النهارده" / "بكرة" / "الخميس 3 ديسمبر". */
export function useRelativeDay() {
  const { today } = useLumina();
  const { t, lang } = useLuminaCopy();
  return (date: string) => {
    if (date === today) return t.home.today;
    if (date === addDays(today, 1)) return t.home.tomorrow;
    return formatDate(date, lang, { weekday: "long", day: "numeric", month: "long" });
  };
}

function NextSlotCard() {
  const { t, pick, lang } = useLuminaCopy();
  const { ready } = useLumina();
  const next = useNextSlot("checkup");
  const relDay = useRelativeDay();
  return (
    <div className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 p-4 shadow-[0_20px_40px_-20px_rgba(16,50,58,0.45)] backdrop-blur sm:inset-x-auto sm:bottom-6 sm:end-6 sm:w-80">
      <p className="flex items-start justify-between gap-2 text-xs font-semibold text-lumina-teal">
        {t.home.nextSlot}
        <span className="shrink-0 rounded bg-[#F2C46D] px-1.5 py-px text-[10px] font-bold text-[#14232A]">{t.demo.simulated}</span>
      </p>
      {!ready ? (
        <div className="mt-2 h-10 animate-pulse rounded-lg bg-lumina-line/60" />
      ) : next ? (
        <Link
          href={`${base}/book?service=checkup&branch=${next.branch.id}&date=${next.date}&time=${next.time}`}
          className="mt-2 flex items-center justify-between gap-3 rounded-xl hover:opacity-80"
        >
          <span>
            <span className="block text-base font-semibold text-lumina-ink">
              {relDay(next.date)} · <span>{formatTime(next.time, lang)}</span>
            </span>
            <span className="text-xs text-lumina-muted">{pick(next.branch.name)}</span>
          </span>
          <ArrowIcon className="h-5 w-5 shrink-0 text-lumina-coral" />
        </Link>
      ) : (
        <p className="mt-2 text-sm text-lumina-muted">{t.home.nextSlotNone}</p>
      )}
      <p className="mt-2 flex items-center gap-1 border-t border-lumina-line pt-2 text-[11px] text-lumina-muted">
        <InfoIcon className="h-3.5 w-3.5 shrink-0" />
        {t.home.nextSlotNote}
      </p>
    </div>
  );
}

function QuickBooking() {
  const { t, pick } = useLuminaCopy();
  const { services } = useLumina();
  const router = useRouter();
  const active = services.filter((s) => s.active);
  const [service, setService] = useState(active[0]?.id ?? "");
  const [branch, setBranch] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        if (service) params.set("service", service);
        if (branch) params.set("branch", branch);
        router.push(`${base}/book?${params}`);
      }}
      className={`${card} grid gap-3 p-4 shadow-[0_24px_50px_-30px_rgba(16,50,58,0.35)] sm:grid-cols-[1fr_1fr_auto] sm:items-end sm:p-5`}
      aria-label={t.home.quickTitle}
    >
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-lumina-ink">{t.home.quickService}</span>
        <span className="relative block">
          <select value={service} onChange={(e) => setService(e.target.value)} className={`${field} appearance-none pe-10`}>
            {active.map((s) => (
              <option key={s.id} value={s.id}>
                {pick(s.name)}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-lumina-muted" />
        </span>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-lumina-ink">{t.home.quickBranch}</span>
        <span className="relative block">
          <select value={branch} onChange={(e) => setBranch(e.target.value)} className={`${field} appearance-none pe-10`}>
            <option value="">{t.common.allBranches}</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {pick(b.name)}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="pointer-events-none absolute end-3 top-1/2 h-4 w-4 -translate-y-1/2 text-lumina-muted" />
        </span>
      </label>
      <button type="submit" className={`${btn.teal} !py-3`}>
        <CalendarIcon className="h-4 w-4" />
        {t.home.quickCta}
      </button>
    </form>
  );
}

export default function Home() {
  const { t, pick } = useLuminaCopy();
  const { services, doctors } = useLumina();
  const activeServices = services.filter((s) => s.active);
  const activeDoctors = doctors.filter((d) => d.active);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-white to-lumina-bg">
        <Container className="grid items-center gap-10 pb-10 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-12 lg:pb-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-lumina-mint px-3 py-1.5 text-[13px] font-medium text-lumina-teal-dark">
              <PinIcon className="h-4 w-4" />
              {t.home.eyebrow}
            </p>
            <h1 className="mt-5 text-balance text-[2.1rem] font-bold leading-[1.25] text-lumina-ink sm:text-[2.75rem] lg:text-[3.1rem]">
              {t.home.title}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-lumina-muted sm:text-lg">{t.home.lead}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={`${base}/book`} className={btn.primary}>
                <CalendarIcon className="h-4 w-4" />
                {t.common.bookNow}
              </Link>
              <Link href={`${base}/services`} className={btn.outline}>
                {t.home.browse}
              </Link>
            </div>
            <ul className="mt-8 flex flex-col gap-2.5 text-sm text-lumina-ink sm:flex-row sm:flex-wrap sm:gap-x-6">
              {t.home.facts.map((fact) => (
                <li key={fact} className="flex items-center gap-2">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-lumina-teal text-white">
                    <CheckIcon className="h-3 w-3" />
                  </span>
                  {fact}
                </li>
              ))}
            </ul>
          </div>
          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[28px] bg-lumina-mint sm:aspect-[5/4] lg:aspect-[4/4.2]">
              <Image
                src="/images/lumina/hero.webp"
                alt={t.home.heroAlt}
                fill
                priority
                sizes="(min-width: 1024px) 540px, 100vw"
                className="object-cover"
              />
            </div>
            <NextSlotCard />
          </div>
        </Container>
        <Container className="pb-14">
          <QuickBooking />
        </Container>
      </section>

      {/* Services */}
      <section className="py-14 sm:py-20">
        <Container>
          <SectionHeading
            title={t.home.servicesTitle}
            lead={t.home.servicesLead}
            action={<MoreLink href={`${base}/services`}>{t.home.allServices}</MoreLink>}
          />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {activeServices.map((s) => (
              <ServiceCard key={s.id} service={s} />
            ))}
          </div>
          <p className="mt-5 text-xs text-lumina-muted">{t.common.priceNote}</p>
        </Container>
      </section>

      {/* How booking works */}
      <section className="bg-white py-14 sm:py-20">
        <Container className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[28px]">
            <Image
              src="/images/lumina/waiting-room.webp"
              alt=""
              fill
              sizes="(min-width: 1024px) 480px, 100vw"
              className="object-cover"
            />
          </div>
          <div>
            <SectionHeading title={t.home.stepsTitle} />
            <ol className="space-y-4">
              {t.home.steps.map((step, i) => (
                <li key={step.title} className="flex gap-4 rounded-2xl border border-lumina-line bg-lumina-bg/60 p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lumina-teal text-base font-bold text-white">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-lumina-ink">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-lumina-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* Doctors */}
      <section className="py-14 sm:py-20">
        <Container>
          <SectionHeading
            title={t.home.doctorsTitle}
            lead={t.home.doctorsLead}
            action={<MoreLink href={`${base}/doctors`}>{t.home.allDoctors}</MoreLink>}
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeDoctors.slice(0, 3).map((d) => (
              <DoctorCard key={d.id} doctor={d} compact />
            ))}
          </div>
        </Container>
      </section>

      {/* Branches */}
      <section className="bg-white py-14 sm:py-20">
        <Container>
          <SectionHeading title={t.home.branchesTitle} action={<MoreLink href={`${base}/contact`}>{t.nav.contact}</MoreLink>} />
          <div className="grid gap-5 md:grid-cols-2">
            {branches.map((b) => (
              <BranchCard key={b.id} branch={b} />
            ))}
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section className="py-14 sm:py-20">
        <Container className="max-w-3xl">
          <SectionHeading title={t.home.faqTitle} />
          <div className="space-y-3">
            {faqs.map((f) => (
              <details key={f.q.en} className={`${card} group px-5 py-4 [&_summary::-webkit-details-marker]:hidden`}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-lumina-ink">
                  {pick(f.q)}
                  <ChevronDownIcon className="h-5 w-5 shrink-0 text-lumina-teal transition group-open:rotate-180" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-lumina-muted">{pick(f.a)}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="pb-16">
        <Container>
          <div className="relative overflow-hidden rounded-[28px] bg-lumina-teal px-6 py-10 text-white sm:px-10 sm:py-12">
            <div aria-hidden="true" className="absolute -end-16 -top-16 h-56 w-56 rounded-full bg-white/10" />
            <div aria-hidden="true" className="absolute -bottom-20 end-24 h-40 w-40 rounded-full bg-white/5" />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold sm:text-3xl">{t.home.ctaTitle}</h2>
                <p className="mt-2 flex items-center gap-2 text-white/80">
                  <ClockIcon className="h-4 w-4" />
                  {t.home.ctaBody}
                </p>
              </div>
              <Link href={`${base}/book`} className={`${btn.primary} shrink-0`}>
                <CalendarIcon className="h-4 w-4" />
                {t.common.bookNow}
              </Link>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
