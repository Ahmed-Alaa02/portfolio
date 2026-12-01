"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  LUMINA_BRAND,
  branches,
  specialties,
  type Appointment,
  type BranchId,
  type Service,
} from "@/data/lumina";
import { formatDate, formatDuration, formatEGP, formatTime } from "@/lib/format";
import { useLumina, useLuminaCopy } from "./LuminaContext";
import SlotPicker from "./SlotPicker";
import {
  ArrowIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  DownloadIcon,
  InfoIcon,
  PinIcon,
  ServiceGlyph,
  ShieldIcon,
  UserIcon,
  WarnIcon,
} from "./icons";
import { bookingDays, eligibleDoctors, icsFor, slotsFor } from "./schedule";
import { Container, Monogram, btn, card, field } from "./ui";

const base = LUMINA_BRAND.basePath;
const STEPS = 5;

/* ----------------------------- validation ----------------------------- */

/** Accepts Arabic-Indic digits, spaces, dashes and a +20 prefix. */
export function normalisePhone(raw: string) {
  const western = raw.replace(/[٠-٩۰-۹]/g, (c) => String((c.charCodeAt(0) & 0xf) % 10));
  let digits = western.replace(/[\s\-()]/g, "");
  if (digits.startsWith("+20")) digits = `0${digits.slice(3)}`;
  else if (digits.startsWith("0020")) digits = `0${digits.slice(4)}`;
  return digits;
}

export const validPhone = (raw: string) => /^01[0125]\d{8}$/.test(normalisePhone(raw));
export const validName = (raw: string) => /\p{L}.*\p{L}/u.test(raw.trim());

/* ------------------------------- helpers ------------------------------- */

export function downloadIcs(appointment: Appointment, title: string, location: string, description: string) {
  const ics = icsFor({ appointment, title, location, description });
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `${appointment.code ?? "appointment"}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Radio({
  checked,
  disabled,
  onSelect,
  children,
  name,
  value,
}: {
  checked: boolean;
  disabled?: boolean;
  onSelect: () => void;
  children: ReactNode;
  name: string;
  value: string;
}) {
  return (
    <label
      className={`relative flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
        checked
          ? "border-lumina-teal bg-lumina-mint/40 ring-1 ring-lumina-teal"
          : disabled
            ? "cursor-not-allowed border-dashed border-lumina-line bg-lumina-bg opacity-70"
            : "border-lumina-line bg-white hover:border-lumina-teal/50"
      }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        disabled={disabled}
        onChange={onSelect}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 peer-focus-visible:ring-2 peer-focus-visible:ring-lumina-teal/40 ${
          checked ? "border-lumina-teal bg-lumina-teal" : "border-lumina-line bg-white"
        }`}
      >
        {checked && <span className="h-2 w-2 rounded-full bg-white" />}
      </span>
      <span className="min-w-0 flex-1">{children}</span>
    </label>
  );
}

/* -------------------------------- wizard -------------------------------- */

type Draft = {
  serviceId: string;
  branchId: BranchId | "";
  doctorId: string;
  date: string;
  time: string;
  /** The doctor who is free at the chosen time (resolves "any"). */
  assignedDoctor: string;
};

function Wizard() {
  const { t, pick, lang } = useLuminaCopy();
  const lumina = useLumina();
  const { services, doctors, appointments, today, now, getService, getDoctor, book } = lumina;
  const params = useSearchParams();
  const router = useRouter();
  const topRef = useRef<HTMLDivElement>(null);

  /** The first day with a free time for this choice (or ""). */
  const firstFree = (s: Service, branchId: BranchId, doctorId: string) => {
    const branchObj = branches.find((b) => b.id === branchId);
    return (
      bookingDays(today).find((date) =>
        slotsFor({ service: s, branch: branchObj, doctorId, date, doctors, appointments, today, now }).some((x) => x.state === "free"),
      ) ?? ""
    );
  };

  const bookable = (s: Service) =>
    s.active && branches.some((b) => eligibleDoctors(s, b.id, doctors).length > 0);

  // Start from the URL (links from service, doctor and branch pages, and the
  // "next available" card). Invalid or stale values are simply ignored.
  const [draft, setDraft] = useState<Draft>(() => {
    const d: Draft = { serviceId: "", branchId: "", doctorId: "any", date: "", time: "", assignedDoctor: "" };
    const doctor = getDoctor(params.get("doctor") ?? "");
    if (doctor?.active) {
      d.doctorId = doctor.id;
      d.branchId = doctor.branch;
    }
    const branch = params.get("branch");
    if (!d.branchId && (branch === "tagamoa" || branch === "maadi")) d.branchId = branch;
    const service = getService(params.get("service") ?? "");
    if (service && bookable(service) && (!doctor || doctor.specialties.includes(service.specialty))) {
      d.serviceId = service.id;
      if (d.branchId && !eligibleDoctors(service, d.branchId, doctors).length) d.branchId = "";
      const date = params.get("date") ?? "";
      const time = params.get("time") ?? "";
      if (d.branchId && date && time) {
        const branchObj = branches.find((b) => b.id === d.branchId);
        const slot = slotsFor({ service, branch: branchObj, doctorId: d.doctorId, date, doctors, appointments, today, now }).find(
          (s) => s.time === time && s.state === "free",
        );
        if (slot?.doctorId) Object.assign(d, { date, time, assignedDoctor: slot.doctorId });
      }
      if (d.branchId && !d.date) d.date = firstFree(service, d.branchId, d.doctorId);
    }
    return d;
  });
  const [step, setStep] = useState(() =>
    !draft.serviceId ? 1 : !draft.branchId ? 2 : !draft.time ? 3 : 4,
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [firstVisit, setFirstVisit] = useState<boolean | null>(null);
  const [ack, setAck] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [done, setDone] = useState<Appointment | null>(null);

  const service = getService(draft.serviceId);
  const branch = branches.find((b) => b.id === draft.branchId);
  const chosenDoctor = draft.doctorId !== "any" ? getDoctor(draft.doctorId) : undefined;
  const assigned = getDoctor(draft.assignedDoctor);
  const presetDoctor = chosenDoctor && params.get("doctor") === chosenDoctor.id ? chosenDoctor : undefined;

  const scrollTop = () => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const go = (n: number) => {
    setNotice("");
    setStep(n);
    scrollTop();
  };


  const chooseService = (id: string) =>
    setDraft((d) => {
      const s = getService(id)!;
      const keepBranch = d.branchId && eligibleDoctors(s, d.branchId, doctors).length > 0;
      const keepDoctor = d.doctorId === "any" || getDoctor(d.doctorId)?.specialties.includes(s.specialty);
      return {
        serviceId: id,
        branchId: keepBranch ? d.branchId : "",
        doctorId: keepDoctor && keepBranch ? d.doctorId : "any",
        date: "",
        time: "",
        assignedDoctor: "",
      };
    });

  const chooseBranch = (id: BranchId) =>
    setDraft((d) => ({
      ...d,
      branchId: id,
      doctorId: getDoctor(d.doctorId)?.branch === id ? d.doctorId : "any",
      date: "",
      time: "",
      assignedDoctor: "",
    }));

  const chooseDoctor = (id: string) => setDraft((d) => ({ ...d, doctorId: id, date: "", time: "", assignedDoctor: "" }));

  const next = () => {
    if (step === 1 && service) go(2);
    else if (step === 2 && branch) {
      // Entering the time step: preselect the first day that has a free time.
      if (!draft.date) setDraft((d) => ({ ...d, date: firstFree(service!, branch.id, d.doctorId) }));
      go(3);
    } else if (step === 3 && draft.time) go(4);
  };

  const submitDetails = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!validName(name)) errs.name = t.book.errName;
    if (!validPhone(phone)) errs.phone = t.book.errPhone;
    if (!ack) errs.ack = t.book.errAck;
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`book-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    go(5);
  };

  const confirm = () => {
    if (!service || !branch) return;
    // Re-check the time: the admin preview (or another booking) may have
    // taken it since it was picked.
    const slot = slotsFor({
      service,
      branch,
      doctorId: draft.doctorId,
      date: draft.date,
      doctors,
      appointments,
      today,
      now,
    }).find((s) => s.time === draft.time && s.state === "free");
    if (!slot?.doctorId) {
      setDraft((d) => ({ ...d, time: "", assignedDoctor: "" }));
      setStep(3);
      setNotice(t.book.slotGone);
      scrollTop();
      return;
    }
    const appointment = book({
      serviceId: service.id,
      branchId: branch.id,
      doctorId: slot.doctorId,
      date: draft.date,
      start: draft.time,
      firstVisit: firstVisit === true,
    });
    // The name and phone were only needed to validate the form.
    setName("");
    setPhone("");
    setAck(false);
    setDone(appointment);
    scrollTop();
  };

  const restart = () => {
    setDone(null);
    setDraft({ serviceId: "", branchId: "", doctorId: "any", date: "", time: "", assignedDoctor: "" });
    setFirstVisit(null);
    setErrors({});
    setStep(1);
    router.replace(`${base}/book`, { scroll: false });
    scrollTop();
  };

  const prettyDate = (date: string) => formatDate(date, lang, { weekday: "long", day: "numeric", month: "long" });

  /* ------------------------------ done ------------------------------ */
  if (done) {
    const s = getService(done.serviceId)!;
    const doc = getDoctor(done.doctorId)!;
    const br = branches.find((b) => b.id === done.branchId)!;
    return (
      <div ref={topRef} className="mx-auto max-w-2xl scroll-mt-24">
        <div className={`${card} overflow-hidden`}>
          <div className="bg-lumina-teal px-6 py-8 text-center text-white">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-lumina-teal">
              <CheckIcon className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-2xl font-bold">{t.book.doneTitle}</h2>
            <p className="mt-2 text-sm text-white/85">{t.book.doneLead}</p>
            <p className="mt-5 text-xs text-white/70">{t.common.code}</p>
            <p className="mt-1 text-3xl font-bold tracking-wider" dir="ltr" data-testid="booking-code">
              {done.code}
            </p>
          </div>
          <dl className="grid gap-4 p-6 sm:grid-cols-2">
            <SummaryRow icon={<ServiceGlyph icon={s.icon} className="h-5 w-5" />} label={t.common.service} value={pick(s.name)} />
            <SummaryRow icon={<UserIcon className="h-5 w-5" />} label={t.common.doctor} value={pick(doc.name)} />
            <SummaryRow
              icon={<CalendarIcon className="h-5 w-5" />}
              label={t.common.date}
              value={
                <>
                  {prettyDate(done.date)} · <span>{formatTime(done.start, lang)}</span>
                </>
              }
            />
            <SummaryRow icon={<PinIcon className="h-5 w-5" />} label={t.common.branch} value={pick(br.name)} />
          </dl>
          <div className="space-y-2 border-t border-lumina-line bg-lumina-bg/60 px-6 py-4 text-sm text-lumina-muted">
            <p className="flex items-start gap-2">
              <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-lumina-teal" />
              {t.book.doneDiscarded}
            </p>
            <p className="flex items-start gap-2">
              <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-lumina-teal" />
              {t.demo.sessionOnly}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 border-t border-lumina-line p-6">
            <button
              type="button"
              className={btn.teal}
              onClick={() =>
                downloadIcs(done, t.book.icsTitle(pick(LUMINA_BRAND.name)), `${pick(br.name)} — ${pick(br.area)}`, t.book.icsNote)
              }
            >
              <DownloadIcon className="h-4 w-4" />
              {t.book.addToCalendar}
            </button>
            <Link href={`${base}/my-booking?code=${done.code}`} className={btn.outline}>
              {t.book.manage}
            </Link>
            <Link href={`${base}/admin?tab=appointments`} className={btn.ghost}>
              {t.book.seeInAdmin}
              <ArrowIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <div className="mt-6 text-center">
          <button type="button" onClick={restart} className={btn.ghost}>
            {t.book.another}
          </button>
        </div>
      </div>
    );
  }

  /* ------------------------------ steps ------------------------------ */
  const serviceOptions = services.filter(
    (s) => bookable(s) && (!presetDoctor || presetDoctor.specialties.includes(s.specialty)),
  );
  const canNext = (step === 1 && !!service) || (step === 2 && !!branch) || (step === 3 && !!draft.time);

  return (
    <div ref={topRef} className="grid scroll-mt-24 gap-8 lg:grid-cols-[1fr_20rem]">
      <div className="min-w-0">
        {/* progress */}
        <ol className="mb-6 flex items-center gap-1.5" aria-label={t.book.stepOf(step, STEPS)}>
          {t.book.steps.map((label, i) => {
            const n = i + 1;
            const state = n < step ? "done" : n === step ? "current" : "todo";
            return (
              <li key={label} className="flex min-w-0 flex-1 flex-col gap-1.5" aria-current={state === "current" ? "step" : undefined}>
                <span
                  className={`h-1.5 rounded-full ${
                    state === "todo" ? "bg-lumina-line" : state === "current" ? "bg-lumina-coral" : "bg-lumina-teal"
                  }`}
                />
                <button
                  type="button"
                  disabled={state !== "done"}
                  onClick={() => go(n)}
                  className={`truncate text-start text-[11px] sm:text-xs ${
                    state === "current" ? "font-semibold text-lumina-ink" : state === "done" ? "text-lumina-teal hover:underline" : "text-lumina-muted"
                  }`}
                >
                  {label}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mb-2 text-xs font-medium text-lumina-muted">{t.book.stepOf(step, STEPS)}</p>

        {notice && (
          <p role="alert" className="mb-4 flex items-center gap-2 rounded-xl bg-[#FBEDEA] px-4 py-3 text-sm font-medium text-[#A3352A]">
            <WarnIcon className="h-4 w-4 shrink-0" />
            {notice}
          </p>
        )}

        {step === 1 && (
          <section aria-labelledby="step-title">
            <h2 id="step-title" className="text-xl font-bold text-lumina-ink sm:text-2xl">
              {t.book.chooseService}
            </h2>
            {presetDoctor && (
              <p className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-lumina-mint/60 px-4 py-3 text-sm text-lumina-teal-dark">
                <Monogram doctor={presetDoctor} size="sm" />
                {t.doctors.bookWith(pick(presetDoctor.name))}
              </p>
            )}
            <div className="mt-5 space-y-6">
              {specialties
                .filter((sp) => serviceOptions.some((s) => s.specialty === sp.id))
                .map((sp) => (
                  <fieldset key={sp.id}>
                    <legend className="mb-2.5 text-sm font-semibold text-lumina-muted">{pick(sp.name)}</legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {serviceOptions
                        .filter((s) => s.specialty === sp.id)
                        .map((s) => (
                          <Radio key={s.id} name="service" value={s.id} checked={draft.serviceId === s.id} onSelect={() => chooseService(s.id)}>
                            <span className="flex items-start justify-between gap-3">
                              <span className="font-semibold text-lumina-ink">{pick(s.name)}</span>
                              <ServiceGlyph icon={s.icon} className="h-5 w-5 shrink-0 text-lumina-teal" />
                            </span>
                            <span className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-lumina-muted">
                              <span>
                                {t.common.from} {formatEGP(s.priceFrom, lang)}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <ClockIcon className="h-3.5 w-3.5" />
                                {formatDuration(s.duration, lang)}
                              </span>
                            </span>
                          </Radio>
                        ))}
                    </div>
                  </fieldset>
                ))}
            </div>
          </section>
        )}

        {step === 2 && service && (
          <section aria-labelledby="step-title">
            <h2 id="step-title" className="text-xl font-bold text-lumina-ink sm:text-2xl">
              {t.book.chooseBranch}
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {branches.map((b) => {
                const available = eligibleDoctors(service, b.id, doctors).length > 0 && (!presetDoctor || presetDoctor.branch === b.id);
                return (
                  <Radio key={b.id} name="branch" value={b.id} checked={draft.branchId === b.id} disabled={!available} onSelect={() => chooseBranch(b.id)}>
                    <span className="block font-semibold text-lumina-ink">{pick(b.name)}</span>
                    <span className="mt-1 block text-xs text-lumina-muted">{available ? pick(b.area) : t.book.branchUnavailable}</span>
                  </Radio>
                );
              })}
            </div>
            {branch && (
              <>
                <h2 className="mt-8 text-lg font-bold text-lumina-ink">{t.book.chooseDoctor}</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <Radio name="doctor" value="any" checked={draft.doctorId === "any"} onSelect={() => chooseDoctor("any")}>
                    <span className="block font-semibold text-lumina-ink">{t.common.anyDoctor}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-lumina-muted">{t.common.anyDoctorHint}</span>
                  </Radio>
                  {eligibleDoctors(service, branch.id, doctors).map((d) => (
                    <Radio key={d.id} name="doctor" value={d.id} checked={draft.doctorId === d.id} onSelect={() => chooseDoctor(d.id)}>
                      <span className="flex items-center gap-3">
                        <Monogram doctor={d} size="sm" />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold text-lumina-ink">{pick(d.name)}</span>
                          <span className="block truncate text-xs text-lumina-muted">{pick(d.title)}</span>
                        </span>
                      </span>
                    </Radio>
                  ))}
                </div>
              </>
            )}
          </section>
        )}

        {step === 3 && service && branch && (
          <section aria-labelledby="step-title">
            <h2 id="step-title" className="mb-5 text-xl font-bold text-lumina-ink sm:text-2xl">
              {t.book.steps[2]}
            </h2>
            <SlotPicker
              query={{ service, branchId: branch.id, doctorId: draft.doctorId }}
              date={draft.date}
              time={draft.time}
              onDate={(date) => setDraft((d) => ({ ...d, date, time: "", assignedDoctor: "" }))}
              onTime={(time, doctorId) => setDraft((d) => ({ ...d, time, assignedDoctor: doctorId }))}
            />
          </section>
        )}

        {step === 4 && (
          <form onSubmit={submitDetails} noValidate aria-labelledby="step-title">
            <h2 id="step-title" className="text-xl font-bold text-lumina-ink sm:text-2xl">
              {t.book.detailsTitle}
            </h2>
            <div className="mt-4 rounded-2xl border border-[#F1D9A6] bg-[#FFF8EA] p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-[#7A4E0C]">
                <WarnIcon className="h-4 w-4" />
                {t.book.demoWarningTitle}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#7A4E0C]/90">{t.book.demoWarning}</p>
              <button
                type="button"
                className="mt-3 rounded-full border border-[#E3C27F] bg-white px-4 py-1.5 text-sm font-semibold text-[#7A4E0C] hover:bg-[#FFF2D9]"
                onClick={() => {
                  setName(t.book.sampleName);
                  setPhone("01000000000");
                  setErrors({});
                }}
              >
                {t.book.fillSample}
              </button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-lumina-ink">{t.book.name}</span>
                <input
                  id="book-name"
                  name="demo-name"
                  autoComplete="off"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.book.namePlaceholder}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "err-name" : undefined}
                  className={`${field} ${errors.name ? "border-[#C0392B]" : ""}`}
                />
                {errors.name && (
                  <span id="err-name" className="mt-1.5 block text-xs text-[#A3352A]">
                    {errors.name}
                  </span>
                )}
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-lumina-ink">{t.book.phone}</span>
                <input
                  id="book-phone"
                  name="demo-phone"
                  type="tel"
                  inputMode="tel"
                  dir="ltr"
                  autoComplete="off"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.book.phonePlaceholder}
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? "err-phone" : undefined}
                  className={`${field} text-start rtl:text-right ${errors.phone ? "border-[#C0392B]" : ""}`}
                />
                {errors.phone && (
                  <span id="err-phone" className="mt-1.5 block text-xs text-[#A3352A]">
                    {errors.phone}
                  </span>
                )}
              </label>
            </div>
            <fieldset className="mt-5">
              <legend className="mb-2 text-sm font-medium text-lumina-ink">{t.book.firstVisitQ}</legend>
              <div className="flex gap-3">
                {[
                  { v: true, label: t.book.yes },
                  { v: false, label: t.book.no },
                ].map((o) => (
                  <label
                    key={o.label}
                    className={`cursor-pointer rounded-full border px-5 py-2 text-sm font-medium transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-lumina-teal/40 ${
                      firstVisit === o.v ? "border-lumina-teal bg-lumina-teal text-white" : "border-lumina-line bg-white text-lumina-ink"
                    }`}
                  >
                    <input type="radio" name="first-visit" className="sr-only" checked={firstVisit === o.v} onChange={() => setFirstVisit(o.v)} />
                    {o.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-2xl border border-lumina-line bg-white p-4">
              <input
                id="book-ack"
                type="checkbox"
                checked={ack}
                onChange={(e) => setAck(e.target.checked)}
                aria-invalid={!!errors.ack}
                aria-describedby={errors.ack ? "err-ack" : undefined}
                className="mt-0.5 h-5 w-5 shrink-0 accent-[#0E5E6F]"
              />
              <span className="text-sm leading-relaxed text-lumina-ink">
                {t.book.ack}
                {errors.ack && (
                  <span id="err-ack" className="mt-1 block text-xs text-[#A3352A]">
                    {errors.ack}
                  </span>
                )}
              </span>
            </label>
            <div className="mt-8 flex items-center justify-between gap-3">
              <button type="button" className={btn.ghost} onClick={() => go(3)}>
                {t.common.back}
              </button>
              <button type="submit" className={btn.teal}>
                {t.common.next}
                <ArrowIcon className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}

        {step === 5 && service && branch && assigned && (
          <section aria-labelledby="step-title">
            <h2 id="step-title" className="text-xl font-bold text-lumina-ink sm:text-2xl">
              {t.book.reviewTitle}
            </h2>
            <dl className={`${card} mt-5 grid gap-5 p-5 sm:grid-cols-2`}>
              <SummaryRow icon={<ServiceGlyph icon={service.icon} className="h-5 w-5" />} label={t.common.service} value={pick(service.name)} />
              <SummaryRow icon={<UserIcon className="h-5 w-5" />} label={t.common.doctor} value={pick(assigned.name)} />
              <SummaryRow
                icon={<CalendarIcon className="h-5 w-5" />}
                label={t.common.date}
                value={
                  <>
                    {prettyDate(draft.date)} · <span>{formatTime(draft.time, lang)}</span>
                  </>
                }
              />
              <SummaryRow icon={<PinIcon className="h-5 w-5" />} label={t.common.branch} value={pick(branch.name)} />
              <SummaryRow
                icon={<ClockIcon className="h-5 w-5" />}
                label={t.common.minutes}
                value={formatDuration(service.duration, lang)}
              />
              <SummaryRow
                icon={<span className="text-sm font-bold">EGP</span>}
                label={t.book.estimated}
                value={`${t.common.from} ${formatEGP(service.priceFrom, lang)}`}
              />
            </dl>
            <p className="mt-4 flex items-start gap-2 text-sm text-lumina-muted">
              <ShieldIcon className="mt-0.5 h-4 w-4 shrink-0 text-lumina-teal" />
              {t.book.reviewNote}
            </p>
            <div className="mt-8 flex flex-col-reverse items-stretch justify-between gap-3 sm:flex-row sm:items-center">
              <button type="button" className={btn.ghost} onClick={() => go(4)}>
                {t.common.back}
              </button>
              <button type="button" className={btn.primary} onClick={confirm}>
                <CheckIcon className="h-4 w-4" />
                {t.book.confirm}
              </button>
            </div>
          </section>
        )}

        {step <= 3 && (
          <div className="sticky bottom-0 z-10 -mx-4 mt-8 flex items-center justify-between gap-3 border-t border-lumina-line bg-lumina-bg/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
            {step > 1 ? (
              <button type="button" className={btn.ghost} onClick={() => go(step - 1)}>
                {t.common.back}
              </button>
            ) : (
              <span />
            )}
            <button type="button" className={btn.teal} disabled={!canNext} onClick={next}>
              {t.common.next}
              <ArrowIcon className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* summary */}
      <aside className="hidden lg:block">
        <div className={`${card} sticky top-24 p-5`}>
          <h2 className="text-base font-semibold text-lumina-ink">{t.book.summary}</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <SideRow label={t.common.service} value={service ? pick(service.name) : ""} empty={t.book.notChosen} />
            <SideRow label={t.common.branch} value={branch ? pick(branch.name) : ""} empty={t.book.notChosen} />
            <SideRow
              label={t.common.doctor}
              value={assigned ? pick(assigned.name) : chosenDoctor ? pick(chosenDoctor.name) : branch ? t.common.anyDoctor : ""}
              empty={t.book.notChosen}
            />
            <SideRow
              label={t.common.date}
              value={
                draft.time ? (
                  <>
                    {prettyDate(draft.date)} · <span>{formatTime(draft.time, lang)}</span>
                  </>
                ) : (
                  ""
                )
              }
              empty={t.book.notChosen}
            />
          </dl>
          {service && (
            <div className="mt-5 flex items-end justify-between border-t border-lumina-line pt-4">
              <span className="text-xs text-lumina-muted">{t.book.estimated}</span>
              <span className="text-lg font-bold text-lumina-ink">
                <span className="me-1 text-xs font-normal text-lumina-muted">{t.common.from}</span>
                {formatEGP(service.priceFrom, lang)}
              </span>
            </div>
          )}
          <p className="mt-4 rounded-xl bg-lumina-bg p-3 text-xs leading-relaxed text-lumina-muted">{t.demo.sessionOnly}</p>
        </div>
      </aside>
    </div>
  );
}

function SummaryRow({ icon, label, value }: { icon: ReactNode; label: string; value: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-lumina-mint text-lumina-teal">{icon}</span>
      <div className="min-w-0">
        <dt className="text-xs text-lumina-muted">{label}</dt>
        <dd className="mt-0.5 font-semibold text-lumina-ink">{value}</dd>
      </div>
    </div>
  );
}

function SideRow({ label, value, empty }: { label: string; value: ReactNode; empty: string }) {
  return (
    <div>
      <dt className="text-xs text-lumina-muted">{label}</dt>
      <dd className={`mt-0.5 ${value ? "font-medium text-lumina-ink" : "text-lumina-muted/70"}`}>{value || empty}</dd>
    </div>
  );
}

export default function BookingWizard() {
  const { t } = useLuminaCopy();
  const { ready } = useLumina();
  return (
    <Container className="py-10 sm:py-14">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-[1.85rem] font-bold leading-tight text-lumina-ink sm:text-[2.4rem]">{t.book.title}</h1>
        <p className="mt-2 text-[15px] text-lumina-muted">{t.book.lead}</p>
      </div>
      {ready ? (
        <Wizard />
      ) : (
        <div className="space-y-3" aria-busy="true" aria-label={t.common.loading}>
          <div className="h-3 w-full animate-pulse rounded-full bg-lumina-line/70" />
          <div className="h-24 animate-pulse rounded-2xl bg-lumina-line/50" />
          <div className="h-24 animate-pulse rounded-2xl bg-lumina-line/50" />
        </div>
      )}
    </Container>
  );
}
