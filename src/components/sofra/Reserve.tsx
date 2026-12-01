"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { isEgyptianMobile, isPlausibleName } from "@/components/demo-kit/session";
import { formatDate, formatTime } from "@/lib/format";
import {
  MAX_GUESTS,
  SOFRA_BRAND,
  occasionLabel,
  reservationStatusLabel,
  seatingLabel,
  type Occasion,
  type Reservation,
  type Seating,
} from "@/data/sofra";
import { useSofra, useSofraCopy } from "./SofraContext";
import { ArrowIcon, CalendarIcon, CheckIcon, ClockIcon, InfoIcon, PinIcon, UsersIcon, WarnIcon } from "./icons";
import { reservationDays, reservationTimes, tablesLeft, toMinutes } from "./logic";
import { OpenStatus, Stepper, StarPattern, Wrap, btn, field, panel } from "./ui";

const base = SOFRA_BRAND.basePath;
const LEAD_MINUTES = 60;

function Confirmation({ reservation, onAnother }: { reservation: Reservation; onAnother: () => void }) {
  const { t, pick, lang } = useSofraCopy();
  const { getBranch, reservations, setReservationStatus, showToast } = useSofra();
  const current = reservations.find((r) => r.id === reservation.id) ?? reservation;
  const branch = getBranch(current.branchId);
  return (
    <div className="mx-auto max-w-xl" data-testid="reservation-confirmed">
      <div className="relative overflow-hidden rounded-[1.75rem] bg-sofra-terracotta px-6 py-9 text-center text-white">
        <StarPattern color="#FFFFFF" opacity={0.1} />
        <div className="relative">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-sofra-terracotta">
            <CheckIcon className="h-7 w-7" />
          </span>
          <h2 className="sofra-display mt-4 text-[2.1rem] leading-snug">{t.reserve.doneTitle}</h2>
          <p className="mt-2 text-sm text-white/90">{t.reserve.doneLead}</p>
          <p className="mt-5 text-xs text-white/75">{t.reserve.code}</p>
          <p className="text-3xl font-bold tracking-wider" dir="ltr" data-testid="reservation-code">
            {current.code}
          </p>
        </div>
      </div>
      <dl className={`${panel} mt-6 grid gap-4 p-5 text-sm sm:grid-cols-2`}>
        {[
          [PinIcon, t.reserve.branch, branch ? pick(branch.name) : ""],
          [CalendarIcon, t.reserve.date, formatDate(current.date, lang, { weekday: "long", day: "numeric", month: "long" })],
          [ClockIcon, t.reserve.time, formatTime(current.time, lang)],
          [UsersIcon, t.reserve.guests, t.reserve.summaryGuests(current.guests)],
        ].map(([Icon, label, value]) => {
          const I = Icon as typeof PinIcon;
          return (
            <div key={label as string} className="flex items-start gap-3">
              <I className="mt-0.5 h-5 w-5 text-sofra-terracotta" />
              <div>
                <dt className="text-xs text-sofra-muted">{label as string}</dt>
                <dd className="font-bold">{value as string}</dd>
              </div>
            </div>
          );
        })}
        <div className="sm:col-span-2 flex flex-wrap items-center gap-2 border-t border-sofra-line pt-3 text-xs text-sofra-muted">
          <span>{pick(seatingLabel[current.seating])}</span>
          {current.occasion !== "none" && <span>· {pick(occasionLabel[current.occasion])}</span>}
          <span className="ms-auto rounded-full bg-sofra-sand px-2.5 py-0.5 font-bold text-sofra-ink" data-testid="reservation-status">
            {pick(reservationStatusLabel[current.status])}
          </span>
        </div>
      </dl>
      <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-sofra-muted">
        <InfoIcon className="mt-px h-4 w-4 shrink-0" />
        {t.demo.sessionOnly}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={`${base}/admin?tab=reservations`} className={btn.olive}>
          {t.reserve.seeInAdmin}
          <ArrowIcon className="h-4 w-4" />
        </Link>
        {current.status === "confirmed" && (
          <button
            type="button"
            className={btn.ghost}
            onClick={() => {
              setReservationStatus(current.id, "cancelled");
              showToast(t.reserve.cancelled);
            }}
          >
            {t.reserve.cancel}
          </button>
        )}
        <button type="button" className={btn.ghost} onClick={onAnother}>
          {t.reserve.another}
        </button>
      </div>
    </div>
  );
}

function Form() {
  const { t, pick, lang } = useSofraCopy();
  const { branches, reservations, reserve, today, now } = useSofra();
  const params = useSearchParams();
  const [branchId, setBranchId] = useState(() => branches.find((b) => b.id === params.get("branch"))?.id ?? branches[0].id);
  const days = reservationDays(today);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const freeTimes = (bId: string, d: string) => {
    const b = branches.find((x) => x.id === bId)!;
    return reservationTimes(b, d).filter(
      (tm) => !(d === today && toMinutes(tm) < nowMin + LEAD_MINUTES) && tablesLeft(b, d, tm, reservations) > 0,
    );
  };
  // Start on the first day that still has a free table (late in the evening
  // that's tomorrow).
  const [date, setDate] = useState(() => days.find((d) => freeTimes(branchId, d).length) ?? today);
  const [guests, setGuests] = useState(2);
  const [time, setTime] = useState("");
  const [seating, setSeating] = useState<Seating>("any");
  const [occasion, setOccasion] = useState<Occasion>("none");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [ack, setAck] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<Reservation | null>(null);

  const branch = branches.find((b) => b.id === branchId)!;
  const slots = reservationTimes(branch, date).map((tm) => {
    const left = tablesLeft(branch, date, tm, reservations);
    const past = date === today && toMinutes(tm) < nowMin + LEAD_MINUTES;
    return { time: tm, left, past };
  });
  const shown = slots.filter((s) => !s.past);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!time) errs.time = t.reserve.errTime;
    if (!isPlausibleName(name)) errs.name = t.basket.errName;
    if (!isEgyptianMobile(phone)) errs.phone = t.basket.errPhone;
    if (!ack) errs.ack = t.basket.errAck;
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`rs-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    const r = reserve({ branchId, date, time, guests, seating, occasion });
    // The contact details were only needed to validate the form.
    setName("");
    setPhone("");
    setAck(false);
    setDone(r);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (done) {
    return (
      <Confirmation
        reservation={done}
        onAnother={() => {
          setDone(null);
          setTime("");
        }}
      />
    );
  }

  const err = (k: string) =>
    errors[k] ? (
      <span id={`err-${k}`} className="mt-1.5 block text-xs font-bold text-sofra-terracotta-dark">
        {errors[k]}
      </span>
    ) : null;

  return (
    <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-8">
        <fieldset>
          <legend className="mb-3 text-lg font-bold">{t.reserve.branch}</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            {branches.map((b) => (
              <label
                key={b.id}
                className={`flex cursor-pointer flex-col gap-2 rounded-xl border-2 p-3.5 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sofra-terracotta/40 ${
                  branchId === b.id ? "border-sofra-olive bg-sofra-olive-soft/60" : "border-sofra-line bg-sofra-paper hover:border-sofra-olive/40"
                }`}
              >
                <input
                  type="radio"
                  name="branch"
                  value={b.id}
                  checked={branchId === b.id}
                  onChange={() => {
                    setBranchId(b.id);
                    setTime("");
                  }}
                  className="sr-only"
                />
                <span className="font-bold">{pick(b.name)}</span>
                <OpenStatus branch={b} className="self-start" />
              </label>
            ))}
          </div>
        </fieldset>

        <div className="grid gap-6 sm:grid-cols-[1fr_auto]">
          <div className="min-w-0">
            <h2 id="rs-days" className="mb-3 text-lg font-bold">
              {t.reserve.date}
            </h2>
            <div role="radiogroup" aria-labelledby="rs-days" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              {days.map((d) => (
                <button
                  key={d}
                  type="button"
                  role="radio"
                  aria-checked={date === d}
                  data-date={d}
                  onClick={() => {
                    setDate(d);
                    setTime("");
                  }}
                  className={`flex w-16 shrink-0 flex-col items-center rounded-xl border-2 py-2 text-center transition ${
                    date === d ? "border-sofra-olive bg-sofra-olive text-sofra-cream" : "border-sofra-line bg-sofra-paper hover:border-sofra-olive/40"
                  }`}
                >
                  <span className="text-[11px]">{formatDate(d, lang, { weekday: "short" })}</span>
                  <span className="text-xl font-bold leading-tight">{formatDate(d, lang, { day: "numeric" })}</span>
                  <span className="text-[11px] opacity-75">{formatDate(d, lang, { month: "short" })}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <h2 className="mb-3 text-lg font-bold">{t.reserve.guests}</h2>
            <Stepper value={guests} onChange={setGuests} min={1} max={MAX_GUESTS} label={t.reserve.guests} />
            <p className="mt-2 max-w-[14rem] text-xs text-sofra-muted">{t.reserve.maxGuests}</p>
          </div>
        </div>

        <div>
          <h2 id="rs-times" className="mb-3 text-lg font-bold">
            {t.reserve.time}
          </h2>
          {shown.length === 0 ? (
            <p className="rounded-xl border border-dashed border-sofra-line px-4 py-6 text-center text-sm text-sofra-muted">{t.reserve.noTimes}</p>
          ) : (
            <div role="radiogroup" aria-labelledby="rs-times" id="rs-time" tabIndex={-1} className="grid grid-cols-3 gap-2 sm:grid-cols-5">
              {shown.map((s) => {
                const full = s.left <= 0;
                return (
                  <button
                    key={s.time}
                    type="button"
                    role="radio"
                    aria-checked={time === s.time}
                    disabled={full}
                    data-time={s.time}
                    onClick={() => setTime(s.time)}
                    className={`flex flex-col items-center rounded-xl border-2 px-2 py-2 transition ${
                      time === s.time
                        ? "border-sofra-terracotta bg-sofra-terracotta text-white"
                        : full
                          ? "cursor-not-allowed border-transparent bg-sofra-sand/70 text-sofra-muted line-through"
                          : "border-sofra-line bg-sofra-paper hover:border-sofra-terracotta/60"
                    }`}
                  >
                    <span className="text-sm font-bold">{formatTime(s.time, lang)}</span>
                    <span className="text-[10px] opacity-80">{full ? t.reserve.full : s.left <= 1 ? t.reserve.left(s.left) : " "}</span>
                  </button>
                );
              })}
            </div>
          )}
          {err("time")}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <fieldset>
            <legend className="mb-2 font-bold">{t.reserve.seating}</legend>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(seatingLabel) as Seating[]).map((s) => (
                <label
                  key={s}
                  className={`cursor-pointer rounded-full border-2 px-4 py-1.5 text-sm font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sofra-terracotta/40 ${
                    seating === s ? "border-sofra-olive bg-sofra-olive text-sofra-cream" : "border-sofra-line"
                  }`}
                >
                  <input type="radio" name="seating" className="sr-only" checked={seating === s} onChange={() => setSeating(s)} />
                  {pick(seatingLabel[s])}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="block">
            <span className="mb-2 block font-bold">{t.reserve.occasion}</span>
            <select value={occasion} onChange={(e) => setOccasion(e.target.value as Occasion)} className={field}>
              {(Object.keys(occasionLabel) as Occasion[]).map((o) => (
                <option key={o} value={o}>
                  {pick(occasionLabel[o])}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset>
          <legend className="mb-3 text-lg font-bold">{t.reserve.detailsTitle}</legend>
          <div className="rounded-xl border border-[#E9CF95] bg-[#FBF1D9] p-4 text-sm text-[#5B3F0B]">
            <p className="flex items-center gap-2 font-bold">
              <WarnIcon className="h-4 w-4" />
              {t.basket.demoWarningTitle}
            </p>
            <p className="mt-1 leading-6">{t.reserve.demoWarning}</p>
            <button
              type="button"
              className="mt-3 rounded-full border border-[#D9B56A] bg-white px-4 py-1.5 font-bold hover:bg-[#FFF8E8]"
              onClick={() => {
                setName(t.basket.sampleName);
                setPhone("01000000000");
                setErrors({});
              }}
            >
              {t.basket.fillSample}
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">{t.basket.name}</span>
              <input id="rs-name" name="demo-name" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "err-name" : undefined} className={field} />
              {err("name")}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">{t.basket.phone}</span>
              <input
                id="rs-phone"
                name="demo-phone"
                type="tel"
                inputMode="tel"
                dir="ltr"
                autoComplete="off"
                placeholder="01xxxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "err-phone" : undefined}
                className={`${field} rtl:text-right`}
              />
              {err("phone")}
            </label>
          </div>
          <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-sofra-line bg-sofra-paper p-4">
            <input id="rs-ack" type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} aria-invalid={!!errors.ack} aria-describedby={errors.ack ? "err-ack" : undefined} className="mt-0.5 h-5 w-5 shrink-0 accent-[#22392C]" />
            <span className="text-sm leading-6">
              {t.reserve.ack}
              {err("ack")}
            </span>
          </label>
        </fieldset>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className={`${panel} p-5`}>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-sofra-muted">{t.reserve.branch}</dt>
              <dd className="text-end font-bold">{pick(branch.name)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-sofra-muted">{t.reserve.date}</dt>
              <dd className="text-end font-bold">{formatDate(date, lang, { weekday: "short", day: "numeric", month: "short" })}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-sofra-muted">{t.reserve.time}</dt>
              <dd className="text-end font-bold">{time ? formatTime(time, lang) : "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-sofra-muted">{t.reserve.guests}</dt>
              <dd className="text-end font-bold">{t.reserve.summaryGuests(guests)}</dd>
            </div>
          </dl>
          <button type="submit" className={`${btn.primary} mt-5 w-full`}>
            {t.reserve.confirm}
          </button>
          <p className="mt-3 text-xs leading-5 text-sofra-muted">{t.demo.sessionOnly}</p>
        </div>
      </aside>
    </form>
  );
}

export default function Reserve() {
  const { t } = useSofraCopy();
  const { ready } = useSofra();
  return (
    <Wrap className="py-10 sm:py-14">
      <h1 className="sofra-display text-[2.8rem] leading-tight text-sofra-olive">{t.reserve.title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-sofra-muted">{t.reserve.lead}</p>
      <div className="mt-8">{ready ? <Form /> : <div className="h-96 animate-pulse rounded-2xl bg-sofra-sand/70" aria-busy="true" />}</div>
    </Wrap>
  );
}
