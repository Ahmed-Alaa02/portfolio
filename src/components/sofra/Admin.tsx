"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ORDER_STATUSES,
  RESERVATION_STATUSES,
  SOFRA_BRAND,
  TAGS,
  occasionLabel,
  orderFlow,
  orderStatusLabel,
  orderTypeLabel,
  paymentLabel,
  reservationStatusLabel,
  seatingLabel,
  tagLabel,
  type Branch,
  type Category,
  type Dish,
  type Order,
  type OrderStatus,
  type OrderType,
  type ReservationStatus,
  type Tag,
} from "@/data/sofra";
import { formatDate, formatTime } from "@/lib/format";
import { useSofra, useSofraCopy } from "./SofraContext";
import { LanguageButton, Wordmark } from "./Chrome";
import { ArrowIcon, CloseIcon, EditIcon, InfoIcon, PlusIcon, QrIcon, ResetIcon, SearchIcon, StoreIcon, TruckIcon, WarnIcon } from "./icons";
import { reservationDays, startingPrice } from "./logic";
import { DishImage, OpenStatus, Price, Stepper, btn, field } from "./ui";

const base = SOFRA_BRAND.basePath;
type Tab = "orders" | "reservations" | "menu" | "branches";
const TABS: Tab[] = ["orders", "reservations", "menu", "branches"];

/* ------------------------------ primitives ------------------------------ */

function Switch({ checked, onChange, label, on, off }: { checked: boolean; onChange: (v: boolean) => void; label: string; on?: string; off?: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className="inline-flex items-center gap-2">
      <span className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${checked ? "bg-sofra-olive" : "bg-sofra-terracotta"}`}>
        <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${checked ? "translate-x-[1.375rem] rtl:-translate-x-[1.375rem]" : "translate-x-0.5 rtl:-translate-x-0.5"}`} />
      </span>
      {(on || off) && <span className={`text-xs font-bold ${checked ? "text-sofra-olive" : "text-sofra-terracotta-dark"}`}>{checked ? on : off}</span>}
    </button>
  );
}

function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const { t } = useSofraCopy();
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
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-[#14211a]/60 sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-modal-title"
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[92svh] w-full flex-col overflow-hidden rounded-t-3xl bg-sofra-paper shadow-2xl sm:rounded-3xl ${wide ? "max-w-2xl" : "max-w-lg"}`}
      >
        <div className="flex items-center justify-between border-b border-sofra-line px-5 py-4">
          <h2 id="admin-modal-title" className="text-lg font-bold">
            {title}
          </h2>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t.common.close} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-sofra-sand">
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

const statusTone: Record<OrderStatus, string> = {
  new: "bg-[#F6DDD3] text-sofra-terracotta-dark",
  preparing: "bg-sofra-saffron-soft text-[#6B4A0E]",
  ready: "bg-sofra-olive-soft text-sofra-olive",
  out: "bg-[#DDE8EE] text-[#244B5E]",
  completed: "bg-sofra-sand text-sofra-muted",
  cancelled: "bg-[#EFE3E0] text-[#7B3A2E] line-through",
};

const typeIcon: Record<OrderType, typeof StoreIcon> = { pickup: StoreIcon, delivery: TruckIcon, "dine-in": QrIcon };

const clock = (stamp: string, lang: "ar" | "en") => formatTime(stamp.slice(11, 16), lang);

/* -------------------------------- orders -------------------------------- */

function useOrderLabel() {
  const { t, pick } = useSofraCopy();
  return (o: Order) => (o.source === "visitor" ? t.admin.yourOrder : o.type === "dine-in" ? t.admin.table(o.table ?? 0) : o.customer ? pick(o.customer) : "—");
}

function OrderModal({ id, onClose }: { id: string; onClose: () => void }) {
  const { t, pick, lang } = useSofraCopy();
  const { orders, getBranch, setOrderStatus, showToast } = useSofra();
  const label = useOrderLabel();
  const o = orders.find((x) => x.id === id);
  if (!o) return null;
  const branch = getBranch(o.branchId);
  const zone = branch?.zones.find((z) => z.id === o.zoneId);
  const statuses = [...orderFlow[o.type], "cancelled" as const];
  return (
    <Modal title={`${t.admin.orderDetails} · ${o.code}`} onClose={onClose}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-bold">{label(o)}</p>
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${statusTone[o.status]}`}>{pick(orderStatusLabel[o.status])}</span>
      </div>
      {o.source === "visitor" && (
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-sofra-olive-soft px-3 py-2 text-xs text-sofra-olive">
          <InfoIcon className="mt-px h-3.5 w-3.5 shrink-0" />
          {t.admin.visitorNote}
        </p>
      )}
      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-sofra-sand/60 px-3 py-2">
          <dt className="text-xs text-sofra-muted">{t.admin.placedAt}</dt>
          <dd className="font-bold">{clock(o.placedAt, lang)}</dd>
        </div>
        <div className="rounded-xl bg-sofra-sand/60 px-3 py-2">
          <dt className="text-xs text-sofra-muted">{pick(orderTypeLabel[o.type])}</dt>
          <dd className="font-bold">{o.table ? t.admin.table(o.table) : zone ? pick(zone.name) : branch ? pick(branch.name) : ""}</dd>
        </div>
        <div className="col-span-2 rounded-xl bg-sofra-sand/60 px-3 py-2">
          <dt className="text-xs text-sofra-muted">{t.admin.payment}</dt>
          <dd className="font-bold">{pick(paymentLabel[o.payment])}</dd>
        </div>
      </dl>
      <ul className="mt-4 divide-y divide-sofra-line text-sm">
        {o.lines.map((l, i) => (
          <li key={i} className="flex justify-between gap-3 py-2">
            <span>
              {l.qty} × {pick(l.name)}
              {(l.sizeLabel || l.extras.length > 0) && (
                <span className="block text-xs text-sofra-muted">{[l.sizeLabel && pick(l.sizeLabel), ...l.extras.map((x) => `+ ${pick(x.label)}`)].filter(Boolean).join(" · ")}</span>
              )}
            </span>
            <Price amount={l.unitPrice * l.qty} />
          </li>
        ))}
      </ul>
      <div className="mt-2 space-y-1 border-t border-sofra-line pt-2 text-sm">
        {o.deliveryFee > 0 && (
          <p className="flex justify-between text-sofra-muted">
            <span>{t.basket.deliveryFee}</span>
            <Price amount={o.deliveryFee} />
          </p>
        )}
        <p className="flex justify-between font-bold">
          <span>{t.basket.total}</span>
          <Price amount={o.total} />
        </p>
      </div>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={t.admin.statusChanged}>
        {statuses.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={o.status === s}
            onClick={() => {
              setOrderStatus(o.id, s);
              showToast(`${t.admin.statusChanged}: ${pick(orderStatusLabel[s])}`);
            }}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-bold ${o.status === s ? `${statusTone[s]} border-transparent ring-2 ring-sofra-olive/30` : "border-sofra-line hover:bg-sofra-sand"}`}
          >
            {pick(orderStatusLabel[s])}
          </button>
        ))}
      </div>
    </Modal>
  );
}

function OrderCard({ o, onOpen }: { o: Order; onOpen: () => void }) {
  const { t, pick, lang } = useSofraCopy();
  const { setOrderStatus, showToast, getBranch } = useSofra();
  const label = useOrderLabel();
  const flow = orderFlow[o.type];
  const next = flow[flow.indexOf(o.status) + 1];
  const Icon = typeIcon[o.type];
  const items = o.lines.reduce((n, l) => n + l.qty, 0);
  return (
    <article
      data-order={o.id}
      data-code={o.code}
      data-status={o.status}
      className={`rounded-xl border bg-sofra-paper p-3 shadow-sm ${o.source === "visitor" ? "border-sofra-terracotta ring-2 ring-sofra-terracotta/25" : "border-sofra-line"}`}
    >
      <button type="button" onClick={onOpen} className="block w-full text-start">
        <span className="flex items-center justify-between gap-2 text-xs">
          <span className="font-bold text-sofra-ink" dir="ltr">
            {o.code}
          </span>
          <span className="text-sofra-muted">{clock(o.placedAt, lang)}</span>
        </span>
        <span className="mt-1.5 flex items-center gap-1.5 text-sm font-bold">
          <Icon className="h-4 w-4 shrink-0 text-sofra-terracotta" />
          <span className="truncate">{label(o)}</span>
        </span>
        <span className="mt-1 flex items-center justify-between text-xs text-sofra-muted">
          <span className="truncate">
            {t.common.items(items)} · {pick(getBranch(o.branchId)?.area ?? { ar: "", en: "" }).split(/[،,]/)[0]}
          </span>
          <Price amount={o.total} className="font-bold text-sofra-ink" />
        </span>
      </button>
      {next && (
        <button
          type="button"
          onClick={() => {
            setOrderStatus(o.id, next);
            showToast(`${o.code}: ${pick(orderStatusLabel[next])}`);
          }}
          className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-sofra-olive px-3 py-1.5 text-xs font-bold text-sofra-cream hover:bg-sofra-olive-2"
        >
          {t.admin.advance(pick(orderStatusLabel[next]))}
          <ArrowIcon className="h-3.5 w-3.5" />
        </button>
      )}
    </article>
  );
}

function OrdersTab() {
  const { t, pick, lang } = useSofraCopy();
  const { orders, branches, setOrderStatus, showToast } = useSofra();
  const label = useOrderLabel();
  const [branchId, setBranchId] = useState("all");
  const [type, setType] = useState<OrderType | "all">("all");
  // The dashboard renders after hydration, so the window size is known here.
  const [view, setView] = useState<"board" | "list">(() => (window.innerWidth < 768 ? "list" : "board"));
  const [openId, setOpenId] = useState<string | null>(null);
  const list = orders
    .filter((o) => (branchId === "all" || o.branchId === branchId) && (type === "all" || o.type === type))
    .sort((a, b) => (a.source !== b.source ? (a.source === "visitor" ? -1 : 1) : b.placedAt.localeCompare(a.placedAt)));
  const columns: { id: string; statuses: OrderStatus[] }[] = [
    { id: "new", statuses: ["new"] },
    { id: "preparing", statuses: ["preparing"] },
    { id: "ready", statuses: ["ready", "out"] },
    { id: "completed", statuses: ["completed"] },
  ];
  const colTitle = (s: OrderStatus[]) => s.map((x) => pick(orderStatusLabel[x])).join(" / ");

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <select aria-label={t.admin.allBranches} value={branchId} onChange={(e) => setBranchId(e.target.value)} className="rounded-lg border border-sofra-line bg-sofra-paper px-3 py-2 text-sm">
          <option value="all">{t.admin.allBranches}</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {pick(b.name)}
            </option>
          ))}
        </select>
        <select aria-label={t.admin.allTypes} value={type} onChange={(e) => setType(e.target.value as OrderType | "all")} className="rounded-lg border border-sofra-line bg-sofra-paper px-3 py-2 text-sm">
          <option value="all">{t.admin.allTypes}</option>
          {(["pickup", "delivery", "dine-in"] as const).map((x) => (
            <option key={x} value={x}>
              {pick(orderTypeLabel[x])}
            </option>
          ))}
        </select>
        <div className="ms-auto flex rounded-lg border border-sofra-line bg-sofra-paper p-0.5" role="group" aria-label={t.admin.board}>
          {(["board", "list"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)} className={`rounded-md px-3 py-1.5 text-sm font-bold ${view === v ? "bg-sofra-olive text-sofra-cream" : "text-sofra-ink"}`}>
              {t.admin[v]}
            </button>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-sofra-line py-12 text-center text-sofra-muted">{t.admin.noOrders}</p>
      ) : view === "board" ? (
        <div className="no-scrollbar -mx-4 mt-5 flex gap-4 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-4 lg:px-0" data-testid="orders-board">
          {columns.map((c) => {
            const items = list.filter((o) => c.statuses.includes(o.status));
            return (
              <section key={c.id} className="w-64 shrink-0 rounded-2xl bg-sofra-sand/60 p-3 lg:w-auto" data-column={c.id} aria-label={colTitle(c.statuses)}>
                <h3 className="mb-3 flex items-center justify-between text-sm font-bold">
                  {colTitle(c.statuses)}
                  <span className="rounded-full bg-sofra-paper px-2 py-0.5 text-xs">{items.length}</span>
                </h3>
                <div className="space-y-2.5">
                  {items.slice(0, c.id === "completed" ? 8 : 40).map((o) => (
                    <OrderCard key={o.id} o={o} onOpen={() => setOpenId(o.id)} />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-sofra-line overflow-hidden rounded-2xl border border-sofra-line bg-sofra-paper" data-testid="orders-list">
          {list.map((o) => {
            const Icon = typeIcon[o.type];
            return (
              <li key={o.id} data-order={o.id} data-code={o.code} className={`grid gap-2 px-4 py-3 sm:grid-cols-[6rem_1fr_auto_auto] sm:items-center ${o.source === "visitor" ? "bg-[#FBEDE6]" : ""}`}>
                <span className="text-sm">
                  <span className="block font-bold" dir="ltr">
                    {o.code}
                  </span>
                  <span className="text-xs text-sofra-muted">{clock(o.placedAt, lang)}</span>
                </span>
                <button type="button" onClick={() => setOpenId(o.id)} className="flex min-w-0 items-center gap-2 text-start text-sm font-bold hover:text-sofra-terracotta">
                  <Icon className="h-4 w-4 shrink-0 text-sofra-terracotta" />
                  <span className="truncate">{label(o)}</span>
                </button>
                <Price amount={o.total} className="text-sm font-bold" />
                <select
                  aria-label={`${t.admin.statusChanged}: ${o.code}`}
                  value={o.status}
                  onChange={(e) => {
                    setOrderStatus(o.id, e.target.value as OrderStatus);
                    showToast(`${o.code}: ${pick(orderStatusLabel[e.target.value as OrderStatus])}`);
                  }}
                  className={`rounded-full border-0 px-3 py-1.5 text-xs font-bold ${statusTone[o.status]} no-underline`}
                >
                  {ORDER_STATUSES.filter((s) => s === "cancelled" || orderFlow[o.type].includes(s)).map((s) => (
                    <option key={s} value={s}>
                      {pick(orderStatusLabel[s])}
                    </option>
                  ))}
                </select>
              </li>
            );
          })}
        </ul>
      )}
      {openId && <OrderModal id={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}

/* ----------------------------- reservations ----------------------------- */

function ReservationsTab() {
  const { t, pick, lang } = useSofraCopy();
  const { reservations, branches, today, setReservationStatus, showToast } = useSofra();
  const [day, setDay] = useState(() => {
    const visitor = reservations.find((r) => r.source === "visitor" && r.date >= today);
    return visitor?.date ?? today;
  });
  const [branchId, setBranchId] = useState("all");
  const list = reservations
    .filter((r) => r.date === day && (branchId === "all" || r.branchId === branchId))
    .sort((a, b) => a.time.localeCompare(b.time) || (a.source === "visitor" ? -1 : 1));
  const covers = list.filter((r) => r.status !== "cancelled").reduce((n, r) => n + r.guests, 0);
  const days = reservationDays(today).slice(0, 10);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <div role="radiogroup" aria-label={t.admin.day} className="no-scrollbar -mx-4 flex max-w-full gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {days.map((d) => {
            const n = reservations.filter((r) => r.date === d && r.status !== "cancelled" && (branchId === "all" || r.branchId === branchId)).length;
            return (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={day === d}
                data-date={d}
                onClick={() => setDay(d)}
                className={`shrink-0 rounded-lg border px-3 py-1.5 text-center text-xs ${day === d ? "border-sofra-olive bg-sofra-olive text-sofra-cream" : "border-sofra-line bg-sofra-paper"}`}
              >
                <span className="block font-bold">{d === today ? t.common.today : formatDate(d, lang, { weekday: "short", day: "numeric" })}</span>
                <span className="opacity-75">{n}</span>
              </button>
            );
          })}
        </div>
        <select aria-label={t.admin.allBranches} value={branchId} onChange={(e) => setBranchId(e.target.value)} className="rounded-lg border border-sofra-line bg-sofra-paper px-3 py-2 text-sm">
          <option value="all">{t.admin.allBranches}</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {pick(b.name)}
            </option>
          ))}
        </select>
      </div>
      <p className="mt-4 text-sm text-sofra-muted">
        {formatDate(day, lang, { weekday: "long", day: "numeric", month: "long" })} · {list.length} · {t.common.guests(covers)}
      </p>
      {list.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-sofra-line py-12 text-center text-sofra-muted">{t.admin.noReservations}</p>
      ) : (
        <ul className="mt-3 divide-y divide-sofra-line overflow-hidden rounded-2xl border border-sofra-line bg-sofra-paper" data-testid="reservations-list">
          {list.map((r) => (
            <li key={r.id} data-reservation={r.id} data-code={r.code} className={`grid gap-2 px-4 py-3 sm:grid-cols-[4.5rem_1fr_auto] sm:items-center ${r.source === "visitor" ? "bg-[#FBEDE6]" : ""}`}>
              <span className="text-lg font-bold">{formatTime(r.time, lang)}</span>
              <span className="min-w-0 text-sm">
                <span className="flex flex-wrap items-center gap-2 font-bold">
                  {r.source === "visitor" ? t.admin.yourReservation : r.guest ? pick(r.guest) : ""}
                  <span dir="ltr" className="rounded bg-sofra-sand px-1.5 text-[11px] font-normal text-sofra-muted">
                    {r.code}
                  </span>
                </span>
                <span className="text-xs text-sofra-muted">
                  {t.common.guests(r.guests)} · {pick(branches.find((b) => b.id === r.branchId)?.name ?? { ar: "", en: "" })} · {pick(seatingLabel[r.seating])}
                  {r.occasion !== "none" && ` · ${pick(occasionLabel[r.occasion])}`}
                </span>
              </span>
              <select
                aria-label={`${t.admin.statusChanged}: ${r.code}`}
                value={r.status}
                onChange={(e) => {
                  setReservationStatus(r.id, e.target.value as ReservationStatus);
                  showToast(`${r.code}: ${pick(reservationStatusLabel[e.target.value as ReservationStatus])}`);
                }}
                className="rounded-full border border-sofra-line bg-sofra-paper px-3 py-1.5 text-xs font-bold"
              >
                {RESERVATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {pick(reservationStatusLabel[s])}
                  </option>
                ))}
              </select>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* --------------------------------- menu --------------------------------- */

function DishForm({ dish, onClose }: { dish: Dish | null; onClose: () => void }) {
  const { t, pick } = useSofraCopy();
  const { categories, saveDish, showToast } = useSofra();
  const [draft, setDraft] = useState<Dish>(
    () =>
      dish ?? {
        id: `dish-${Date.now().toString(36)}`,
        category: categories[0].id,
        name: { ar: "", en: "" },
        description: { ar: "", en: "" },
        price: 100,
        tags: [],
        available: true,
      },
  );
  const [price, setPrice] = useState(String(startingPrice(draft)));
  const [error, setError] = useState("");
  const set = <K extends keyof Dish>(k: K, v: Dish[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const save = () => {
    if (!draft.name.ar.trim() || !draft.name.en.trim()) return setError(t.admin.errName);
    const p = Number(price);
    if (!/^\d{1,5}$/.test(price) || p < 1) return setError(t.admin.errPrice);
    const delta = p - startingPrice(draft);
    saveDish({ ...draft, name: { ar: draft.name.ar.trim(), en: draft.name.en.trim() }, price: p, sizes: draft.sizes?.map((s) => ({ ...s, price: Math.max(1, s.price + delta) })) });
    showToast(dish ? t.admin.saved : t.admin.dishAdded);
    onClose();
  };
  const text = (label: string, value: string, onChange: (v: string) => void, opts: { dir?: "ltr"; area?: boolean; id?: string } = {}) => (
    <label className="block">
      <span className="mb-1 block text-xs font-bold text-sofra-muted">{label}</span>
      {opts.area ? (
        <textarea value={value} dir={opts.dir} onChange={(e) => onChange(e.target.value)} rows={2} maxLength={160} className={`${field} !py-2`} />
      ) : (
        <input id={opts.id} value={value} dir={opts.dir} onChange={(e) => onChange(e.target.value)} maxLength={50} autoComplete="off" className={`${field} !py-2`} />
      )}
    </label>
  );
  return (
    <Modal title={dish ? t.admin.editDish : t.admin.addDish} onClose={onClose} wide>
      {!dish && (
        <p className="mb-4 flex items-start gap-2 rounded-xl bg-sofra-saffron-soft px-3 py-2 text-xs text-[#5B3F0B]">
          <InfoIcon className="mt-px h-3.5 w-3.5 shrink-0" />
          {t.admin.noPhotoNote}
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {text(t.admin.nameAr, draft.name.ar, (v) => set("name", { ...draft.name, ar: v }), { id: "dish-name-ar" })}
        {text(t.admin.nameEn, draft.name.en, (v) => set("name", { ...draft.name, en: v }), { dir: "ltr", id: "dish-name-en" })}
        {text(t.admin.descAr, draft.description.ar, (v) => set("description", { ...draft.description, ar: v }), { area: true })}
        {text(t.admin.descEn, draft.description.en, (v) => set("description", { ...draft.description, en: v }), { dir: "ltr", area: true })}
        <label className="block">
          <span className="mb-1 block text-xs font-bold text-sofra-muted">{t.admin.category}</span>
          <select value={draft.category} onChange={(e) => set("category", e.target.value)} className={`${field} !py-2`}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {pick(c.name)}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-xs font-bold text-sofra-muted">{t.admin.price}</span>
          <input id="dish-price" value={price} inputMode="numeric" dir="ltr" onChange={(e) => setPrice(e.target.value.replace(/\D/g, ""))} className={`${field} !py-2 rtl:text-right`} />
          {draft.sizes && <span className="mt-1 block text-[11px] text-sofra-muted">{t.admin.priceHint}</span>}
        </label>
      </div>
      <fieldset className="mt-4">
        <legend className="mb-2 text-sm font-bold">{t.admin.tags}</legend>
        <div className="flex flex-wrap gap-2">
          {TAGS.map((tag: Tag) => {
            const on = draft.tags.includes(tag);
            return (
              <label key={tag} className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sofra-terracotta/40 ${on ? "border-sofra-olive bg-sofra-olive text-sofra-cream" : "border-sofra-line"}`}>
                <input type="checkbox" className="sr-only" checked={on} onChange={() => set("tags", on ? draft.tags.filter((x) => x !== tag) : [...draft.tags, tag])} />
                {pick(tagLabel[tag])}
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-sofra-sand/60 px-4 py-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={!!draft.signature} onChange={(e) => set("signature", e.target.checked)} className="h-4 w-4 accent-[#22392C]" />
          {t.admin.signature}
        </label>
        <Switch checked={draft.available} onChange={(v) => set("available", v)} label={t.admin.available} on={t.admin.available} off={t.admin.soldOut} />
      </div>
      {error && (
        <p role="alert" className="mt-4 rounded-xl bg-[#F6DDD3] px-3 py-2 text-sm text-sofra-terracotta-dark">
          {error}
        </p>
      )}
      <div className="mt-5 flex gap-3">
        <button type="button" className={btn.olive} onClick={save}>
          {t.admin.save}
        </button>
        <button type="button" className={btn.ghost} onClick={onClose}>
          {t.admin.cancel}
        </button>
      </div>
    </Modal>
  );
}

function PriceCell({ dish }: { dish: Dish }) {
  const { t, pick } = useSofraCopy();
  const { setDishPrice, showToast } = useSofra();
  const [value, setValue] = useState(String(startingPrice(dish)));
  const dirty = Number(value) !== startingPrice(dish);
  const valid = /^\d{1,5}$/.test(value) && Number(value) > 0;
  return (
    <span className="flex items-center gap-1.5">
      <input
        aria-label={`${t.admin.price}: ${pick(dish.name)}`}
        value={value}
        inputMode="numeric"
        dir="ltr"
        onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
        className="w-20 rounded-lg border border-sofra-line bg-sofra-paper px-2 py-1.5 text-sm rtl:text-right"
      />
      {dirty && (
        <button
          type="button"
          disabled={!valid}
          onClick={() => {
            setDishPrice(dish.id, Number(value));
            showToast(t.admin.saved);
          }}
          className="rounded-lg bg-sofra-olive px-2.5 py-1.5 text-xs font-bold text-sofra-cream disabled:opacity-50"
        >
          {t.admin.save}
        </button>
      )}
    </span>
  );
}

function CategoryRow({ c, count }: { c: Category; count: number }) {
  const { t, pick } = useSofraCopy();
  const { saveCategory, showToast } = useSofra();
  return (
    <li className="flex flex-wrap items-center justify-between gap-3 px-4 py-3" data-category={c.id}>
      <span className="min-w-0">
        <span className="block font-bold">{pick(c.name)}</span>
        <span className="text-xs text-sofra-muted">{t.common.items(count)}</span>
      </span>
      <Switch
        checked={c.active}
        label={`${t.admin.categoryVisible}: ${pick(c.name)}`}
        on={t.admin.categoryVisible}
        off={t.admin.categoryHidden}
        onChange={(v) => {
          saveCategory({ ...c, active: v });
          showToast(t.admin.saved);
        }}
      />
    </li>
  );
}

function NewCategory() {
  const { t } = useSofraCopy();
  const { saveCategory, showToast } = useSofra();
  const [ar, setAr] = useState("");
  const [en, setEn] = useState("");
  const ok = ar.trim() && en.trim();
  return (
    <form
      className="flex flex-wrap items-end gap-2 border-t border-sofra-line px-4 py-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!ok) return;
        saveCategory({ id: `cat-${Date.now().toString(36)}`, name: { ar: ar.trim(), en: en.trim() }, blurb: { ar: "", en: "" }, active: true });
        setAr("");
        setEn("");
        showToast(t.admin.saved);
      }}
    >
      <label className="min-w-0 flex-1">
        <span className="mb-1 block text-[11px] text-sofra-muted">{t.admin.nameAr}</span>
        <input value={ar} onChange={(e) => setAr(e.target.value)} maxLength={30} className="w-full rounded-lg border border-sofra-line px-2.5 py-1.5 text-sm" />
      </label>
      <label className="min-w-0 flex-1">
        <span className="mb-1 block text-[11px] text-sofra-muted">{t.admin.nameEn}</span>
        <input value={en} dir="ltr" onChange={(e) => setEn(e.target.value)} maxLength={30} className="w-full rounded-lg border border-sofra-line px-2.5 py-1.5 text-sm" />
      </label>
      <button type="submit" disabled={!ok} className="inline-flex items-center gap-1 rounded-lg bg-sofra-olive px-3 py-2 text-xs font-bold text-sofra-cream disabled:opacity-50">
        <PlusIcon className="h-3.5 w-3.5" />
        {t.admin.addCategory}
      </button>
    </form>
  );
}

function MenuTab() {
  const { t, pick } = useSofraCopy();
  const { dishes, categories, setDishAvailable, showToast } = useSofra();
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [editing, setEditing] = useState<Dish | "new" | null>(null);
  const q = query.trim().toLowerCase();
  const shown = dishes.filter((d) => (cat === "all" || d.category === cat) && (!q || `${d.name.ar} ${d.name.en}`.toLowerCase().includes(q)));
  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
      <section className="self-start overflow-hidden rounded-2xl border border-sofra-line bg-sofra-paper">
        <h2 className="border-b border-sofra-line px-4 py-3 font-bold">{t.admin.categories}</h2>
        <ul className="divide-y divide-sofra-line">
          {categories.map((c) => (
            <CategoryRow key={c.id} c={c} count={dishes.filter((d) => d.category === c.id).length} />
          ))}
        </ul>
        <NewCategory />
      </section>
      <section className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">{t.admin.search}</span>
            <SearchIcon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sofra-muted" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.admin.search} className="w-full rounded-lg border border-sofra-line bg-sofra-paper py-2 pe-3 ps-9 text-sm" />
          </label>
          <select aria-label={t.admin.category} value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-lg border border-sofra-line bg-sofra-paper px-3 py-2 text-sm">
            <option value="all">{t.menu.all}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {pick(c.name)}
              </option>
            ))}
          </select>
          <button type="button" onClick={() => setEditing("new")} className={`${btn.olive} !px-4 !py-2 text-sm`}>
            <PlusIcon className="h-4 w-4" />
            {t.admin.addDish}
          </button>
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-xs text-sofra-muted">
          <InfoIcon className="mt-px h-3.5 w-3.5 shrink-0" />
          {t.admin.soldOutHint}
        </p>
        <ul className="mt-3 divide-y divide-sofra-line overflow-hidden rounded-2xl border border-sofra-line bg-sofra-paper" data-testid="admin-dishes">
          {shown.map((d) => (
            <li key={d.id} data-dish={d.id} className="flex flex-wrap items-center gap-3 px-3 py-2.5 sm:flex-nowrap">
              <DishImage dish={d} sizes="48px" className="h-12 w-12 shrink-0 rounded-lg text-[6px]" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{pick(d.name)}</span>
                <span className="text-xs text-sofra-muted">{pick(categories.find((c) => c.id === d.category)?.name ?? { ar: "", en: "" })}</span>
              </span>
              <PriceCell key={startingPrice(d)} dish={d} />
              <Switch
                checked={d.available}
                label={`${t.admin.available}: ${pick(d.name)}`}
                on={t.admin.available}
                off={t.admin.soldOut}
                onChange={(v) => {
                  setDishAvailable(d.id, v);
                  showToast(`${pick(d.name)}: ${v ? t.admin.available : t.admin.soldOut}`);
                }}
              />
              <button type="button" onClick={() => setEditing(d)} aria-label={`${t.admin.editDish}: ${pick(d.name)}`} className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-sofra-sand">
                <EditIcon className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </section>
      {editing && <DishForm dish={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

/* ------------------------------- branches ------------------------------- */

const TIME_OPTIONS = Array.from({ length: 40 }, (_, i) => {
  const m = (8 * 60 + i * 30) % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
});

function BranchEditor({ branch }: { branch: Branch }) {
  const { t, pick, lang } = useSofraCopy();
  const { saveBranch, showToast } = useSofra();
  const [draft, setDraft] = useState(branch);
  const dirty = JSON.stringify(draft) !== JSON.stringify(branch);
  const setDay = (d: number, v: Branch["week"][number]) => setDraft((b) => ({ ...b, week: b.week.map((h, i) => (i === d ? v : h)) }));
  const commit = (next: Branch) => {
    saveBranch(next);
    setDraft(next);
    showToast(t.admin.saved);
  };
  return (
    <section className="rounded-2xl border border-sofra-line bg-sofra-paper p-5" data-branch-editor={branch.id}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="sofra-display text-2xl text-sofra-olive">{pick(branch.name)}</h2>
          <p className="text-xs text-sofra-muted">{pick(branch.area)}</p>
        </div>
        <OpenStatus branch={branch} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between rounded-xl bg-sofra-sand/60 px-3 py-2.5 text-sm">
          {t.admin.acceptingOrders}
          <Switch checked={branch.acceptingOrders} label={`${t.admin.acceptingOrders}: ${pick(branch.name)}`} onChange={(v) => commit({ ...draft, acceptingOrders: v })} />
        </div>
        <div className="flex items-center justify-between rounded-xl bg-sofra-sand/60 px-3 py-2.5 text-sm">
          {t.admin.deliveryOn}
          <Switch checked={branch.delivery} label={`${t.admin.deliveryOn}: ${pick(branch.name)}`} onChange={(v) => commit({ ...draft, delivery: v })} />
        </div>
      </div>
      <h3 className="mt-5 text-sm font-bold">{t.admin.hours}</h3>
      <table className="mt-2 w-full text-sm">
        <tbody>
          {[6, 0, 1, 2, 3, 4, 5].map((d) => {
            const h = draft.week[d];
            return (
              <tr key={d} className="border-t border-sofra-line">
                <th scope="row" className="py-1.5 text-start font-normal">
                  {t.common.week[d]}
                </th>
                <td className="py-1.5">
                  <div className="flex flex-wrap items-center justify-end gap-1.5">
                    {h ? (
                      <>
                        <select aria-label={`${t.admin.open} ${t.common.week[d]}`} value={h.open} onChange={(e) => setDay(d, { ...h, open: e.target.value })} className="rounded-md border border-sofra-line bg-sofra-paper px-1.5 py-1 text-xs">
                          {TIME_OPTIONS.map((o) => (
                            <option key={o} value={o}>
                              {formatTime(o, lang)}
                            </option>
                          ))}
                        </select>
                        <span>–</span>
                        <select aria-label={`${t.admin.close} ${t.common.week[d]}`} value={h.close} onChange={(e) => setDay(d, { ...h, close: e.target.value })} className="rounded-md border border-sofra-line bg-sofra-paper px-1.5 py-1 text-xs">
                          {TIME_OPTIONS.map((o) => (
                            <option key={o} value={o}>
                              {formatTime(o, lang)}
                            </option>
                          ))}
                        </select>
                      </>
                    ) : (
                      <span className="text-xs text-sofra-terracotta">{t.admin.closedAllDay}</span>
                    )}
                    <label className="ms-1 flex items-center gap-1 text-[11px] text-sofra-muted">
                      <input type="checkbox" checked={!h} onChange={(e) => setDay(d, e.target.checked ? null : { open: "12:00", close: "00:00" })} className="h-3.5 w-3.5 accent-[#C4532F]" />
                      {t.common.closedDay}
                    </label>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <h3 className="mt-5 text-sm font-bold">{t.admin.zones}</h3>
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {draft.zones.map((z) => (
          <li key={z.id} className="flex items-center justify-between gap-2 rounded-lg bg-sofra-sand/50 px-3 py-1.5 text-sm">
            {pick(z.name)}
            <span className="flex items-center gap-1">
              <input
                aria-label={`${t.admin.zones}: ${pick(z.name)}`}
                value={z.fee}
                inputMode="numeric"
                dir="ltr"
                onChange={(e) => {
                  const fee = Math.min(500, Number(e.target.value.replace(/\D/g, "")) || 0);
                  setDraft((b) => ({ ...b, zones: b.zones.map((x) => (x.id === z.id ? { ...x, fee } : x)) }));
                }}
                className="w-14 rounded-md border border-sofra-line bg-sofra-paper px-1.5 py-1 text-xs rtl:text-right"
              />
              <span className="text-xs text-sofra-muted">{t.common.egp}</span>
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-3 text-sm">
          {t.admin.tablesPerSlot}
          <Stepper value={draft.tablesPerSlot} onChange={(v) => setDraft((b) => ({ ...b, tablesPerSlot: v }))} min={1} max={10} label={t.admin.tablesPerSlot} size="sm" />
        </span>
        <button type="button" disabled={!dirty} onClick={() => commit(draft)} className={`${btn.olive} !px-5 !py-2 text-sm`}>
          {t.admin.save}
        </button>
      </div>
    </section>
  );
}

function BranchesTab() {
  const { branches } = useSofra();
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {branches.map((b) => (
        <BranchEditor key={`${b.id}-${JSON.stringify(b)}`} branch={b} />
      ))}
    </div>
  );
}

/* --------------------------------- shell --------------------------------- */

function Kpis() {
  const { t } = useSofraCopy();
  const { orders, reservations, today } = useSofra();
  const active = orders.filter((o) => ["new", "preparing", "ready", "out"].includes(o.status)).length;
  const sales = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + o.total, 0);
  const bookings = reservations.filter((r) => r.date === today && r.status !== "cancelled").length;
  const items = [
    { label: t.admin.kpi.active, value: String(active), tone: "bg-sofra-terracotta text-white" },
    { label: t.admin.kpi.today, value: String(orders.length), tone: "bg-sofra-paper" },
    { label: t.admin.kpi.sales, value: <Price amount={sales} />, tone: "bg-sofra-paper" },
    { label: t.admin.kpi.bookings, value: String(bookings), tone: "bg-sofra-paper" },
  ];
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((k) => (
        <li key={k.label} className={`rounded-2xl border border-sofra-line px-4 py-3 ${k.tone}`}>
          <p className="text-xs opacity-80">{k.label}</p>
          <p className="mt-1 text-2xl font-bold">{k.value}</p>
        </li>
      ))}
    </ul>
  );
}

function Dashboard() {
  const { t } = useSofraCopy();
  const { resetDemo, showToast } = useSofra();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const requested = params.get("tab") as Tab | null;
  const tab: Tab = requested && TABS.includes(requested) ? requested : "orders";
  const [confirmReset, setConfirmReset] = useState(false);
  return (
    <>
      <Kpis />
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-sofra-line">
        <div role="tablist" aria-label={t.admin.title} className="no-scrollbar -mb-px flex gap-1 overflow-x-auto">
          {TABS.map((id) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={tab === id}
              aria-controls="admin-panel"
              onClick={() => router.replace(`${pathname}?tab=${id}`, { scroll: false })}
              className={`shrink-0 border-b-[3px] px-4 py-3 text-sm font-bold transition ${tab === id ? "border-sofra-terracotta text-sofra-ink" : "border-transparent text-sofra-muted hover:text-sofra-ink"}`}
            >
              {t.admin.tabs[id]}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setConfirmReset(true)} className="mb-2 inline-flex items-center gap-1.5 text-sm text-sofra-muted hover:text-sofra-ink">
          <ResetIcon className="h-4 w-4" />
          {t.admin.reset}
        </button>
      </div>
      <section id="admin-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="pt-6">
        <h1 className="sr-only">{t.admin.tabs[tab]}</h1>
        {tab === "orders" && <OrdersTab />}
        {tab === "reservations" && <ReservationsTab />}
        {tab === "menu" && <MenuTab />}
        {tab === "branches" && <BranchesTab />}
      </section>
      {confirmReset && (
        <Modal title={t.admin.reset} onClose={() => setConfirmReset(false)}>
          <p className="flex items-start gap-2 text-sm">
            <WarnIcon className="mt-0.5 h-4 w-4 shrink-0 text-sofra-terracotta" />
            {t.admin.resetConfirm}
          </p>
          <div className="mt-5 flex gap-3">
            <button
              type="button"
              className={btn.primary}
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

export default function Admin() {
  const { t } = useSofraCopy();
  const { ready } = useSofra();
  return (
    <div className="min-h-screen bg-sofra-cream">
      <header className="sticky top-0 z-40 bg-sofra-olive text-sofra-cream">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Wordmark light />
            <span className="hidden rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold sm:inline">
              {t.admin.title} · {t.admin.preview}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <LanguageButton light />
            <Link href={base} className="rounded-full px-3 py-2 text-sm font-bold hover:bg-white/10">
              {t.admin.viewSite}
            </Link>
          </div>
        </div>
      </header>
      <div className="border-b border-[#E9CF95] bg-[#FBF1D9]">
        <p className="mx-auto flex max-w-7xl items-start gap-2 px-4 py-2.5 text-xs text-[#5B3F0B] sm:px-6 sm:text-sm">
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
          {t.admin.note}
        </p>
      </div>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {ready ? <Dashboard /> : <div className="h-96 animate-pulse rounded-2xl bg-sofra-sand/70" aria-busy="true" />}
      </main>
    </div>
  );
}
