/**
 * Pure logic for the Sofra demo: opening hours (including closing after
 * midnight), prices, reservation slots and the seeded sample orders and
 * reservations. No React and no browser storage.
 */
import { seededRandom } from "@/components/demo-kit/session";
import {
  RESERVATION_DAYS,
  orderFlow,
  sampleNames,
  type Branch,
  type Dish,
  type Occasion,
  type Order,
  type OrderLine,
  type OrderStatus,
  type OrderType,
  type PaymentMethod,
  type Reservation,
  type ReservationStatus,
  type Seating,
} from "@/data/sofra";

/* ------------------------------ time ------------------------------ */

const pad = (n: number) => String(n).padStart(2, "0");
export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toLocalStamp = (d: Date) => `${toISODate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const parseISODate = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (date: string, n: number) => {
  const d = parseISODate(date);
  d.setDate(d.getDate() + n);
  return toISODate(d);
};
export const weekdayOf = (date: string) => parseISODate(date).getDay();
export const toMinutes = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
export const fromMinutes = (mins: number) => `${pad(Math.floor(mins / 60) % 24)}:${pad(mins % 60)}`;
export const isValidISODate = (s: unknown): s is string =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && toISODate(parseISODate(s)) === s;
export const isValidTime = (s: unknown): s is string => typeof s === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);

/** Absolute opening interval of a branch on a given date (ms timestamps), if it opens that day. */
function intervalOn(branch: Branch, date: string) {
  const hours = branch.week[weekdayOf(date)];
  if (!hours) return null;
  const base = parseISODate(date).getTime();
  const open = toMinutes(hours.open);
  let close = toMinutes(hours.close);
  if (close <= open) close += 24 * 60; // closes after midnight
  return { start: base + open * 60_000, end: base + close * 60_000 };
}

export type BranchStatus =
  | { open: true; closesAt: string }
  | { open: false; opensAt: string; opensOn: string };

/** Whether a branch is open at `now`, and when it next closes or opens. */
export function branchStatus(branch: Branch, now: Date): BranchStatus {
  const today = toISODate(now);
  const t = now.getTime();
  for (const date of [addDays(today, -1), today]) {
    const iv = intervalOn(branch, date);
    if (iv && t >= iv.start && t < iv.end) {
      return { open: true, closesAt: fromMinutes(Math.round((iv.end - parseISODate(date).getTime()) / 60_000) % (24 * 60)) };
    }
  }
  for (let k = 0; k <= 7; k++) {
    const date = addDays(today, k);
    const iv = intervalOn(branch, date);
    if (iv && iv.start > t) return { open: false, opensAt: branch.week[weekdayOf(date)]!.open, opensOn: date };
  }
  return { open: false, opensAt: "", opensOn: "" };
}

/** The current opening interval, or the most recent one that has ended. */
function latestInterval(branch: Branch, now: Date) {
  const today = toISODate(now);
  const t = now.getTime();
  for (const date of [today, addDays(today, -1), addDays(today, -2)]) {
    const iv = intervalOn(branch, date);
    if (iv && iv.start <= t) return { ...iv, end: Math.min(iv.end, t), ongoing: iv.end > t };
  }
  return null;
}

/* ----------------------------- prices ----------------------------- */

export function unitPrice(dish: Dish, sizeId: string | undefined, extraIds: string[]) {
  const size = dish.sizes?.find((s) => s.id === sizeId) ?? dish.sizes?.[0];
  const base = size ? size.price : dish.price;
  const extras = (dish.extras ?? []).filter((e) => extraIds.includes(e.id)).reduce((sum, e) => sum + e.price, 0);
  return base + extras;
}

/** A dish's price as shown on the menu (its first size, or its price). */
export const startingPrice = (dish: Dish) => dish.sizes?.[0]?.price ?? dish.price;

/** A line for an order record, with name/size/extra snapshots. */
export function orderLine(dish: Dish, sizeId: string | undefined, extraIds: string[], qty: number): OrderLine {
  const size = dish.sizes?.find((s) => s.id === sizeId) ?? dish.sizes?.[0];
  return {
    dishId: dish.id,
    name: dish.name,
    sizeId: size?.id,
    sizeLabel: size?.label,
    extras: (dish.extras ?? []).filter((e) => extraIds.includes(e.id)).map((e) => ({ id: e.id, label: e.label, price: e.price })),
    qty,
    unitPrice: unitPrice(dish, size?.id, extraIds),
  };
}

/* -------------------------- reservations -------------------------- */

/** Last table is offered 90 minutes before closing (and no later than 23:00). */
export function reservationTimes(branch: Branch, date: string) {
  const hours = branch.week[weekdayOf(date)];
  if (!hours) return [];
  const open = toMinutes(hours.open);
  let close = toMinutes(hours.close);
  if (close <= open) close += 24 * 60;
  const last = Math.min(close - 90, 23 * 60);
  const times: string[] = [];
  for (let t = Math.ceil(open / 30) * 30; t <= last; t += 30) times.push(fromMinutes(t));
  return times;
}

export const reservationDays = (today: string) => Array.from({ length: RESERVATION_DAYS }, (_, i) => addDays(today, i));

/** Tables still free at a branch for a date and time. */
export const tablesLeft = (branch: Branch, date: string, time: string, reservations: Reservation[]) =>
  branch.tablesPerSlot -
  reservations.filter((r) => r.branchId === branch.id && r.date === date && r.time === time && r.status !== "cancelled").length;

/* --------------------------- sample data --------------------------- */

const pick = <T,>(rand: () => number, list: T[]) => list[Math.floor(rand() * list.length)];

/**
 * A believable reservation book for the coming two weeks: busier in the
 * evening and towards the weekend (Thursday and Friday), stable per day.
 */
export function sampleReservations({ now, branches }: { now: Date; branches: Branch[] }): Reservation[] {
  const today = toISODate(now);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const out: Reservation[] = [];
  for (const date of reservationDays(today)) {
    const wd = weekdayOf(date);
    const weekend = wd === 4 || wd === 5;
    for (const branch of branches) {
      const rand = seededRandom(`${date}:${branch.id}:res`);
      for (const time of reservationTimes(branch, date)) {
        const m = toMinutes(time);
        const peak = m >= 19 * 60 && m <= 21 * 60 + 30;
        const p = (peak ? 0.55 : 0.18) + (weekend ? 0.2 : 0);
        for (let i = 0; i < branch.tablesPerSlot; i++) {
          if (rand() > p) continue;
          let status: ReservationStatus = "confirmed";
          const roll = rand();
          if (date === today && m + 120 <= nowMin) status = roll < 0.12 ? "no-show" : "completed";
          else if (date === today && m <= nowMin) status = "seated";
          else if (roll < 0.05) status = "cancelled";
          out.push({
            id: `sr-${date}-${branch.id}-${time}-${i}`,
            code: `RS-${1000 + Math.floor(rand() * 9000)}`,
            branchId: branch.id,
            date,
            time,
            guests: 2 + Math.floor(rand() * 6),
            seating: pick<Seating>(rand, ["any", "any", "indoor", "outdoor"]),
            occasion: pick<Occasion>(rand, ["none", "none", "none", "birthday", "family", "business"]),
            status,
            source: "sample",
            guest: pick(rand, sampleNames),
          });
        }
      }
    }
  }
  return out;
}

const PAYMENTS: PaymentMethod[] = ["cash", "cash", "card-on-delivery"];

/**
 * Orders for each branch's current (or most recent) opening, one every
 * 15–40 minutes. Statuses follow the clock while the branch is open.
 */
export function sampleOrders({ now, branches, dishes }: { now: Date; branches: Branch[]; dishes: Dish[] }): Order[] {
  const out: Order[] = [];
  const menu = dishes.filter((d) => d.available);
  for (const branch of branches) {
    const iv = latestInterval(branch, now);
    if (!iv) continue;
    const day = toISODate(new Date(iv.start));
    const rand = seededRandom(`${day}:${branch.id}:orders`);
    const times: number[] = [];
    for (let t = iv.start + 20 * 60_000; t <= iv.end; t += (15 + rand() * 25) * 60_000) times.push(t);
    for (const t of times.slice(-16)) {
      const placed = new Date(t);
      const type = pick<OrderType>(rand, ["delivery", "delivery", "pickup", "dine-in"]);
      const lines: OrderLine[] = [];
      const count = 1 + Math.floor(rand() * 3);
      for (let i = 0; i < count; i++) {
        const dish = pick(rand, menu);
        if (lines.some((l) => l.dishId === dish.id)) continue;
        const size = dish.sizes ? pick(rand, dish.sizes).id : undefined;
        lines.push(orderLine(dish, size, [], 1 + Math.floor(rand() * 2)));
      }
      const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0);
      const zone = type === "delivery" ? pick(rand, branch.zones) : undefined;
      const deliveryFee = zone?.fee ?? 0;
      const ageMin = (now.getTime() - t) / 60_000;
      const flow = orderFlow[type];
      let status: OrderStatus;
      if (rand() < 0.05) status = "cancelled";
      else if (!iv.ongoing || ageMin > 55) status = "completed";
      else if (ageMin < 6) status = flow[0];
      else if (ageMin < 22) status = flow[1];
      else status = flow[2];
      out.push({
        id: `so-${branch.id}-${t}`,
        code: `SF-${1000 + Math.floor(rand() * 9000)}`,
        type,
        branchId: branch.id,
        zoneId: zone?.id,
        table: type === "dine-in" ? 1 + Math.floor(rand() * 24) : undefined,
        lines,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        payment: type === "dine-in" ? "pay-at-table" : pick(rand, PAYMENTS),
        status,
        placedAt: toLocalStamp(placed),
        source: "sample",
        customer: type === "dine-in" ? undefined : pick(rand, sampleNames),
      });
    }
  }
  return out.sort((a, b) => b.placedAt.localeCompare(a.placedAt));
}
