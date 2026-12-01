"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FILTER_TAGS, SOFRA_BRAND, tagLabel, type Dish, type Tag } from "@/data/sofra";
import { useSofra, useSofraCopy } from "./SofraContext";
import { ArrowIcon, BagIcon, BellIcon, CloseIcon, QrIcon, SearchIcon, TagIcon } from "./icons";
import { startingPrice, unitPrice } from "./logic";
import { DishImage, Price, Stepper, TagChip, Wrap, btn } from "./ui";
import { formatEGP } from "@/lib/format";

const base = SOFRA_BRAND.basePath;

/** Loose matching: ignores Arabic diacritics and common letter variants. */
const normalise = (s: string) =>
  s
    .toLowerCase()
    .replace(/[ً-ْـ]/g, "")
    .replace(/[إأآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .trim();

/* ------------------------------ dish sheet ------------------------------ */

export function DishSheet({ dish, onClose }: { dish: Dish; onClose: () => void }) {
  const { t, pick, lang } = useSofraCopy();
  const { addToBasket, showToast } = useSofra();
  const [sizeId, setSizeId] = useState(dish.sizes?.[0]?.id);
  const [extras, setExtras] = useState<string[]>([]);
  const [qty, setQty] = useState(1);
  const closeRef = useRef<HTMLButtonElement>(null);
  const price = unitPrice(dish, sizeId, extras) * qty;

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
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-[#14211a]/60 backdrop-blur-[2px] sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dish-title"
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[92svh] w-full max-w-lg flex-col overflow-hidden rounded-t-[1.75rem] bg-sofra-paper shadow-2xl sm:rounded-[1.75rem]"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="absolute end-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-sofra-paper/90 text-sofra-olive shadow"
        >
          <CloseIcon className="h-5 w-5" />
        </button>
        <div className="overflow-y-auto">
          <DishImage dish={dish} sizes="(min-width: 640px) 512px, 100vw" className="aspect-[16/10] w-full text-2xl" priority />
          <div className="p-5 sm:p-6">
            <h2 id="dish-title" className="sofra-display text-[2rem] leading-snug text-sofra-olive">
              {pick(dish.name)}
            </h2>
            <p className="mt-2 text-[15px] leading-7 text-sofra-ink/80">{pick(dish.description)}</p>
            {dish.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {dish.tags.map((tag) => (
                  <TagChip key={tag} tag={tag} />
                ))}
              </div>
            )}

            {dish.sizes && (
              <fieldset className="mt-6">
                <legend className="mb-2.5 text-sm font-bold text-sofra-ink">{t.menu.choose(pick(dish.sizeLabel ?? { ar: "الحجم", en: "Size" }))}</legend>
                <div className="flex flex-wrap gap-2">
                  {dish.sizes.map((s) => (
                    <label
                      key={s.id}
                      className={`flex cursor-pointer items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-bold transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sofra-terracotta/40 ${
                        sizeId === s.id ? "border-sofra-olive bg-sofra-olive text-sofra-cream" : "border-sofra-line text-sofra-ink hover:border-sofra-olive/50"
                      }`}
                    >
                      <input type="radio" name="size" value={s.id} className="sr-only" checked={sizeId === s.id} onChange={() => setSizeId(s.id)} />
                      {pick(s.label)}
                      <Price amount={s.price} className="font-normal opacity-80" />
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {dish.extras && (
              <fieldset className="mt-6">
                <legend className="mb-2.5 flex items-center gap-2 text-sm font-bold text-sofra-ink">
                  {t.menu.extras}
                  <span className="font-normal text-sofra-muted">({t.menu.optional})</span>
                </legend>
                <ul className="divide-y divide-sofra-line rounded-xl border border-sofra-line">
                  {dish.extras.map((x) => (
                    <li key={x.id}>
                      <label className="flex cursor-pointer items-center gap-3 px-4 py-3">
                        <input
                          type="checkbox"
                          name="extra"
                          value={x.id}
                          checked={extras.includes(x.id)}
                          onChange={(e) => setExtras((list) => (e.target.checked ? [...list, x.id] : list.filter((id) => id !== x.id)))}
                          className="h-5 w-5 accent-[#22392C]"
                        />
                        <span className="flex-1 text-sm">{pick(x.label)}</span>
                        <span className="text-sm text-sofra-muted">
                          + <Price amount={x.price} />
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 border-t border-sofra-line bg-sofra-paper p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:pb-4">
          {dish.available ? (
            <>
              <Stepper value={qty} onChange={setQty} min={1} max={20} label={t.common.qty} />
              <button
                type="button"
                className={`${btn.primary} flex-1`}
                onClick={() => {
                  addToBasket(dish.id, sizeId, extras, qty);
                  showToast(t.menu.added(pick(dish.name)));
                  onClose();
                }}
              >
                {t.menu.addFor(formatEGP(price, lang))}
              </button>
            </>
          ) : (
            <p className="w-full rounded-full bg-sofra-sand py-3 text-center font-bold text-sofra-muted">{t.common.soldOut}</p>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- rows -------------------------------- */

function DishRow({ dish, onOpen }: { dish: Dish; onOpen: () => void }) {
  const { t, pick } = useSofraCopy();
  return (
    <li data-dish={dish.id} data-available={dish.available ? "true" : "false"}>
      <article className={`group relative flex gap-4 rounded-2xl border border-sofra-line bg-sofra-paper p-3.5 transition hover:border-sofra-olive/40 ${dish.available ? "" : "opacity-70"}`}>
        <div className="min-w-0 flex-1">
          <h3 className="text-[16px] font-bold leading-snug text-sofra-ink">
            <button type="button" onClick={onOpen} className="text-start after:absolute after:inset-0 after:rounded-2xl">
              {pick(dish.name)}
            </button>
          </h3>
          <p className="mt-1 line-clamp-2 text-[13px] leading-6 text-sofra-muted">{pick(dish.description)}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1">
            {dish.tags.map((tag) => (
              <TagChip key={tag} tag={tag} compact />
            ))}
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            {dish.sizes && <span className="text-xs text-sofra-muted">{t.common.from}</span>}
            <Price amount={startingPrice(dish)} className="font-bold text-sofra-olive" />
            {!dish.available && (
              <span className="rounded-full bg-sofra-terracotta px-2 py-0.5 text-[11px] font-bold text-white">{t.common.soldOut}</span>
            )}
          </div>
        </div>
        <div className="relative shrink-0">
          <DishImage dish={dish} sizes="112px" className="h-28 w-28 rounded-xl text-[11px]" />
          {dish.available && (
            <span
              aria-hidden="true"
              className="absolute -bottom-2 start-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-full bg-sofra-terracotta text-xl font-bold text-white shadow-md ring-4 ring-sofra-paper rtl:translate-x-1/2"
            >
              +
            </span>
          )}
        </div>
      </article>
    </li>
  );
}

/* ----------------------------- table mode ----------------------------- */

function TableBanner() {
  const { t, pick } = useSofraCopy();
  const { table, setTable, getBranch, showToast } = useSofra();
  if (!table) return null;
  const branch = getBranch(table.branchId);
  return (
    <div className="bg-sofra-olive text-sofra-cream" data-testid="table-banner">
      <Wrap className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sofra-saffron text-sofra-olive">
            <QrIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="flex items-center gap-2 font-bold text-white">
              {t.menu.tableTitle(table.table)}
              <span className="rounded bg-sofra-saffron px-1.5 py-px text-[10px] text-sofra-olive">{t.demo.tag}</span>
            </p>
            <p className="text-sm text-sofra-cream/85">{t.menu.tableBody(branch ? pick(branch.name) : "")}</p>
            <p className="text-xs text-sofra-saffron">{t.menu.tableDemo}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => showToast(t.menu.waiterCalled(table.table))}
            className="inline-flex items-center gap-2 rounded-full bg-sofra-cream px-4 py-2 text-sm font-bold text-sofra-olive hover:bg-white"
          >
            <BellIcon className="h-4 w-4" />
            {t.menu.callWaiter}
          </button>
          <button type="button" onClick={() => setTable(null)} className="rounded-full px-3 py-2 text-sm font-bold text-sofra-cream/90 underline-offset-4 hover:underline">
            {t.menu.leaveTable}
          </button>
        </div>
      </Wrap>
    </div>
  );
}

export function BasketBar() {
  const { t } = useSofraCopy();
  const { basketCount, basketSubtotal, ready } = useSofra();
  if (!ready || basketCount === 0) return null;
  return (
    <div className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-40 md:inset-x-auto md:bottom-6 md:end-24 md:w-96">
      <Link
        href={`${base}/basket`}
        className="flex items-center justify-between gap-3 rounded-2xl bg-sofra-olive px-4 py-3 text-sofra-cream shadow-[0_18px_40px_-16px_rgba(20,33,26,0.8)] hover:bg-sofra-olive-2"
        data-testid="basket-bar"
      >
        <span className="flex items-center gap-3">
          <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-sofra-terracotta">
            <BagIcon className="h-5 w-5" />
          </span>
          <span>
            <span className="block text-xs text-sofra-cream/75">{t.common.items(basketCount)}</span>
            <Price amount={basketSubtotal} className="font-bold text-white" />
          </span>
        </span>
        <span className="flex items-center gap-1.5 text-sm font-bold">
          {t.menu.viewBasket}
          <ArrowIcon className="h-4 w-4" />
        </span>
      </Link>
    </div>
  );
}

/* -------------------------------- page -------------------------------- */

export default function Menu() {
  const { t, pick } = useSofraCopy();
  const { ready, categories, menuDishes, getDish, getBranch, branches, setTable } = useSofra();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Tag[]>([]);
  const [openDish, setOpenDish] = useState<string | null>(null);
  const [activeCat, setActiveCat] = useState("");
  const navRef = useRef<HTMLDivElement>(null);

  // QR table links (…/menu?table=12&branch=zamalek) and dish links (?dish=…).
  const tableParam = params.get("table");
  const branchParam = params.get("branch");
  const dishParam = params.get("dish");
  useEffect(() => {
    if (!ready) return;
    if (tableParam) {
      const n = Number(tableParam);
      if (Number.isInteger(n) && n >= 1 && n <= 40) {
        setTable({ table: n, branchId: getBranch(branchParam ?? "")?.id ?? branches[0].id });
      }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- opening the dish named in the URL once data is ready
    if (dishParam && getDish(dishParam)) setOpenDish(dishParam);
  }, [ready, tableParam, branchParam, dishParam, getBranch, getDish, setTable, branches]);

  const q = normalise(query);
  const visible = useMemo(
    () =>
      menuDishes.filter(
        (d) =>
          (!q || [d.name.ar, d.name.en, d.description.ar, d.description.en].some((s) => normalise(s).includes(q))) &&
          filters.every((f) => d.tags.includes(f) || (f === "vegetarian" && d.tags.includes("vegan"))),
      ),
    [menuDishes, q, filters],
  );
  const sections = categories.filter((c) => c.active && visible.some((d) => d.category === c.id));

  // Highlight the section being read: the last one whose top has passed under
  // the sticky header and section strip. At the bottom of the page the last
  // section wins, even if it is too short to reach that line.
  const sectionKey = sections.map((c) => c.id).join(",");
  useEffect(() => {
    const ids = sectionKey ? sectionKey.split(",") : [];
    if (!ids.length) return;
    const LINE = 160; // header (72px) + section strip (~57px) + a little slack
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = ids[0];
      for (const id of ids) {
        const el = document.getElementById(`cat-${id}`);
        if (el && el.getBoundingClientRect().top <= LINE) current = id;
      }
      const doc = document.documentElement;
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) current = ids[ids.length - 1];
      setActiveCat(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sectionKey]);

  // Keep the active pill in view in the horizontal strip.
  useEffect(() => {
    navRef.current?.querySelector<HTMLElement>(`[data-cat="${activeCat}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [activeCat]);

  const closeDish = useCallback(() => {
    setOpenDish(null);
    if (dishParam) {
      const next = new URLSearchParams(params.toString());
      next.delete("dish");
      router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false });
    }
  }, [dishParam, params, pathname, router]);

  const dish = openDish ? getDish(openDish) : undefined;
  const toggleFilter = (tag: Tag) => setFilters((f) => (f.includes(tag) ? f.filter((x) => x !== tag) : [...f, tag]));

  return (
    <>
      <TableBanner />
      <Wrap className="pb-6 pt-10 sm:pt-14">
        <h1 className="sofra-display text-[3rem] leading-tight text-sofra-olive sm:text-[3.6rem]">{t.menu.title}</h1>
        <p className="mt-2 text-sm text-sofra-muted">{t.menu.lead}</p>
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center">
          <label className="relative block lg:w-80">
            <span className="sr-only">{t.menu.searchLabel}</span>
            <SearchIcon className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-sofra-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.menu.search}
              className="w-full rounded-full border border-sofra-line bg-sofra-paper py-3 pe-4 ps-11 text-[15px] focus:border-sofra-olive focus:outline-none"
            />
          </label>
          <div role="group" aria-label={t.menu.filters} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0">
            {FILTER_TAGS.map((tag) => {
              const on = filters.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleFilter(tag)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-bold transition ${
                    on ? "border-sofra-terracotta bg-sofra-terracotta text-white" : "border-sofra-line bg-sofra-paper text-sofra-ink hover:border-sofra-olive/50"
                  }`}
                >
                  <TagIcon tag={tag} className="h-4 w-4" />
                  {pick(tagLabel[tag])}
                </button>
              );
            })}
          </div>
        </div>
      </Wrap>

      {/* sticky section strip */}
      <div className="sticky top-[4.5rem] z-30 border-y border-sofra-line bg-sofra-cream/95 backdrop-blur">
        <Wrap>
          <nav aria-label={t.menu.categories} ref={navRef} className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 py-2.5 sm:mx-0 sm:px-0">
            {sections.map((c) => (
              <a
                key={c.id}
                href={`#cat-${c.id}`}
                data-cat={c.id}
                aria-current={activeCat === c.id ? "true" : undefined}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${
                  activeCat === c.id ? "bg-sofra-olive text-sofra-cream" : "text-sofra-ink/75 hover:bg-sofra-sand"
                }`}
              >
                {pick(c.name)}
              </a>
            ))}
          </nav>
        </Wrap>
      </div>

      <Wrap className="pb-32 pt-8">
        {(q || filters.length > 0) && (
          <p className="mb-6 text-sm text-sofra-muted" aria-live="polite" data-testid="menu-count">
            {t.menu.results(visible.length)}
          </p>
        )}
        {sections.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sofra-line py-16 text-center">
            <p className="text-sofra-muted">{t.menu.noResults}</p>
            <button
              type="button"
              className={`${btn.ghost} mt-3`}
              onClick={() => {
                setQuery("");
                setFilters([]);
              }}
            >
              {t.menu.resetFilters}
            </button>
          </div>
        ) : (
          <div className="space-y-14">
            {sections.map((c) => (
              <section key={c.id} id={`cat-${c.id}`} aria-labelledby={`h-${c.id}`} className="scroll-mt-36">
                <div className="mb-5 flex items-end gap-4">
                  <h2 id={`h-${c.id}`} className="sofra-display text-[2rem] leading-tight text-sofra-olive">
                    {pick(c.name)}
                  </h2>
                  <span className="mb-3 h-px flex-1 bg-sofra-line" aria-hidden="true" />
                </div>
                <p className="-mt-3 mb-5 text-sm text-sofra-muted">{pick(c.blurb)}</p>
                <ul className="grid gap-4 md:grid-cols-2">
                  {visible
                    .filter((d) => d.category === c.id)
                    .map((d) => (
                      <DishRow key={d.id} dish={d} onOpen={() => setOpenDish(d.id)} />
                    ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Wrap>

      <BasketBar />
      {dish && <DishSheet key={dish.id} dish={dish} onClose={closeDish} />}
    </>
  );
}
