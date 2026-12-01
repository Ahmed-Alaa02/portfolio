"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLanguageState } from "@/context/LanguageState";
import { luminaCopy } from "@/locales/lumina";
import {
  APPOINTMENT_STATUSES,
  LUMINA_BRAND,
  branches,
  seedDoctors,
  seedServices,
  specialties,
  type Appointment,
  type AppointmentStatus,
  type Bi,
  type BranchId,
  type Doctor,
  type Service,
} from "@/data/lumina";
import { isValidISODate, isValidTime, nowMinutes, sampleAppointments, toISODate } from "./schedule";

/**
 * Front-end-only state for the clinic demo, shared by the site and the admin
 * preview through the demo's layout.
 *
 * What is kept in sessionStorage (cleared when the tab closes):
 * - the visitor's demo bookings: service, doctor, branch, date, time, status,
 *   booking code and a "first visit" yes/no. Never a name or phone number:
 *   the booking form validates those and then throws them away;
 * - status changes / reschedules made to sample appointments in the admin;
 * - catalog edits made in the admin (doctors, service prices and durations).
 *
 * Sample appointments are regenerated from a seeded generator, not stored.
 */

const BOOKINGS_KEY = "lumina-demo-bookings";
const CATALOG_KEY = "lumina-demo-catalog";

type Patch = Partial<Pick<Appointment, "date" | "start" | "doctorId" | "status">>;
type StoredBookings = { added: Appointment[]; patches: Record<string, Patch> };
type StoredCatalog = { services?: Service[]; doctors?: Doctor[] };

export type NewBooking = {
  serviceId: string;
  branchId: BranchId;
  doctorId: string;
  date: string;
  start: string;
  firstVisit: boolean;
};

type Toast = { id: number; message: string };

type LuminaContextValue = {
  /** False until browser storage and the clock have been read. */
  ready: boolean;
  today: string;
  now: number;
  services: Service[];
  doctors: Doctor[];
  appointments: Appointment[];
  visitorBookings: Appointment[];
  getService: (id: string) => Service | undefined;
  getDoctor: (id: string) => Doctor | undefined;
  book: (input: NewBooking) => Appointment;
  reschedule: (id: string, change: { date: string; start: string; doctorId: string }) => void;
  setStatus: (id: string, status: AppointmentStatus) => void;
  findByCode: (code: string) => Appointment | undefined;
  updateService: (id: string, patch: Partial<Pick<Service, "priceFrom" | "duration" | "active">>) => void;
  saveDoctor: (doctor: Doctor) => void;
  resetDemo: () => void;
  toast: Toast | null;
  showToast: (message: string) => void;
};

const LuminaContext = createContext<LuminaContextValue | null>(null);

const readSession = <T,>(key: string): T | null => {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};

const writeSession = (key: string, value: unknown) => {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {}
};

/** Accepts only the fields a visitor booking may contain. */
function cleanVisitorBooking(a: unknown): Appointment | null {
  if (!a || typeof a !== "object") return null;
  const v = a as Record<string, unknown>;
  if (
    typeof v.id !== "string" ||
    typeof v.code !== "string" ||
    typeof v.serviceId !== "string" ||
    typeof v.doctorId !== "string" ||
    (v.branchId !== "tagamoa" && v.branchId !== "maadi") ||
    !isValidISODate(v.date) ||
    !isValidTime(v.start) ||
    typeof v.duration !== "number" ||
    !APPOINTMENT_STATUSES.includes(v.status as AppointmentStatus)
  )
    return null;
  return {
    id: v.id,
    code: v.code,
    serviceId: v.serviceId,
    doctorId: v.doctorId,
    branchId: v.branchId,
    date: v.date,
    start: v.start,
    duration: v.duration,
    status: v.status as AppointmentStatus,
    source: "visitor",
    firstVisit: v.firstVisit === true,
  };
}

function cleanPatch(p: unknown): Patch | null {
  if (!p || typeof p !== "object") return null;
  const v = p as Record<string, unknown>;
  const out: Patch = {};
  if (isValidISODate(v.date)) out.date = v.date;
  if (isValidTime(v.start)) out.start = v.start;
  if (typeof v.doctorId === "string") out.doctorId = v.doctorId;
  if (APPOINTMENT_STATUSES.includes(v.status as AppointmentStatus)) out.status = v.status as AppointmentStatus;
  return out;
}

const isBi = (b: unknown): b is Bi =>
  !!b && typeof (b as Bi).ar === "string" && typeof (b as Bi).en === "string";

const validService = (s: unknown): s is Service => {
  const v = s as Service;
  return !!v && typeof v.id === "string" && isBi(v.name) && typeof v.duration === "number" && typeof v.priceFrom === "number" && typeof v.active === "boolean";
};

const validDoctor = (d: unknown): d is Doctor => {
  const v = d as Doctor;
  return (
    !!v && typeof v.id === "string" && isBi(v.name) && isBi(v.title) && Array.isArray(v.days) &&
    Array.isArray(v.specialties) && isValidTime(v.start) && isValidTime(v.end) && typeof v.active === "boolean"
  );
};

const randomCode = () => `${LUMINA_BRAND.codePrefix}-${Math.floor(1000 + Math.random() * 9000)}`;

export function LuminaProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [clock, setClock] = useState({ today: "", now: 0 });
  const [services, setServices] = useState<Service[]>(seedServices);
  const [doctors, setDoctors] = useState<Doctor[]>(seedDoctors);
  const [bookings, setBookings] = useState<StoredBookings>({ added: [], patches: {} });
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const catalogDirty = useRef(false);

  // Read the clock and restore session data after mount: doing it during
  // render would make server and client markup differ.
  useEffect(() => {
    const tick = () => {
      const d = new Date();
      setClock({ today: toISODate(d), now: nowMinutes(d) });
    };
    tick();
    const stored = readSession<StoredBookings>(BOOKINGS_KEY);
    if (stored) {
      const added = Array.isArray(stored.added)
        ? stored.added.map(cleanVisitorBooking).filter((a): a is Appointment => !!a)
        : [];
      const patches: Record<string, Patch> = {};
      if (stored.patches && typeof stored.patches === "object") {
        for (const [id, p] of Object.entries(stored.patches)) {
          const clean = cleanPatch(p);
          if (clean) patches[id] = clean;
        }
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from sessionStorage
      setBookings({ added, patches });
    }
    const catalog = readSession<StoredCatalog>(CATALOG_KEY);
    if (catalog) {
      if (Array.isArray(catalog.services) && catalog.services.length && catalog.services.every(validService)) {
        setServices(catalog.services);
        catalogDirty.current = true;
      }
      if (Array.isArray(catalog.doctors) && catalog.doctors.length && catalog.doctors.every(validDoctor)) {
        setDoctors(catalog.doctors);
        catalogDirty.current = true;
      }
    }
    setReady(true);
    const timer = setInterval(tick, 60_000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (ready) writeSession(BOOKINGS_KEY, bookings.added.length || Object.keys(bookings.patches).length ? bookings : null);
  }, [bookings, ready]);

  useEffect(() => {
    if (ready && catalogDirty.current) writeSession(CATALOG_KEY, { services, doctors });
  }, [services, doctors, ready]);

  const samples = useMemo(
    () =>
      clock.today
        ? sampleAppointments({
            today: clock.today,
            now: clock.now,
            doctors: seedDoctors,
            services: seedServices,
            branches,
          })
        : [],
    [clock.today, clock.now],
  );

  const appointments = useMemo(() => {
    const patched = samples.map((a) => (bookings.patches[a.id] ? { ...a, ...bookings.patches[a.id] } : a));
    return [...patched, ...bookings.added];
  }, [samples, bookings]);

  const getService = useCallback((id: string) => services.find((s) => s.id === id), [services]);
  const getDoctor = useCallback((id: string) => doctors.find((d) => d.id === id), [doctors]);

  const showToast = useCallback((message: string) => {
    clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message });
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);
  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const book = useCallback(
    (input: NewBooking) => {
      const service = services.find((s) => s.id === input.serviceId);
      const taken = new Set(bookings.added.map((a) => a.code));
      let code = randomCode();
      while (taken.has(code)) code = randomCode();
      const appointment: Appointment = {
        id: `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        code,
        serviceId: input.serviceId,
        doctorId: input.doctorId,
        branchId: input.branchId,
        date: input.date,
        start: input.start,
        duration: service?.duration ?? 30,
        status: "confirmed",
        source: "visitor",
        firstVisit: input.firstVisit,
      };
      setBookings((b) => ({ ...b, added: [...b.added, appointment] }));
      return appointment;
    },
    [services, bookings.added],
  );

  const patch = useCallback((id: string, change: Patch) => {
    setBookings((b) => {
      if (b.added.some((a) => a.id === id)) {
        return { ...b, added: b.added.map((a) => (a.id === id ? { ...a, ...change } : a)) };
      }
      return { ...b, patches: { ...b.patches, [id]: { ...b.patches[id], ...change } } };
    });
  }, []);

  const reschedule = useCallback(
    (id: string, change: { date: string; start: string; doctorId: string }) =>
      patch(id, { ...change, status: "confirmed" }),
    [patch],
  );

  const setStatus = useCallback((id: string, status: AppointmentStatus) => patch(id, { status }), [patch]);

  const findByCode = useCallback(
    (code: string) => {
      const digits = code.replace(/\D/g, "");
      if (!digits) return undefined;
      return bookings.added.find((a) => a.code === `${LUMINA_BRAND.codePrefix}-${digits}`);
    },
    [bookings.added],
  );

  const updateService = useCallback((id: string, change: Partial<Pick<Service, "priceFrom" | "duration" | "active">>) => {
    catalogDirty.current = true;
    setServices((list) => list.map((s) => (s.id === id ? { ...s, ...change } : s)));
  }, []);

  const saveDoctor = useCallback((doctor: Doctor) => {
    catalogDirty.current = true;
    setDoctors((list) =>
      list.some((d) => d.id === doctor.id) ? list.map((d) => (d.id === doctor.id ? doctor : d)) : [...list, doctor],
    );
  }, []);

  const resetDemo = useCallback(() => {
    catalogDirty.current = false;
    writeSession(CATALOG_KEY, null);
    writeSession(BOOKINGS_KEY, null);
    setServices(seedServices);
    setDoctors(seedDoctors);
    setBookings({ added: [], patches: {} });
  }, []);

  const value = useMemo<LuminaContextValue>(
    () => ({
      ready,
      today: clock.today,
      now: clock.now,
      services,
      doctors,
      appointments,
      visitorBookings: bookings.added,
      getService,
      getDoctor,
      book,
      reschedule,
      setStatus,
      findByCode,
      updateService,
      saveDoctor,
      resetDemo,
      toast,
      showToast,
    }),
    [ready, clock, services, doctors, appointments, bookings.added, getService, getDoctor, book, reschedule, setStatus, findByCode, updateService, saveDoctor, resetDemo, toast, showToast],
  );

  return <LuminaContext.Provider value={value}>{children}</LuminaContext.Provider>;
}

export function useLumina() {
  const ctx = useContext(LuminaContext);
  if (!ctx) throw new Error("useLumina must be used inside LuminaProvider");
  return ctx;
}

/** Copy, language and a picker for bilingual data. */
export function useLuminaCopy() {
  const { language, toggleLanguage } = useLanguageState();
  const pick = useCallback((b: Bi) => b[language], [language]);
  return { lang: language, t: luminaCopy[language], pick, toggleLanguage };
}

export { branches, specialties };
