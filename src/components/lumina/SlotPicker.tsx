"use client";

import { useMemo } from "react";
import { branches, type BranchId, type Service } from "@/data/lumina";
import { formatDate, formatTime } from "@/lib/format";
import { useLumina, useLuminaCopy } from "./LuminaContext";
import { bookingDays, branchOpenOn, freeCount, slotsFor, toMinutes, type Slot } from "./schedule";

type Query = { service: Service; branchId: BranchId; doctorId: string; ignoreId?: string };

/** Slots for every bookable day, recomputed when bookings change. */
export function useDaySlots({ service, branchId, doctorId, ignoreId }: Query) {
  const { today, now, doctors, appointments } = useLumina();
  return useMemo(() => {
    const branch = branches.find((b) => b.id === branchId);
    return bookingDays(today).map((date) => ({
      date,
      closed: !branchOpenOn(branch, date),
      slots: slotsFor({ service, branch, doctorId, date, doctors, appointments, today, now, ignoreId }),
    }));
  }, [today, now, doctors, appointments, service, branchId, doctorId, ignoreId]);
}

/**
 * Day strip + time grid. Free times are buttons; booked ones are shown
 * disabled so the visitor can see which times are taken; past times are hidden.
 */
export default function SlotPicker({
  query,
  date,
  time,
  onDate,
  onTime,
  idPrefix = "slots",
}: {
  query: Query;
  date: string;
  time: string;
  onDate: (date: string) => void;
  onTime: (time: string, doctorId: string) => void;
  idPrefix?: string;
}) {
  const { t, lang } = useLuminaCopy();
  const days = useDaySlots(query);
  const selected = days.find((d) => d.date === date);
  const visible = (selected?.slots ?? []).filter((s) => s.state !== "past");
  const groups = [
    { label: t.book.morning, slots: visible.filter((s) => toMinutes(s.time) < 12 * 60) },
    { label: t.book.afternoon, slots: visible.filter((s) => toMinutes(s.time) >= 12 * 60 && toMinutes(s.time) < 17 * 60) },
    { label: t.book.evening, slots: visible.filter((s) => toMinutes(s.time) >= 17 * 60) },
  ].filter((g) => g.slots.length);

  return (
    <div>
      <h3 id={`${idPrefix}-days`} className="text-sm font-semibold text-lumina-ink">
        {t.book.chooseDay}
      </h3>
      <div
        role="radiogroup"
        aria-labelledby={`${idPrefix}-days`}
        className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:thin]"
      >
        {days.map((d) => {
          const free = freeCount(d.slots);
          const disabled = d.closed || free === 0;
          const note = d.closed ? t.common.closed : d.slots.length === 0 ? t.book.off : free === 0 ? t.book.full : "";
          const active = d.date === date;
          return (
            <button
              key={d.date}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              onClick={() => onDate(d.date)}
              data-date={d.date}
              className={`flex w-[4.6rem] shrink-0 flex-col items-center rounded-2xl border px-2 py-2.5 text-center transition ${
                active
                  ? "border-lumina-teal bg-lumina-teal text-white shadow-md"
                  : disabled
                    ? "cursor-not-allowed border-dashed border-lumina-line bg-lumina-bg text-lumina-muted/70"
                    : "border-lumina-line bg-white text-lumina-ink hover:border-lumina-teal/60"
              }`}
            >
              <span className="text-[11px] font-medium">{formatDate(d.date, lang, { weekday: "short" })}</span>
              <span className="mt-0.5 text-xl font-bold leading-tight">{formatDate(d.date, lang, { day: "numeric" })}</span>
              <span className="text-[11px]">{note || formatDate(d.date, lang, { month: "short" })}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 id={`${idPrefix}-times`} className="text-sm font-semibold text-lumina-ink">
            {t.book.chooseTime}
            {date && (
              <span className="ms-2 font-normal text-lumina-muted">
                {formatDate(date, lang, { weekday: "long", day: "numeric", month: "long" })}
              </span>
            )}
          </h3>
          <span className="flex items-center gap-3 text-xs text-lumina-muted">
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded border border-lumina-line bg-white" />
              {t.book.legendFree}
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-lumina-line/70" />
              {t.book.legendTaken}
            </span>
          </span>
        </div>
        {!date || !groups.length || freeCount(visible) === 0 ? (
          <p className="mt-3 rounded-xl border border-dashed border-lumina-line bg-lumina-bg px-4 py-6 text-center text-sm text-lumina-muted">
            {t.book.noSlots}
          </p>
        ) : (
          <div role="radiogroup" aria-labelledby={`${idPrefix}-times`} className="mt-3 space-y-4">
            {groups.map((g) => (
              <div key={g.label}>
                <p className="mb-2 text-xs font-medium text-lumina-muted">{g.label}</p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
                  {g.slots.map((s) => {
                    const active = s.time === time;
                    const taken = s.state !== "free";
                    return (
                      <button
                        key={s.time}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={taken}
                        aria-label={taken ? `${formatTime(s.time, lang)} — ${t.book.taken}` : formatTime(s.time, lang)}
                        onClick={() => s.doctorId && onTime(s.time, s.doctorId)}
                        data-time={s.time}
                        className={`rounded-xl border px-2 py-2.5 text-sm font-semibold transition ${
                          active
                            ? "border-lumina-teal bg-lumina-teal text-white"
                            : taken
                              ? "cursor-not-allowed border-transparent bg-lumina-line/50 text-lumina-muted/70 line-through decoration-lumina-muted/50"
                              : "border-lumina-line bg-white text-lumina-ink hover:border-lumina-teal hover:text-lumina-teal"
                        }`}
                      >
                        <span>{formatTime(s.time, lang)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
