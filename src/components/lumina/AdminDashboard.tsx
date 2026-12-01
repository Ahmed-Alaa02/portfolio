"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from "react";
import {
  APPOINTMENT_STATUSES,
  DURATION_OPTIONS,
  LUMINA_BRAND,
  SLOT_MINUTES,
  branches,
  specialties,
  statusLabel,
  type Appointment,
  type AppointmentStatus,
  type BranchId,
  type Doctor,
  type Service,
} from "@/data/lumina";
import { formatDate, formatDuration, formatEGP, formatTime } from "@/lib/format";
import { useLumina, useLuminaCopy } from "./LuminaContext";
import { LanguageToggle, Logo } from "./Chrome";
import SlotPicker from "./SlotPicker";
import {
  CalendarIcon,
  ChevronIcon,
  CloseIcon,
  ColumnsIcon,
  InfoIcon,
  ListIcon,
  PencilIcon,
  PlusIcon,
  ResetIcon,
  SearchIcon,
  ServiceGlyph,
  StethoscopeIcon,
  ToothIcon,
  UserIcon,
  WarnIcon,
} from "./icons";
import { addDays, bookingDays, doctorWorksOn, fromMinutes, toMinutes, weekday } from "./schedule";
import { Monogram, StatusBadge, btn, card, field, statusTone } from "./ui";

const base = LUMINA_BRAND.basePath;

type Tab = "calendar" | "appointments" | "doctors" | "services";
const TABS: { id: Tab; icon: (p: { className?: string }) => ReactElement }[] = [
  { id: "calendar", icon: ColumnsIcon },
  { id: "appointments", icon: ListIcon },
  { id: "doctors", icon: StethoscopeIcon },
  { id: "services", icon: ToothIcon },
];

const DAY_START = 11 * 60;
const DAY_END = 21 * 60;
const ROW_H = 44;

/* ------------------------------ primitives ------------------------------ */

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${checked ? "bg-lumina-teal" : "bg-[#C9D3D0]"}`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${
          checked ? "translate-x-[1.375rem] rtl:-translate-x-[1.375rem]" : "translate-x-0.5 rtl:-translate-x-0.5"
        }`}
      />
    </button>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const { t } = useLuminaCopy();
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-lumina-ink/40 backdrop-blur-[2px] sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-lumina-line px-5 py-4">
          <h2 id="modal-title" className="text-lg font-semibold text-lumina-ink">
            {title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={t.nav.close}
            className="flex h-9 w-9 items-center justify-center rounded-full text-lumina-muted hover:bg-lumina-bg"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

function Select({ value, onChange, children, label }: { value: string; onChange: (v: string) => void; children: ReactNode; label: string }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-xl border border-lumina-line bg-white px-3 py-2 text-sm text-lumina-ink focus:border-lumina-teal focus:outline-none"
    >
      {children}
    </select>
  );
}

function usePatientLabel() {
  const { t, pick } = useLuminaCopy();
  return (a: Appointment) => (a.source === "visitor" ? t.common.yourDemoBooking : a.patient ? pick(a.patient) : "—");
}

/* --------------------------- appointment modal --------------------------- */

function AppointmentModal({ id, onClose }: { id: string; onClose: () => void }) {
  const { t, pick, lang } = useLuminaCopy();
  const { appointments, getService, getDoctor, setStatus, reschedule, showToast } = useLumina();
  const patientLabel = usePatientLabel();
  const a = appointments.find((x) => x.id === id);
  const [rescheduling, setRescheduling] = useState(false);
  const [date, setDate] = useState(a?.date ?? "");
  const [time, setTime] = useState("");
  const [doctorId, setDoctorId] = useState(a?.doctorId ?? "");
  if (!a) return null;
  const service = getService(a.serviceId);
  const doctor = getDoctor(a.doctorId);
  const branch = branches.find((b) => b.id === a.branchId)!;

  return (
    <Modal title={t.admin.appointment} onClose={onClose}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lumina-mint text-lumina-teal">
            <UserIcon className="h-5 w-5" />
          </span>
          <div>
            <p className="font-semibold text-lumina-ink">{patientLabel(a)}</p>
            <p className="text-xs text-lumina-muted">
              {a.source === "visitor" ? (
                <span dir="ltr">{a.code}</span>
              ) : (
                t.admin.sample
              )}
              {a.firstVisit && ` · ${t.common.firstVisit}`}
            </p>
          </div>
        </div>
        <StatusBadge status={a.status} />
      </div>
      {a.source === "visitor" && (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-lumina-mint/50 px-3 py-2 text-xs text-lumina-teal-dark">
          <InfoIcon className="mt-px h-3.5 w-3.5 shrink-0" />
          {t.admin.visitorNote}
        </p>
      )}
      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        {[
          [t.common.service, service ? `${pick(service.name)} · ${formatDuration(a.duration, lang)}` : "—"],
          [t.common.doctor, doctor ? pick(doctor.name) : "—"],
          [t.common.date, <>{formatDate(a.date, lang, { weekday: "long", day: "numeric", month: "long" })} · <span>{formatTime(a.start, lang)}</span></>],
          [t.common.branch, pick(branch.name)],
        ].map(([label, value], i) => (
          <div key={i} className="rounded-xl bg-lumina-bg px-3 py-2.5">
            <dt className="text-xs text-lumina-muted">{label}</dt>
            <dd className="mt-0.5 font-medium text-lumina-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <h3 className="mt-6 text-sm font-semibold text-lumina-ink">{t.admin.changeStatus}</h3>
      <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={t.admin.changeStatus}>
        {APPOINTMENT_STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={a.status === s}
            onClick={() => {
              setStatus(a.id, s);
              showToast(`${t.admin.statusChanged}: ${pick(statusLabel[s])}`);
            }}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
              a.status === s ? `${statusTone[s]} ring-2 ring-offset-1 ring-lumina-teal/40` : "border-lumina-line bg-white text-lumina-ink hover:bg-lumina-bg"
            }`}
          >
            {pick(statusLabel[s])}
          </button>
        ))}
      </div>

      {service && (
        <div className="mt-6 border-t border-lumina-line pt-5">
          {rescheduling ? (
            <>
              <SlotPicker
                idPrefix="admin-resched"
                query={{ service: { ...service, duration: a.duration }, branchId: a.branchId, doctorId: a.doctorId, ignoreId: a.id }}
                date={date}
                time={time}
                onDate={(d) => {
                  setDate(d);
                  setTime("");
                }}
                onTime={(tm, doc) => {
                  setTime(tm);
                  setDoctorId(doc);
                }}
              />
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={!time}
                  className={btn.teal}
                  onClick={() => {
                    reschedule(a.id, { date, start: time, doctorId });
                    setRescheduling(false);
                    showToast(t.admin.rescheduled);
                  }}
                >
                  {t.admin.saveReschedule}
                </button>
                <button type="button" className={btn.ghost} onClick={() => setRescheduling(false)}>
                  {t.admin.cancel}
                </button>
              </div>
            </>
          ) : (
            <button type="button" className={btn.outline} onClick={() => setRescheduling(true)}>
              <CalendarIcon className="h-4 w-4" />
              {t.admin.reschedule}
            </button>
          )}
        </div>
      )}
    </Modal>
  );
}

/* ------------------------------ calendar tab ------------------------------ */

function CalendarTab({ onOpen }: { onOpen: (id: string) => void }) {
  const { t, pick, lang } = useLuminaCopy();
  const { today, now, doctors, appointments, getService } = useLumina();
  const patientLabel = usePatientLabel();
  const [date, setDate] = useState(today);
  const [branchId, setBranchId] = useState<BranchId | "all">("all");
  const days = bookingDays(today);
  const idx = days.indexOf(date);

  const dayAppointments = appointments.filter((a) => a.date === date && (branchId === "all" || a.branchId === branchId));
  const columns = doctors.filter((d) => {
    if (branchId !== "all" && d.branch !== branchId) return false;
    const works = doctorWorksOn(d, date, branches.find((b) => b.id === d.branch));
    return works || dayAppointments.some((a) => a.doctorId === d.id);
  });
  const counts = APPOINTMENT_STATUSES.map((s) => ({ s, n: dayAppointments.filter((a) => a.status === s).length }));
  const closed = branches.every((b) => b.closedDays.includes(weekday(date)));
  const rows = (DAY_END - DAY_START) / SLOT_MINUTES;
  const nowTop = date === today && now >= DAY_START && now <= DAY_END ? ((now - DAY_START) / SLOT_MINUTES) * ROW_H : null;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={t.admin.prevDay}
            disabled={idx <= 0}
            onClick={() => setDate(days[idx - 1])}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-lumina-line bg-white text-lumina-ink disabled:opacity-40"
          >
            <ChevronIcon className="h-4 w-4 -scale-x-100 rtl:scale-x-100" />
          </button>
          <div className="min-w-[11rem] text-center">
            <p className="text-base font-semibold text-lumina-ink" data-testid="calendar-date">
              {formatDate(date, lang, { weekday: "long", day: "numeric", month: "long" })}
            </p>
            {date === today && <p className="text-xs text-lumina-teal">{t.admin.today}</p>}
          </div>
          <button
            type="button"
            aria-label={t.admin.nextDay}
            disabled={idx >= days.length - 1}
            onClick={() => setDate(days[idx + 1])}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-lumina-line bg-white text-lumina-ink disabled:opacity-40"
          >
            <ChevronIcon className="h-4 w-4" />
          </button>
          {date !== today && (
            <button type="button" className={btn.ghost} onClick={() => setDate(today)}>
              {t.admin.today}
            </button>
          )}
        </div>
        <Select label={t.common.branch} value={branchId} onChange={(v) => setBranchId(v as BranchId | "all")}>
          <option value="all">{t.common.allBranches}</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {pick(b.name)}
            </option>
          ))}
        </Select>
      </div>

      <ul className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6">
        <li className="rounded-xl bg-lumina-ink px-3 py-2.5 text-white">
          <p className="text-[11px] text-white/70">{t.admin.total}</p>
          <p className="text-xl font-bold">{dayAppointments.length}</p>
        </li>
        {counts.map(({ s, n }) => (
          <li key={s} className={`rounded-xl border px-3 py-2.5 ${statusTone[s]}`}>
            <p className="text-[11px] opacity-80">{pick(statusLabel[s])}</p>
            <p className="text-xl font-bold">{n}</p>
          </li>
        ))}
      </ul>

      {closed ? (
        <p className="mt-6 rounded-2xl border border-dashed border-lumina-line bg-white py-14 text-center text-lumina-muted">{t.admin.branchClosed}</p>
      ) : !columns.length ? (
        <p className="mt-6 rounded-2xl border border-dashed border-lumina-line bg-white py-14 text-center text-lumina-muted">{t.admin.noDoctors}</p>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-lumina-line bg-white" data-testid="day-calendar">
          <div className="flex min-w-max">
            {/* time axis */}
            <div className="sticky start-0 z-20 w-16 shrink-0 border-e border-lumina-line bg-white">
              <div className="h-16 border-b border-lumina-line" />
              <div className="relative" style={{ height: rows * ROW_H }}>
                {Array.from({ length: rows }, (_, i) => (
                  <span
                    key={i}
                    className="absolute inset-x-0 -translate-y-1/2 px-2 text-center text-[11px] text-lumina-muted"
                    style={{ top: i * ROW_H }}
                  >
                    {i % 2 === 0 && i > 0 ? <span>{formatTime(fromMinutes(DAY_START + i * SLOT_MINUTES), lang)}</span> : null}
                  </span>
                ))}
              </div>
            </div>
            {columns.map((d) => {
              const items = dayAppointments.filter((a) => a.doctorId === d.id);
              const shiftTop = ((toMinutes(d.start) - DAY_START) / SLOT_MINUTES) * ROW_H;
              const shiftBottom = ((DAY_END - toMinutes(d.end)) / SLOT_MINUTES) * ROW_H;
              const working = doctorWorksOn(d, date, branches.find((b) => b.id === d.branch));
              return (
                <div key={d.id} className="w-[13.5rem] shrink-0 border-e border-lumina-line last:border-e-0">
                  <div className="flex h-16 items-center gap-2.5 border-b border-lumina-line px-3">
                    <Monogram doctor={d} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-lumina-ink">{pick(d.name)}</p>
                      <p className="truncate text-[11px] text-lumina-muted">{pick(branches.find((b) => b.id === d.branch)!.name)}</p>
                    </div>
                  </div>
                  <div
                    className="relative"
                    style={{
                      height: rows * ROW_H,
                      backgroundImage: `repeating-linear-gradient(to bottom, transparent 0, transparent ${ROW_H - 1}px, #EEF3F1 ${ROW_H - 1}px, #EEF3F1 ${ROW_H}px)`,
                    }}
                  >
                    {/* off-shift shading */}
                    {(working ? [
                      { top: 0, height: shiftTop },
                      { top: rows * ROW_H - shiftBottom, height: shiftBottom },
                    ] : [{ top: 0, height: rows * ROW_H }]).map((r, i) =>
                      r.height > 0 ? (
                        <div
                          key={i}
                          aria-hidden="true"
                          className="absolute inset-x-0"
                          style={{
                            top: r.top,
                            height: r.height,
                            backgroundImage: "repeating-linear-gradient(135deg, #F3F6F5 0, #F3F6F5 6px, #E9EFED 6px, #E9EFED 12px)",
                          }}
                        />
                      ) : null,
                    )}
                    {items.map((a) => {
                      const top = ((toMinutes(a.start) - DAY_START) / SLOT_MINUTES) * ROW_H;
                      const height = (a.duration / SLOT_MINUTES) * ROW_H - 4;
                      const s = getService(a.serviceId);
                      return (
                        <button
                          key={a.id}
                          type="button"
                          onClick={() => onOpen(a.id)}
                          data-appointment={a.id}
                          className={`absolute inset-x-1.5 overflow-hidden rounded-lg border border-s-4 px-2 py-1 text-start text-[11px] leading-tight shadow-sm transition hover:shadow-md ${statusTone[a.status]} ${
                            a.status === "cancelled" ? "opacity-60" : ""
                          } ${a.source === "visitor" ? "ring-2 ring-lumina-coral ring-offset-1" : ""}`}
                          style={{ top: top + 2, height }}
                        >
                          <span className="flex items-center justify-between gap-1 font-semibold">
                            <span className={a.status === "cancelled" ? "line-through" : ""}>{patientLabel(a)}</span>
                            <span className="shrink-0 opacity-80">
                              {formatTime(a.start, lang)}
                            </span>
                          </span>
                          <span className="block truncate opacity-80">{s ? pick(s.name) : ""}</span>
                        </button>
                      );
                    })}
                    {nowTop !== null && (
                      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-lumina-coral" style={{ top: nowTop }}>
                        <span className="absolute -start-1 -top-[5px] h-2 w-2 rounded-full bg-lumina-coral" />
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------------------- appointments tab ---------------------------- */

function AppointmentsTab({ onOpen }: { onOpen: (id: string) => void }) {
  const { t, pick, lang } = useLuminaCopy();
  const { today, appointments, doctors, getService, getDoctor, setStatus, showToast } = useLumina();
  const patientLabel = usePatientLabel();
  const params = useSearchParams();
  const [range, setRange] = useState<"today" | "week" | "all">(params.get("tab") === "appointments" ? "all" : "today");
  const [status, setStatusFilter] = useState<AppointmentStatus | "all">("all");
  const [doctorId, setDoctorId] = useState("all");
  const [query, setQuery] = useState("");

  const list = useMemo(() => {
    const until = range === "today" ? today : range === "week" ? addDays(today, 6) : "9999-12-31";
    const q = query.trim().toLowerCase();
    return appointments
      .filter(
        (a) =>
          a.date >= today &&
          a.date <= until &&
          (status === "all" || a.status === status) &&
          (doctorId === "all" || a.doctorId === doctorId) &&
          (!q || (a.code ?? "").toLowerCase().includes(q) || patientLabel(a).toLowerCase().includes(q)),
      )
      // The visitor's own bookings first, then chronological.
      .sort((a, b) =>
        a.source !== b.source ? (a.source === "visitor" ? -1 : 1) : `${a.date}${a.start}`.localeCompare(`${b.date}${b.start}`),
      );
  }, [appointments, today, range, status, doctorId, query, patientLabel]);

  const shown = list.slice(0, 80);

  return (
    <div>
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t.common.date}>
          {(["today", "week", "all"] as const).map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={range === r}
              onClick={() => setRange(r)}
              className={`rounded-full border px-4 py-2 text-sm font-medium ${
                range === r ? "border-lumina-teal bg-lumina-teal text-white" : "border-lumina-line bg-white text-lumina-ink"
              }`}
            >
              {t.admin.range[r]}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="relative">
            <span className="sr-only">{t.admin.search}</span>
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-lumina-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.admin.search}
              className="w-48 rounded-xl border border-lumina-line bg-white py-2 pe-3 ps-9 text-sm focus:border-lumina-teal focus:outline-none"
            />
          </label>
          <Select label={t.common.status} value={status} onChange={(v) => setStatusFilter(v as AppointmentStatus | "all")}>
            <option value="all">{t.admin.allStatuses}</option>
            {APPOINTMENT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {pick(statusLabel[s])}
              </option>
            ))}
          </Select>
          <Select label={t.common.doctor} value={doctorId} onChange={setDoctorId}>
            <option value="all">{t.admin.allDoctors}</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {pick(d.name)}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <p className="mt-4 text-sm text-lumina-muted" aria-live="polite">
        {t.admin.count(list.length)}
        {list.length > shown.length && <span className="ms-2">· {t.admin.showing(shown.length)}</span>}
      </p>

      {list.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-lumina-line bg-white py-14 text-center text-lumina-muted">{t.admin.noResults}</p>
      ) : (
        <ul className="mt-3 divide-y divide-lumina-line overflow-hidden rounded-2xl border border-lumina-line bg-white" data-testid="appointments-list">
          {shown.map((a) => {
            const s = getService(a.serviceId);
            const d = getDoctor(a.doctorId);
            return (
              <li
                key={a.id}
                data-appointment={a.id}
                className={`grid gap-3 px-4 py-3.5 sm:grid-cols-[7.5rem_1fr_1fr_auto] sm:items-center ${
                  a.source === "visitor" ? "bg-[#FFF6F3]" : ""
                }`}
              >
                <div className="flex items-center gap-2 sm:block">
                  <p className="text-sm font-semibold text-lumina-ink">
                    {formatTime(a.start, lang)}
                  </p>
                  <p className="text-xs text-lumina-muted">{formatDate(a.date, lang, { weekday: "short", day: "numeric", month: "short" })}</p>
                </div>
                <div className="min-w-0">
                  <p className="flex items-center gap-2 truncate text-sm font-semibold text-lumina-ink">
                    {patientLabel(a)}
                    {a.code && (
                      <span dir="ltr" className="rounded bg-lumina-bg px-1.5 py-0.5 text-[11px] font-medium text-lumina-muted">
                        {a.code}
                      </span>
                    )}
                  </p>
                  <p className="truncate text-xs text-lumina-muted">{s ? pick(s.name) : ""}</p>
                </div>
                <div className="flex min-w-0 items-center gap-2">
                  {d && <Monogram doctor={d} size="sm" />}
                  <div className="min-w-0">
                    <p className="truncate text-sm text-lumina-ink">{d ? pick(d.name) : ""}</p>
                    <p className="truncate text-xs text-lumina-muted">{pick(branches.find((b) => b.id === a.branchId)!.name)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`${t.admin.changeStatus} — ${patientLabel(a)}`}
                    value={a.status}
                    onChange={(e) => {
                      const next = e.target.value as AppointmentStatus;
                      setStatus(a.id, next);
                      showToast(`${t.admin.statusChanged}: ${pick(statusLabel[next])}`);
                    }}
                    className={`rounded-full border px-3 py-1.5 text-xs font-semibold focus:outline-none ${statusTone[a.status]}`}
                  >
                    {APPOINTMENT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {pick(statusLabel[st])}
                      </option>
                    ))}
                  </select>
                  <button type="button" onClick={() => onOpen(a.id)} className={`${btn.ghost} !px-3 !py-1.5`}>
                    {t.common.details}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------- doctors tab ------------------------------- */

const HOURS = Array.from({ length: (DAY_END - DAY_START) / 60 + 1 }, (_, i) => fromMinutes(DAY_START + i * 60));

function DoctorForm({ doctor, onClose }: { doctor: Doctor | null; onClose: () => void }) {
  const { t, pick, lang } = useLuminaCopy();
  const { saveDoctor, showToast } = useLumina();
  const [draft, setDraft] = useState<Doctor>(
    () =>
      doctor ?? {
        id: `doc-${Date.now().toString(36)}`,
        name: { ar: "", en: "" },
        title: { ar: "", en: "" },
        bio: { ar: "", en: "" },
        specialties: [],
        branch: "tagamoa",
        days: [6, 0, 1, 2, 3, 4],
        start: "11:00",
        end: "17:00",
        active: true,
        tint: ["#0E5E6F", "#6B4FA0", "#B7791F", "#C84C37", "#2F6B3F"][Math.floor(Math.random() * 5)],
      },
  );
  const [error, setError] = useState("");
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const save = () => {
    if (!draft.name.ar.trim() || !draft.name.en.trim()) return setError(t.admin.errDoctorName);
    if (!draft.specialties.length) return setError(t.admin.errDoctorSpecialty);
    if (!draft.days.length) return setError(t.admin.errDoctorDays);
    if (toMinutes(draft.end) <= toMinutes(draft.start)) return setError(t.admin.errDoctorHours);
    const title = draft.title.ar.trim() && draft.title.en.trim()
      ? draft.title
      : {
          ar: specialties.find((s) => s.id === draft.specialties[0])!.name.ar,
          en: specialties.find((s) => s.id === draft.specialties[0])!.name.en,
        };
    saveDoctor({ ...draft, name: { ar: draft.name.ar.trim(), en: draft.name.en.trim() }, title });
    showToast(doctor ? t.admin.saved : t.admin.doctorAdded);
    onClose();
  };

  const input = (label: string, value: string, onChange: (v: string) => void, dir?: "ltr") => (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-lumina-muted">{label}</span>
      <input value={value} dir={dir} onChange={(e) => onChange(e.target.value)} className={`${field} !py-2.5`} maxLength={40} autoComplete="off" />
    </label>
  );

  return (
    <Modal title={doctor ? t.admin.editDoctor : t.admin.addDoctor} onClose={onClose}>
      <p className="mb-4 flex items-start gap-2 rounded-xl bg-[#FFF8EA] px-3 py-2 text-xs text-[#7A4E0C]">
        <WarnIcon className="mt-px h-3.5 w-3.5 shrink-0" />
        {t.admin.fictionalNames}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {input(t.admin.nameAr, draft.name.ar, (v) => setDraft({ ...draft, name: { ...draft.name, ar: v } }))}
        {input(t.admin.nameEn, draft.name.en, (v) => setDraft({ ...draft, name: { ...draft.name, en: v } }), "ltr")}
        {input(t.admin.titleAr, draft.title.ar, (v) => setDraft({ ...draft, title: { ...draft.title, ar: v } }))}
        {input(t.admin.titleEn, draft.title.en, (v) => setDraft({ ...draft, title: { ...draft.title, en: v } }), "ltr")}
      </div>
      <fieldset className="mt-5">
        <legend className="mb-2 text-sm font-semibold text-lumina-ink">{t.admin.specialties}</legend>
        <div className="flex flex-wrap gap-2">
          {specialties.map((s) => {
            const on = draft.specialties.includes(s.id);
            return (
              <label key={s.id} className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-lumina-teal/40 ${on ? "border-lumina-teal bg-lumina-mint text-lumina-teal-dark" : "border-lumina-line text-lumina-ink"}`}>
                <input type="checkbox" className="sr-only" checked={on} onChange={() => setDraft({ ...draft, specialties: toggle(draft.specialties, s.id) })} />
                {pick(s.name)}
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-lumina-muted">{t.common.branch}</span>
          <select value={draft.branch} onChange={(e) => setDraft({ ...draft, branch: e.target.value as BranchId })} className={`${field} !py-2.5`}>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {pick(b.name)}
              </option>
            ))}
          </select>
        </label>
        {(["start", "end"] as const).map((k) => (
          <label key={k} className="block">
            <span className="mb-1 block text-xs font-medium text-lumina-muted">{t.admin[k]}</span>
            <select value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} className={`${field} !py-2.5`}>
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {formatTime(h, lang)}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <fieldset className="mt-5">
        <legend className="mb-2 text-sm font-semibold text-lumina-ink">{t.common.workingDays}</legend>
        <div className="flex flex-wrap gap-2">
          {[6, 0, 1, 2, 3, 4].map((d) => {
            const on = draft.days.includes(d);
            return (
              <label key={d} className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-lumina-teal/40 ${on ? "border-lumina-teal bg-lumina-mint text-lumina-teal-dark" : "border-lumina-line text-lumina-ink"}`}>
                <input type="checkbox" className="sr-only" checked={on} onChange={() => setDraft({ ...draft, days: toggle(draft.days, d) })} />
                {t.contact.week[d]}
              </label>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-lumina-muted">{t.common.closedFriday}</p>
      </fieldset>
      <div className="mt-5 flex items-center justify-between rounded-xl bg-lumina-bg px-4 py-3">
        <span className="text-sm font-medium text-lumina-ink">{draft.active ? t.admin.active : t.admin.inactive}</span>
        <Switch checked={draft.active} onChange={(v) => setDraft({ ...draft, active: v })} label={t.admin.active} />
      </div>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-[#FBEDEA] px-3 py-2 text-sm text-[#A3352A]">
          {error}
        </p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" className={btn.teal} onClick={save}>
          {t.admin.save}
        </button>
        <button type="button" className={btn.ghost} onClick={onClose}>
          {t.admin.cancel}
        </button>
      </div>
    </Modal>
  );
}

function DoctorsTab() {
  const { t, pick, lang } = useLuminaCopy();
  const { doctors, appointments, today, saveDoctor, showToast } = useLumina();
  const [editing, setEditing] = useState<Doctor | "new" | null>(null);
  const days = (list: number[]) => [6, 0, 1, 2, 3, 4].filter((d) => list.includes(d)).map((d) => t.contact.week[d]).join(lang === "ar" ? "، " : ", ");
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex items-start gap-2 text-sm text-lumina-muted">
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
          {t.admin.deactivateNote}
        </p>
        <button type="button" className={btn.teal} onClick={() => setEditing("new")}>
          <PlusIcon className="h-4 w-4" />
          {t.admin.addDoctor}
        </button>
      </div>
      <ul className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {doctors.map((d) => {
          const upcoming = appointments.filter((a) => a.doctorId === d.id && a.date >= today && a.status === "confirmed").length;
          return (
            <li key={d.id} className={`${card} flex flex-col p-5 ${d.active ? "" : "opacity-75"}`} data-doctor={d.id}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Monogram doctor={d} />
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-lumina-ink">{pick(d.name)}</p>
                    <p className="truncate text-xs text-lumina-teal">{pick(d.title)}</p>
                  </div>
                </div>
                <Switch
                  checked={d.active}
                  label={`${t.admin.active}: ${pick(d.name)}`}
                  onChange={(v) => {
                    saveDoctor({ ...d, active: v });
                    showToast(t.admin.saved);
                  }}
                />
              </div>
              <dl className="mt-4 space-y-1.5 text-sm">
                <div className="flex gap-2">
                  <dt className="text-lumina-muted">{t.common.branch}:</dt>
                  <dd className="text-lumina-ink">{pick(branches.find((b) => b.id === d.branch)!.name)}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="shrink-0 text-lumina-muted">{t.common.workingDays}:</dt>
                  <dd className="text-lumina-ink">{days(d.days)}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-lumina-muted">{t.common.hours}:</dt>
                  <dd className="text-lumina-ink">
                    {formatTime(d.start, lang)} – {formatTime(d.end, lang)}
                  </dd>
                </div>
              </dl>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {d.specialties.map((id) => (
                  <span key={id} className="rounded-full bg-lumina-mint px-2.5 py-1 text-xs text-lumina-teal-dark">
                    {pick(specialties.find((s) => s.id === id)!.name)}
                  </span>
                ))}
              </div>
              <div className="mt-auto flex items-center justify-between gap-2 border-t border-lumina-line pt-4 [margin-top:1.25rem]">
                <span className="text-xs text-lumina-muted">
                  {d.active ? t.admin.upcoming(upcoming) : t.admin.inactive}
                </span>
                <button type="button" className={`${btn.ghost} !px-3 !py-1.5`} onClick={() => setEditing(d)}>
                  <PencilIcon className="h-4 w-4" />
                  {t.admin.editDoctor}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {editing && <DoctorForm doctor={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

/* ------------------------------ services tab ------------------------------ */

function ServiceRow({ service }: { service: Service }) {
  const { t, pick, lang } = useLuminaCopy();
  const { updateService, showToast } = useLumina();
  const [price, setPrice] = useState(String(service.priceFrom));
  const dirty = Number(price) !== service.priceFrom;
  const valid = /^\d{2,6}$/.test(price.trim());
  return (
    <li className="grid gap-3 px-4 py-4 sm:grid-cols-[1fr_auto] sm:items-center" data-service={service.id}>
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lumina-mint text-lumina-teal">
          <ServiceGlyph icon={service.icon} className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-lumina-ink">{pick(service.name)}</p>
          <p className="text-xs text-lumina-muted">
            {formatEGP(service.priceFrom, lang)} · {formatDuration(service.duration, lang)} ·{" "}
            <span className={service.active ? "text-[#22663F]" : "text-[#9B2F24]"}>
              {service.active ? t.admin.serviceActive : t.admin.serviceHidden}
            </span>
          </p>
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="mb-1 block text-[11px] text-lumina-muted">{t.admin.price}</span>
          <span className="flex gap-1.5">
            <input
              value={price}
              inputMode="numeric"
              dir="ltr"
              onChange={(e) => setPrice(e.target.value.replace(/[^\d]/g, ""))}
              className="w-24 rounded-lg border border-lumina-line px-2.5 py-1.5 text-sm focus:border-lumina-teal focus:outline-none"
              aria-invalid={!valid}
            />
            {dirty && (
              <button
                type="button"
                disabled={!valid}
                className="rounded-lg bg-lumina-teal px-3 text-xs font-semibold text-white disabled:opacity-50"
                onClick={() => {
                  updateService(service.id, { priceFrom: Number(price) });
                  showToast(t.admin.saved);
                }}
              >
                {t.admin.save}
              </button>
            )}
          </span>
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] text-lumina-muted">{t.admin.duration}</span>
          <select
            value={service.duration}
            onChange={(e) => {
              updateService(service.id, { duration: Number(e.target.value) });
              showToast(t.admin.saved);
            }}
            className="rounded-lg border border-lumina-line px-2.5 py-1.5 text-sm focus:border-lumina-teal focus:outline-none"
          >
            {DURATION_OPTIONS.map((m) => (
              <option key={m} value={m}>
                {formatDuration(m, lang)}
              </option>
            ))}
          </select>
        </label>
        <div className="pb-1">
          <Switch
            checked={service.active}
            label={`${t.admin.serviceActive}: ${pick(service.name)}`}
            onChange={(v) => {
              updateService(service.id, { active: v });
              showToast(t.admin.saved);
            }}
          />
        </div>
      </div>
    </li>
  );
}

function ServicesTab() {
  const { t, pick } = useLuminaCopy();
  const { services, doctors } = useLumina();
  return (
    <div className="space-y-6">
      {specialties.map((sp) => {
        const list = services.filter((s) => s.specialty === sp.id);
        const docs = doctors.filter((d) => d.active && d.specialties.includes(sp.id));
        if (!list.length) return null;
        return (
          <section key={sp.id} className={`${card} overflow-hidden`}>
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-lumina-line bg-lumina-bg/60 px-4 py-3">
              <h2 className="font-semibold text-lumina-ink">{pick(sp.name)}</h2>
              <div className="flex items-center gap-3 text-xs text-lumina-muted">
                <span>{t.admin.servicesCount(list.length)}</span>
                <span className="flex -space-x-2 rtl:space-x-reverse">
                  {docs.map((d) => (
                    <span key={d.id} title={pick(d.name)} className="rounded-full ring-2 ring-white">
                      <Monogram doctor={d} size="sm" />
                    </span>
                  ))}
                </span>
                <span>{t.admin.doctorsCount(docs.length)}</span>
              </div>
            </header>
            {!docs.length && (
              <p className="flex items-center gap-2 bg-[#FFF8EA] px-4 py-2 text-xs text-[#7A4E0C]">
                <WarnIcon className="h-3.5 w-3.5" />
                {t.admin.noDoctorForSpecialty}
              </p>
            )}
            <ul className="divide-y divide-lumina-line">
              {list.map((s) => (
                <ServiceRow key={s.id} service={s} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/* --------------------------------- shell --------------------------------- */

function Dashboard() {
  const { t } = useLuminaCopy();
  const { resetDemo, showToast } = useLumina();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const requested = params.get("tab") as Tab | null;
  const tab: Tab = TABS.some((x) => x.id === requested) ? requested! : "calendar";
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const setTab = (id: Tab) => router.replace(`${pathname}?tab=${id}`, { scroll: false });

  return (
    <>
      <div className="flex flex-col gap-6 lg:flex-row">
        <nav aria-label={t.admin.title} className="lg:w-56 lg:shrink-0">
          <ul role="tablist" aria-orientation="vertical" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:px-0">
            {TABS.map(({ id, icon: Icon }) => (
              <li key={id} role="presentation" className="shrink-0">
                <button
                  type="button"
                  role="tab"
                  id={`tab-${id}`}
                  aria-selected={tab === id}
                  aria-controls="admin-panel"
                  onClick={() => setTab(id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    tab === id ? "bg-lumina-teal text-white" : "text-lumina-ink hover:bg-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {t.admin.tabs[id]}
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="mt-4 hidden w-full items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm text-lumina-muted hover:bg-white hover:text-lumina-ink lg:flex"
          >
            <ResetIcon className="h-4 w-4" />
            {t.admin.reset}
          </button>
        </nav>
        <section id="admin-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="min-w-0 flex-1">
          <h1 className="mb-5 text-2xl font-bold text-lumina-ink">{t.admin.tabs[tab]}</h1>
          {tab === "calendar" && <CalendarTab onOpen={setOpenId} />}
          {tab === "appointments" && <AppointmentsTab onOpen={setOpenId} />}
          {tab === "doctors" && <DoctorsTab />}
          {tab === "services" && <ServicesTab />}
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="mt-8 flex items-center gap-2 text-sm text-lumina-muted hover:text-lumina-ink lg:hidden"
          >
            <ResetIcon className="h-4 w-4" />
            {t.admin.reset}
          </button>
        </section>
      </div>
      {openId && <AppointmentModal id={openId} onClose={() => setOpenId(null)} />}
      {confirmReset && (
        <Modal title={t.admin.reset} onClose={() => setConfirmReset(false)}>
          <p className="text-sm text-lumina-ink">{t.admin.resetConfirm}</p>
          <div className="mt-5 flex gap-3">
            <button
              type="button"
              className={btn.teal}
              onClick={() => {
                resetDemo();
                setConfirmReset(false);
                showToast(t.admin.resetDone);
              }}
            >
              {t.admin.reset}
            </button>
            <button type="button" className={btn.ghost} onClick={() => setConfirmReset(false)}>
              {t.admin.cancel}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

export default function AdminDashboard() {
  const { t } = useLuminaCopy();
  const { ready } = useLumina();
  return (
    <div className="min-h-screen bg-[#EEF3F1]">
      <header className="sticky top-0 z-50 bg-lumina-ink text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Logo light />
            <span className="hidden rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium sm:inline">
              {t.admin.title} · {t.admin.preview}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <LanguageToggle tone="dark" />
            <Link href={base} className="rounded-full px-3 py-2 text-sm font-semibold text-white hover:bg-white/10">
              {t.admin.viewSite}
            </Link>
          </div>
        </div>
      </header>
      <div className="border-b border-[#F1D9A6] bg-[#FFF8EA]">
        <p className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2.5 text-xs text-[#7A4E0C] sm:px-6 sm:text-sm">
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
          {t.admin.note}
        </p>
      </div>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {ready ? <Dashboard /> : <div className="h-96 animate-pulse rounded-2xl bg-white/70" aria-busy="true" />}
      </main>
    </div>
  );
}
