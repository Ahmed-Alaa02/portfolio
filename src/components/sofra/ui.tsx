"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { tagLabel, type Branch, type Dish, type Tag } from "@/data/sofra";
import { formatDate, formatEGP, formatTime } from "@/lib/format";
import { addDays, branchStatus } from "./logic";
import { useSofra, useSofraCopy } from "./SofraContext";
import { MinusIcon, PlusIcon, TagIcon } from "./icons";

/* Shared class names. */
export const btn = {
  primary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-sofra-terracotta px-6 py-3 text-[15px] font-bold text-white transition hover:bg-sofra-terracotta-dark disabled:cursor-not-allowed disabled:opacity-50",
  olive:
    "inline-flex items-center justify-center gap-2 rounded-full bg-sofra-olive px-6 py-3 text-[15px] font-bold text-sofra-cream transition hover:bg-sofra-olive-2 disabled:cursor-not-allowed disabled:opacity-50",
  outline:
    "inline-flex items-center justify-center gap-2 rounded-full border-2 border-sofra-olive px-5 py-2.5 text-[15px] font-bold text-sofra-olive transition hover:bg-sofra-olive hover:text-sofra-cream disabled:cursor-not-allowed disabled:opacity-50",
  ghost:
    "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-bold text-sofra-olive transition hover:bg-sofra-sand/70",
};

export const field =
  "w-full rounded-lg border border-sofra-line bg-sofra-paper px-4 py-3 text-[15px] text-sofra-ink placeholder:text-sofra-muted/70 focus:border-sofra-olive focus:outline-none focus:ring-2 focus:ring-sofra-olive/15";

export const panel = "rounded-2xl border border-sofra-line bg-sofra-paper";

export function Wrap({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

/** Eight-point star lattice, the heritage motif used across the demo. */
export function StarPattern({ className = "", color = "#22392C", opacity = 0.08 }: { className?: string; color?: string; opacity?: number }) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><g fill='none' stroke='${color}' stroke-opacity='${opacity}' stroke-width='1.2'><path d='M28 8l6 14 14 6-14 6-6 14-6-14-14-6 14-6z'/><path d='M14 14h28v28H14z' transform='rotate(45 28 28)'/><path d='M0 0l8 8M56 0l-8 8M0 56l8-8M56 56l-8-8'/></g></svg>`;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{ backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`, backgroundSize: "56px 56px" }}
    />
  );
}

/** Small section label with a saffron rule. */
export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p className={`flex items-center gap-3 text-[13px] font-bold ${light ? "text-sofra-saffron" : "text-sofra-terracotta"}`}>
      <span className="h-px w-8 bg-current" aria-hidden="true" />
      {children}
    </p>
  );
}

export function Price({ amount, className = "" }: { amount: number; className?: string }) {
  const { lang } = useSofraCopy();
  return <span className={`whitespace-nowrap tabular-nums ${className}`}>{formatEGP(amount, lang)}</span>;
}

const ART_COLORS = ["#22392C", "#C4532F", "#8A5A1E", "#2E4A3A", "#A6421F", "#5C4A2E"];

/** Photo of a dish, or a designed tile when there is no photo. */
export function DishImage({ dish, sizes, className = "", priority = false }: { dish: Dish; sizes: string; className?: string; priority?: boolean }) {
  const { pick, t } = useSofraCopy();
  if (dish.image) {
    return (
      <div className={`relative overflow-hidden bg-sofra-sand ${className}`}>
        <Image src={dish.image} alt={pick(dish.name)} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }
  const color = ART_COLORS[[...dish.id].reduce((n, c) => n + c.charCodeAt(0), 0) % ART_COLORS.length];
  return (
    <div
      role="img"
      aria-label={`${pick(dish.name)} — ${t.menu.noPhoto}`}
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ background: color }}
    >
      <StarPattern color="#F4EBDD" opacity={0.18} />
      <span className="sofra-brand relative px-2 text-center text-[1.35em] leading-snug text-sofra-cream" aria-hidden="true">
        {dish.name.ar}
      </span>
    </div>
  );
}

export function TagChip({ tag, compact = false }: { tag: Tag; compact?: boolean }) {
  const { pick } = useSofraCopy();
  const tone =
    tag === "spicy"
      ? "bg-[#F6DDD3] text-sofra-terracotta-dark"
      : tag === "vegan" || tag === "vegetarian"
        ? "bg-sofra-olive-soft text-sofra-olive"
        : tag === "bestseller" || tag === "new"
          ? "bg-sofra-saffron-soft text-[#6B4A0E]"
          : "bg-sofra-sand text-sofra-muted";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold ${tone}`} title={pick(tagLabel[tag])}>
      <TagIcon tag={tag} className="h-3.5 w-3.5" />
      {compact ? <span className="sr-only">{pick(tagLabel[tag])}</span> : pick(tagLabel[tag])}
    </span>
  );
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 20,
  label,
  size = "md",
}: {
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  label: string;
  size?: "sm" | "md";
}) {
  const { t } = useSofraCopy();
  const b = size === "sm" ? "h-8 w-8" : "h-10 w-10";
  return (
    <div className="inline-flex items-center rounded-full border border-sofra-line bg-sofra-paper" role="group" aria-label={label}>
      <button type="button" className={`${b} flex items-center justify-center rounded-full text-sofra-olive hover:bg-sofra-sand disabled:opacity-40`} onClick={() => onChange(value - 1)} disabled={value <= min} aria-label={t.common.decrease}>
        <MinusIcon className="h-4 w-4" />
      </button>
      <output className="min-w-[2ch] text-center text-[15px] font-bold tabular-nums" aria-live="polite">
        {value}
      </output>
      <button type="button" className={`${b} flex items-center justify-center rounded-full text-sofra-olive hover:bg-sofra-sand disabled:opacity-40`} onClick={() => onChange(value + 1)} disabled={value >= max} aria-label={t.common.increase}>
        <PlusIcon className="h-4 w-4" />
      </button>
    </div>
  );
}

/** "Open · closes 12:00 am" / "Closed · opens tomorrow 1:00 pm", after hydration. */
export function OpenStatus({ branch, tone = "light", className = "" }: { branch: Branch; tone?: "light" | "dark"; className?: string }) {
  const { ready, now, today } = useSofra();
  const { t, lang } = useSofraCopy();
  if (!ready) return <span className={`inline-block h-6 w-32 animate-pulse rounded-full ${tone === "dark" ? "bg-white/15" : "bg-sofra-sand"} ${className}`} />;
  const s = branchStatus(branch, now);
  let detail = "";
  if (s.open) detail = t.common.closesAt(formatTime(s.closesAt, lang));
  else if (s.opensOn === today) detail = t.common.opensAt(formatTime(s.opensAt, lang));
  else if (s.opensOn) {
    const day = s.opensOn === addDays(today, 1) ? t.common.tomorrow : formatDate(s.opensOn, lang, { weekday: "long" });
    detail = t.common.opensOn(day, formatTime(s.opensAt, lang));
  }
  const dot = s.open ? "bg-[#4E9A5B]" : "bg-sofra-terracotta";
  return (
    <span
      data-open={s.open ? "true" : "false"}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
        tone === "dark" ? "bg-black/25 text-sofra-cream" : "bg-sofra-sand text-sofra-ink"
      } ${className}`}
    >
      <span className={`h-2 w-2 rounded-full ${dot}`} aria-hidden="true" />
      {s.open ? t.common.openNow : t.common.closedNow}
      {detail && <span className="font-normal opacity-80">· {detail}</span>}
    </span>
  );
}

/** Image framed as an arch, the heritage window shape. */
export function ArchImage({ src, alt, sizes, className = "", priority = false }: { src: string; alt: string; sizes: string; className?: string; priority?: boolean }) {
  return (
    <div className={`relative overflow-hidden rounded-t-[999px] rounded-b-2xl bg-sofra-sand ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className="object-cover" />
    </div>
  );
}
