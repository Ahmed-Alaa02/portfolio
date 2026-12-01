"use client";

import type { ReactNode } from "react";
import type { AppointmentStatus, Branch, Doctor } from "@/data/lumina";
import { statusLabel } from "@/data/lumina";
import { branchOpenOn, toMinutes } from "./schedule";
import { useLumina, useLuminaCopy } from "./LuminaContext";

/* Shared class names keep buttons and inputs consistent across pages. */
export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-lumina-coral px-6 py-3 text-[15px] font-semibold text-white shadow-[0_8px_20px_-10px_rgba(200,76,55,0.7)] transition hover:bg-lumina-coral-dark disabled:cursor-not-allowed disabled:opacity-50",
  teal: "inline-flex items-center justify-center gap-2 rounded-full bg-lumina-teal px-5 py-2.5 text-[15px] font-semibold text-white transition hover:bg-lumina-teal-dark disabled:cursor-not-allowed disabled:opacity-50",
  outline:
    "inline-flex items-center justify-center gap-2 rounded-full border border-lumina-teal/30 bg-white px-5 py-2.5 text-[15px] font-semibold text-lumina-teal transition hover:border-lumina-teal hover:bg-lumina-mint/40 disabled:cursor-not-allowed disabled:opacity-50",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-lumina-teal transition hover:bg-lumina-mint/60",
  danger:
    "inline-flex items-center justify-center gap-2 rounded-full border border-[#E7C2BA] bg-white px-5 py-2.5 text-[15px] font-semibold text-[#A3352A] transition hover:bg-[#FBEDEA]",
};

export const field =
  "w-full rounded-xl border border-lumina-line bg-white px-4 py-3 text-[15px] text-lumina-ink placeholder:text-lumina-muted/70 transition focus:border-lumina-teal focus:outline-none focus:ring-2 focus:ring-lumina-teal/20";

export const card = "rounded-2xl border border-lumina-line bg-white";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

export function SectionHeading({
  title,
  lead,
  action,
  as: Tag = "h2",
}: {
  title: string;
  lead?: string;
  action?: ReactNode;
  as?: "h1" | "h2";
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <Tag
          className={
            Tag === "h1"
              ? "text-[1.85rem] font-bold leading-tight text-lumina-ink sm:text-[2.4rem]"
              : "text-[1.6rem] font-bold leading-tight text-lumina-ink sm:text-[2rem]"
          }
        >
          {title}
        </Tag>
        {lead && <p className="mt-3 text-[15px] leading-relaxed text-lumina-muted sm:text-base">{lead}</p>}
      </div>
      {action}
    </div>
  );
}

/** Two initials, used instead of photos for the fictional doctors. */
export function Monogram({ doctor, size = "md" }: { doctor: Pick<Doctor, "name" | "tint">; size?: "sm" | "md" | "lg" }) {
  const { lang } = useLuminaCopy();
  const words = doctor.name[lang].replace(/^(د\.|Dr\.)\s*/, "").split(/\s+/).filter(Boolean);
  const initials = words.slice(0, 2).map((w) => w[0]).join(lang === "ar" ? " " : "");
  const sizes = { sm: "h-9 w-9 text-[13px]", md: "h-14 w-14 text-lg", lg: "h-20 w-20 text-2xl" };
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${sizes[size]}`}
      style={{ background: `linear-gradient(140deg, ${doctor.tint}, ${doctor.tint}cc)` }}
    >
      {initials}
    </span>
  );
}

export const statusTone: Record<AppointmentStatus, string> = {
  confirmed: "bg-[#E3F0FA] text-[#1F5582] border-[#BCD8EE]",
  arrived: "bg-[#FFF2D9] text-[#8A5A0F] border-[#F1D9A6]",
  completed: "bg-[#DFF1E7] text-[#22663F] border-[#B6DEC6]",
  "no-show": "bg-[#F1ECF7] text-[#5E3F8C] border-[#D9CCEA]",
  cancelled: "bg-[#F6E5E2] text-[#9B2F24] border-[#EBC6BF]",
};

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const { pick } = useLuminaCopy();
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusTone[status]}`}>
      {pick(statusLabel[status])}
    </span>
  );
}

/** "Open now" / "Closed now" for a branch, after hydration only. */
export function OpenNowBadge({ branch }: { branch: Branch }) {
  const { ready, today, now } = useLumina();
  const { t } = useLuminaCopy();
  if (!ready) return <span className="inline-block h-6 w-24 animate-pulse rounded-full bg-lumina-line/60" />;
  const open = branchOpenOn(branch, today) && now >= toMinutes(branch.open) && now < toMinutes(branch.close);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        open ? "bg-[#DFF1E7] text-[#22663F]" : "bg-[#F1EFEA] text-[#5D5A52]"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${open ? "bg-[#2F9A5C]" : "bg-[#9A968C]"}`} />
      {open ? t.common.openNow : t.common.closedNow}
    </span>
  );
}

export function Chip({ children, tone = "mint" }: { children: ReactNode; tone?: "mint" | "line" }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
        tone === "mint" ? "bg-lumina-mint text-lumina-teal-dark" : "border border-lumina-line bg-white text-lumina-muted"
      }`}
    >
      {children}
    </span>
  );
}

/** Short weekday list, e.g. "السبت، الأحد، التلات". */
export function useDayNames() {
  const { t, lang } = useLuminaCopy();
  // Saturday-first order, as Egyptian clinics list their week.
  const order = [6, 0, 1, 2, 3, 4, 5];
  return (days: number[]) =>
    order
      .filter((d) => days.includes(d))
      .map((d) => t.contact.week[d])
      .join(lang === "ar" ? "، " : ", ");
}
