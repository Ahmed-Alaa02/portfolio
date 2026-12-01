"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { LUMINA_BRAND, branches, type Appointment } from "@/data/lumina";
import { formatDate, formatDuration, formatTime } from "@/lib/format";
import { downloadIcs } from "./BookingWizard";
import { useLumina, useLuminaCopy } from "./LuminaContext";
import SlotPicker from "./SlotPicker";
import { CalendarIcon, DownloadIcon, InfoIcon, PinIcon, SearchIcon, ServiceGlyph, UserIcon } from "./icons";
import { Container, StatusBadge, btn, card, field } from "./ui";

const base = LUMINA_BRAND.basePath;

function BookingCard({ booking }: { booking: Appointment }) {
  const { t, pick, lang } = useLuminaCopy();
  const { getService, getDoctor, reschedule, setStatus, showToast, today } = useLumina();
  const [mode, setMode] = useState<"view" | "reschedule" | "cancel">("view");
  const [date, setDate] = useState(booking.date);
  const [time, setTime] = useState("");
  const [doctorId, setDoctorId] = useState(booking.doctorId);
  const service = getService(booking.serviceId);
  const doctor = getDoctor(booking.doctorId);
  const branch = branches.find((b) => b.id === booking.branchId)!;
  const editable = booking.status === "confirmed" && booking.date >= today;

  if (!service || !doctor) return null;

  return (
    <article className={`${card} overflow-hidden`} data-testid="booking-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-lumina-line bg-lumina-bg/60 px-5 py-4">
        <div>
          <p className="text-xs text-lumina-muted">{t.common.code}</p>
          <p className="text-lg font-bold tracking-wide text-lumina-ink" dir="ltr">
            {booking.code}
          </p>
        </div>
        <StatusBadge status={booking.status} />
      </div>
      <dl className="grid gap-4 p-5 text-sm sm:grid-cols-2">
        <Row icon={<ServiceGlyph icon={service.icon} className="h-4 w-4" />} label={t.common.service}>
          {pick(service.name)} · {formatDuration(service.duration, lang)}
        </Row>
        <Row icon={<UserIcon className="h-4 w-4" />} label={t.common.doctor}>
          {pick(doctor.name)}
        </Row>
        <Row icon={<CalendarIcon className="h-4 w-4" />} label={t.common.date}>
          {formatDate(booking.date, lang, { weekday: "long", day: "numeric", month: "long" })} ·{" "}
          <span>{formatTime(booking.start, lang)}</span>
        </Row>
        <Row icon={<PinIcon className="h-4 w-4" />} label={t.common.branch}>
          {pick(branch.name)}
        </Row>
      </dl>

      {mode === "view" && (
        <div className="flex flex-wrap gap-3 border-t border-lumina-line p-5">
          {editable ? (
            <>
              <button
                type="button"
                className={btn.teal}
                onClick={() => {
                  setDate(booking.date);
                  setTime("");
                  setMode("reschedule");
                }}
              >
                <CalendarIcon className="h-4 w-4" />
                {t.myBooking.reschedule}
              </button>
              <button type="button" className={btn.danger} onClick={() => setMode("cancel")}>
                {t.myBooking.cancel}
              </button>
              <button
                type="button"
                className={btn.ghost}
                onClick={() =>
                  downloadIcs(booking, t.book.icsTitle(pick(LUMINA_BRAND.name)), `${pick(branch.name)} — ${pick(branch.area)}`, t.book.icsNote)
                }
              >
                <DownloadIcon className="h-4 w-4" />
                {t.book.addToCalendar}
              </button>
            </>
          ) : (
            <p className="text-sm text-lumina-muted">{t.myBooking.locked}</p>
          )}
        </div>
      )}

      {mode === "cancel" && (
        <div className="border-t border-lumina-line bg-[#FBEDEA]/60 p-5" role="alertdialog" aria-labelledby={`cancel-${booking.id}`}>
          <p id={`cancel-${booking.id}`} className="font-semibold text-[#7E2A21]">
            {t.myBooking.cancelConfirm}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              className="inline-flex items-center rounded-full bg-[#A3352A] px-5 py-2.5 text-[15px] font-semibold text-white hover:bg-[#862A21]"
              onClick={() => {
                setStatus(booking.id, "cancelled");
                setMode("view");
                showToast(t.myBooking.cancelledToast);
              }}
            >
              {t.myBooking.cancelYes}
            </button>
            <button type="button" className={btn.outline} onClick={() => setMode("view")}>
              {t.myBooking.keep}
            </button>
          </div>
        </div>
      )}

      {mode === "reschedule" && (
        <div className="border-t border-lumina-line p-5">
          <SlotPicker
            idPrefix={`resched-${booking.id}`}
            query={{ service, branchId: booking.branchId, doctorId: booking.doctorId, ignoreId: booking.id }}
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
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              className={btn.primary}
              disabled={!time}
              onClick={() => {
                reschedule(booking.id, { date, start: time, doctorId });
                setMode("view");
                showToast(t.myBooking.rescheduled);
              }}
            >
              {t.myBooking.saveNew}
            </button>
            <button type="button" className={btn.ghost} onClick={() => setMode("view")}>
              {t.admin.cancel}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-lumina-mint text-lumina-teal">{icon}</span>
      <div>
        <dt className="text-xs text-lumina-muted">{label}</dt>
        <dd className="mt-0.5 font-medium text-lumina-ink">{children}</dd>
      </div>
    </div>
  );
}

function Lookup() {
  const { t, pick, lang } = useLuminaCopy();
  const { visitorBookings, findByCode, getService } = useLumina();
  const params = useSearchParams();
  const [input, setInput] = useState(params.get("code") ?? "");
  const [code, setCode] = useState(params.get("code") ?? "");
  const found = code ? findByCode(code) : undefined;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setCode(input.trim());
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-6">
        <form onSubmit={submit} className={`${card} flex flex-col gap-3 p-5 sm:flex-row sm:items-end`}>
          <label className="block flex-1">
            <span className="mb-1.5 block text-sm font-medium text-lumina-ink">{t.myBooking.codeLabel}</span>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`${LUMINA_BRAND.codePrefix}-1234`}
              dir="ltr"
              autoComplete="off"
              className={`${field} uppercase rtl:text-right`}
            />
          </label>
          <button type="submit" className={btn.teal}>
            <SearchIcon className="h-4 w-4" />
            {t.myBooking.find}
          </button>
        </form>
        {code && !found && (
          <p role="status" className="flex items-start gap-2 rounded-xl bg-[#FFF2D9] px-4 py-3 text-sm text-[#8A5A0F]">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
            {t.myBooking.notFound}
          </p>
        )}
        {found && <BookingCard key={`${found.id}-${found.date}-${found.start}-${found.status}`} booking={found} />}
        <p className="flex items-start gap-2 text-xs leading-relaxed text-lumina-muted">
          <InfoIcon className="mt-px h-3.5 w-3.5 shrink-0" />
          {t.demo.sessionOnly}
        </p>
      </div>

      <aside>
        <div className={`${card} p-5`}>
          <h2 className="text-base font-semibold text-lumina-ink">{t.myBooking.yourBookings}</h2>
          {visitorBookings.length ? (
            <ul className="mt-4 space-y-2">
              {[...visitorBookings].reverse().map((b) => {
                const s = getService(b.serviceId);
                return (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setInput(b.code ?? "");
                        setCode(b.code ?? "");
                      }}
                      className={`w-full rounded-xl border px-3 py-2.5 text-start text-sm transition ${
                        found?.id === b.id ? "border-lumina-teal bg-lumina-mint/40" : "border-lumina-line hover:border-lumina-teal/50"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-lumina-ink" dir="ltr">
                          {b.code}
                        </span>
                        <StatusBadge status={b.status} />
                      </span>
                      <span className="mt-1 block text-xs text-lumina-muted">
                        {s ? pick(s.name) : ""} · {formatDate(b.date, lang, { day: "numeric", month: "short" })} ·{" "}
                        <span>{formatTime(b.start, lang)}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="mt-3 text-sm text-lumina-muted">
              <p>{t.myBooking.noneYet}</p>
              <Link href={`${base}/book`} className={`${btn.primary} mt-4 w-full !py-2.5`}>
                {t.common.bookNow}
              </Link>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

export default function MyBooking() {
  const { t } = useLuminaCopy();
  const { ready } = useLumina();
  return (
    <Container className="py-10 sm:py-14">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-[1.85rem] font-bold leading-tight text-lumina-ink sm:text-[2.4rem]">{t.myBooking.title}</h1>
        <p className="mt-2 text-[15px] text-lumina-muted">{t.myBooking.lead}</p>
      </div>
      {ready ? <Lookup /> : <div className="h-40 animate-pulse rounded-2xl bg-lumina-line/50" />}
    </Container>
  );
}
