/**
 * Pure scheduling logic for the Lumina demo: dates, 30-minute slots, doctor
 * availability and the deterministic sample appointments. No React, no
 * browser storage, so it is easy to reason about and test.
 */
import {
  SLOT_MINUTES,
  samplePatients,
  type Appointment,
  type AppointmentStatus,
  type Branch,
  type BranchId,
  type Doctor,
  type Service,
} from "@/data/lumina";

/** How many days ahead visitors can book (today included). */
export const BOOKING_WINDOW_DAYS = 14;
/** Same-day bookings need at least this much notice. */
export const LEAD_MINUTES = 60;

/* ---------------------------- dates ---------------------------- */

const pad = (n: number) => String(n).padStart(2, "0");

/** Local calendar date as "YYYY-MM-DD" (not UTC). */
export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseISODate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (date: string, n: number) => {
  const d = parseISODate(date);
  d.setDate(d.getDate() + n);
  return toISODate(d);
};

export const weekday = (date: string) => parseISODate(date).getDay();

export const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export const fromMinutes = (mins: number) => `${pad(Math.floor(mins / 60))}:${pad(mins % 60)}`;

export const nowMinutes = (d: Date) => d.getHours() * 60 + d.getMinutes();

/** The days a visitor can pick from, starting today. */
export const bookingDays = (today: string, count = BOOKING_WINDOW_DAYS) =>
  Array.from({ length: count }, (_, i) => addDays(today, i));

export const isValidISODate = (s: unknown): s is string =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && toISODate(parseISODate(s)) === s;

export const isValidTime = (s: unknown): s is string =>
  typeof s === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

/* ------------------------- availability ------------------------- */

export const branchOpenOn = (branch: Branch | undefined, date: string) =>
  !!branch && !branch.closedDays.includes(weekday(date));

/** Active doctors at the branch who can provide the service. */
export const eligibleDoctors = (service: Service, branchId: BranchId, doctors: Doctor[]) =>
  doctors.filter((d) => d.active && d.branch === branchId && d.specialties.includes(service.specialty));

export const doctorWorksOn = (doctor: Doctor, date: string, branch: Branch | undefined) =>
  doctor.active && doctor.days.includes(weekday(date)) && branchOpenOn(branch, date);

const overlaps = (aStart: number, aLen: number, bStart: number, bLen: number) =>
  aStart < bStart + bLen && bStart < aStart + aLen;

export type SlotState = "free" | "taken" | "past";

export type Slot = {
  time: string;
  state: SlotState;
  /** The doctor the booking would go to (set when free). */
  doctorId?: string;
};

type SlotQuery = {
  service: Service;
  branch: Branch | undefined;
  /** A doctor id, or "any" for the first available doctor. */
  doctorId: string;
  date: string;
  doctors: Doctor[];
  appointments: Appointment[];
  /** Today's date and current time, so past slots can be disabled. */
  today: string;
  now: number;
  /** Ignore this appointment (when rescheduling it). */
  ignoreId?: string;
};

function doctorSlotStates(
  doctor: Doctor,
  { service, date, appointments, today, now, ignoreId }: SlotQuery,
): Map<string, SlotState> {
  const states = new Map<string, SlotState>();
  const booked = appointments.filter(
    (a) => a.doctorId === doctor.id && a.date === date && a.status !== "cancelled" && a.id !== ignoreId,
  );
  const end = toMinutes(doctor.end);
  for (let t = toMinutes(doctor.start); t + service.duration <= end; t += SLOT_MINUTES) {
    let state: SlotState = "free";
    if (date < today || (date === today && t < now + LEAD_MINUTES)) state = "past";
    else if (booked.some((a) => overlaps(t, service.duration, toMinutes(a.start), a.duration))) state = "taken";
    states.set(fromMinutes(t), state);
  }
  return states;
}

/**
 * Bookable times for a service on a day. With doctorId "any", a time is free
 * when at least one eligible doctor is free then, and the booking goes to the
 * first of them.
 */
export function slotsFor(q: SlotQuery): Slot[] {
  if (!q.branch || !branchOpenOn(q.branch, q.date) || !q.service.active) return [];
  const pool = eligibleDoctors(q.service, q.branch.id, q.doctors).filter(
    (d) => (q.doctorId === "any" || d.id === q.doctorId) && doctorWorksOn(d, q.date, q.branch),
  );
  const merged = new Map<string, Slot>();
  for (const doctor of pool) {
    for (const [time, state] of doctorSlotStates(doctor, q)) {
      const current = merged.get(time);
      if (!current) merged.set(time, { time, state, doctorId: state === "free" ? doctor.id : undefined });
      else if (current.state !== "free" && state === "free") merged.set(time, { time, state, doctorId: doctor.id });
    }
  }
  return [...merged.values()].sort((a, b) => toMinutes(a.time) - toMinutes(b.time));
}

export const freeCount = (slots: Slot[]) => slots.filter((s) => s.state === "free").length;

/* ----------------------- sample appointments ----------------------- */

/** Small, fast seeded PRNG (mulberry32) so sample data is stable per day. */
function rng(seedText: string) {
  let seed = 0;
  for (let i = 0; i < seedText.length; i++) seed = (Math.imul(31, seed) + seedText.charCodeAt(i)) | 0;
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * A believable, deterministic diary for the sample doctors: about half of
 * each doctor's slots are booked. The same day always produces the same
 * appointments, so the booking flow and the admin calendar agree.
 * Statuses for today follow the clock (earlier visits are done, the current
 * one has arrived, later ones are confirmed).
 */
export function sampleAppointments({
  today,
  now,
  days = BOOKING_WINDOW_DAYS,
  doctors,
  services,
  branches,
}: {
  today: string;
  now: number;
  days?: number;
  doctors: Doctor[];
  services: Service[];
  branches: Branch[];
}): Appointment[] {
  const result: Appointment[] = [];
  for (const date of bookingDays(today, days)) {
    for (const doctor of doctors) {
      const branch = branches.find((b) => b.id === doctor.branch);
      if (!doctorWorksOn(doctor, date, branch)) continue;
      const options = services.filter((s) => doctor.specialties.includes(s.specialty));
      if (!options.length) continue;
      const rand = rng(`${date}:${doctor.id}`);
      // Days further out are a little quieter.
      const fill = date === today ? 0.62 : Math.max(0.28, 0.55 - (parseISODate(date).getTime() - parseISODate(today).getTime()) / 86_400_000 / 40);
      const end = toMinutes(doctor.end);
      let t = toMinutes(doctor.start);
      while (t < end) {
        const service = options[Math.floor(rand() * options.length)];
        if (t + service.duration <= end && rand() < fill) {
          let status: AppointmentStatus = "confirmed";
          const roll = rand();
          if (date === today) {
            if (t + service.duration <= now) status = roll < 0.1 ? "no-show" : roll < 0.14 ? "cancelled" : "completed";
            else if (t <= now) status = "arrived";
            else if (roll < 0.06) status = "cancelled";
          } else if (roll < 0.06) {
            status = "cancelled";
          }
          result.push({
            id: `s-${date}-${doctor.id}-${fromMinutes(t)}`,
            serviceId: service.id,
            doctorId: doctor.id,
            branchId: doctor.branch,
            date,
            start: fromMinutes(t),
            duration: service.duration,
            status,
            source: "sample",
            patient: samplePatients[Math.floor(rand() * samplePatients.length)],
            firstVisit: rand() < 0.3,
          });
          t += service.duration;
        } else {
          t += SLOT_MINUTES;
        }
      }
    }
  }
  return result;
}

/* ------------------------- calendar export ------------------------- */

const icsText = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

/** A one-event .ics file in floating local time (no time zone). */
export function icsFor({
  appointment,
  title,
  location,
  description,
}: {
  appointment: Appointment;
  title: string;
  location: string;
  description: string;
}) {
  const stamp = (date: string, mins: number) => `${date.replace(/-/g, "")}T${fromMinutes(mins).replace(":", "")}00`;
  const start = toMinutes(appointment.start);
  const now = new Date();
  const dtstamp = `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}T${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}00Z`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Portfolio demo//Lumina Dental//EN",
    "BEGIN:VEVENT",
    `UID:${appointment.id}@demo.invalid`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${stamp(appointment.date, start)}`,
    `DTEND:${stamp(appointment.date, start + appointment.duration)}`,
    `SUMMARY:${icsText(title)}`,
    `LOCATION:${icsText(location)}`,
    `DESCRIPTION:${icsText(description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
