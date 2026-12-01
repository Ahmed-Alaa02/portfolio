"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { LUMINA_BRAND, branches, specialties, type Branch, type Doctor, type Service } from "@/data/lumina";
import { formatDuration, formatEGP, formatTime } from "@/lib/format";
import { useLumina, useLuminaCopy } from "./LuminaContext";
import { ArrowIcon, ClockIcon, PinIcon, ServiceGlyph } from "./icons";
import { bookingDays, slotsFor } from "./schedule";
import { Chip, Monogram, OpenNowBadge, btn, card, useDayNames } from "./ui";

const base = LUMINA_BRAND.basePath;

export function ServiceCard({ service }: { service: Service }) {
  const { t, pick, lang } = useLuminaCopy();
  return (
    <article className={`${card} group relative flex flex-col p-4 transition sm:p-5 hover:-translate-y-0.5 hover:border-lumina-teal/40 hover:shadow-[0_18px_40px_-24px_rgba(16,50,58,0.35)]`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lumina-mint text-lumina-teal sm:h-12 sm:w-12 sm:rounded-2xl">
        <ServiceGlyph icon={service.icon} className="h-6 w-6" />
      </span>
      <h3 className="mt-3 text-[15px] font-semibold leading-snug text-lumina-ink sm:mt-4 sm:text-[17px]">
        <Link href={`${base}/services/${service.id}`} className="after:absolute after:inset-0 after:rounded-2xl">
          {pick(service.name)}
        </Link>
      </h3>
      <p className="mt-2 hidden flex-1 text-sm leading-relaxed text-lumina-muted sm:block">{pick(service.summary)}</p>
      <span className="flex-1 sm:hidden" />
      <div className="mt-4 flex flex-wrap items-end justify-between gap-x-3 gap-y-1 border-t border-lumina-line pt-3 sm:mt-5 sm:pt-4">
        <div>
          <span className="block text-xs text-lumina-muted">{t.common.from}</span>
          <span className="text-base font-semibold text-lumina-ink">{formatEGP(service.priceFrom, lang)}</span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs text-lumina-muted">
          <ClockIcon className="h-4 w-4" />
          {formatDuration(service.duration, lang)}
        </span>
      </div>
    </article>
  );
}

export function DoctorCard({ doctor, compact = false }: { doctor: Doctor; compact?: boolean }) {
  const { t, pick, lang } = useLuminaCopy();
  const dayNames = useDayNames();
  const branch = branches.find((b) => b.id === doctor.branch);
  return (
    <article className={`${card} flex flex-col p-5`}>
      <div className="flex items-start gap-4">
        <Monogram doctor={doctor} />
        <div className="min-w-0">
          <h3 className="text-[17px] font-semibold text-lumina-ink">{pick(doctor.name)}</h3>
          <p className="mt-0.5 text-sm text-lumina-teal">{pick(doctor.title)}</p>
          {branch && (
            <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-lumina-muted">
              <PinIcon className="h-3.5 w-3.5" />
              {pick(branch.name)}
            </p>
          )}
        </div>
      </div>
      {!compact && <p className="mt-4 text-sm leading-relaxed text-lumina-muted">{pick(doctor.bio)}</p>}
      <div className="mt-4 flex flex-wrap gap-1.5">
        {doctor.specialties.map((id) => {
          const s = specialties.find((x) => x.id === id);
          return s ? <Chip key={id}>{pick(s.name)}</Chip> : null;
        })}
      </div>
      <dl className="mt-4 space-y-1.5 border-t border-lumina-line pt-4 text-sm">
        <div className="flex gap-2">
          <dt className="shrink-0 text-lumina-muted">{t.common.workingDays}:</dt>
          <dd className="text-lumina-ink">{dayNames(doctor.days)}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="shrink-0 text-lumina-muted">{t.common.hours}:</dt>
          <dd className="text-lumina-ink">
            {formatTime(doctor.start, lang)} – {formatTime(doctor.end, lang)}
          </dd>
        </div>
      </dl>
      {!compact && (
        <div className="mt-5">
          {doctor.active ? (
            <Link href={`${base}/book?doctor=${doctor.id}`} className={`${btn.outline} w-full`}>
              {t.doctors.bookWith(pick(doctor.name))}
            </Link>
          ) : (
            <p className="rounded-full bg-lumina-bg py-2.5 text-center text-sm text-lumina-muted">{t.doctors.inactive}</p>
          )}
        </div>
      )}
    </article>
  );
}

export function BranchCard({ branch }: { branch: Branch }) {
  const { t, pick, lang } = useLuminaCopy();
  return (
    <article className={`${card} overflow-hidden`}>
      <div className="relative aspect-[16/9]">
        <Image
          src={branch.image}
          alt={pick(branch.name)}
          fill
          sizes="(min-width: 1024px) 560px, 100vw"
          className="object-cover"
        />
      </div>
      <div className="p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-lumina-ink">{pick(branch.name)}</h3>
          <OpenNowBadge branch={branch} />
        </div>
        <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-lumina-muted">
          <PinIcon className="h-4 w-4" />
          {pick(branch.area)}
        </p>
        <p className="mt-1 text-sm text-lumina-muted">
          {t.common.satToThu}:{" "}
          <span className="text-lumina-ink">
            {formatTime(branch.open, lang)} – {formatTime(branch.close, lang)}
          </span>{" "}
          · {t.common.closedFriday}
        </p>
      </div>
    </article>
  );
}

/** The earliest free time for a service across branches (after hydration). */
export function useNextSlot(serviceId: string) {
  const { ready, today, now, services, doctors, appointments } = useLumina();
  return useMemo(() => {
    const service = services.find((s) => s.id === serviceId);
    if (!ready || !service) return null;
    for (const date of bookingDays(today)) {
      let best: { date: string; time: string; branch: Branch } | null = null;
      for (const branch of branches) {
        const slot = slotsFor({ service, branch, doctorId: "any", date, doctors, appointments, today, now }).find(
          (s) => s.state === "free",
        );
        if (slot && (!best || slot.time < best.time)) best = { date, time: slot.time, branch };
      }
      if (best) return best;
    }
    return null;
  }, [ready, today, now, services, doctors, appointments, serviceId]);
}

export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="inline-flex shrink-0 items-center gap-1.5 text-[15px] font-semibold text-lumina-teal hover:text-lumina-teal-dark">
      {children}
      <ArrowIcon className="h-4 w-4" />
    </Link>
  );
}
