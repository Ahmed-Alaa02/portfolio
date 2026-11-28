"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useGiftShop } from "./GiftShopContext";
import ProductCard from "./ProductCard";
import { CloseIcon, SearchIcon } from "./icons";
import { categories, type CategoryId } from "@/data/giftShop";

type Sort = "featured" | "price-asc" | "price-desc";

// Light Arabic normalisation so "هديه"/"هدية" and "أ/إ/ا" match each other.
const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/[ً-ْـ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .trim();

export default function ProductListing() {
  const { products } = useGiftShop();
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const categoryParam = params.get("category");
  const activeCategory = categories.some((c) => c.id === categoryParam)
    ? (categoryParam as CategoryId)
    : null;
  const urlQuery = params.get("q") ?? "";

  const [query, setQuery] = useState(urlQuery);
  const [sort, setSort] = useState<Sort>("featured");
  const [hideSoldOut, setHideSoldOut] = useState(false);

  // Keep the input in sync when the header search changes the URL
  // (adjusting state during render, as React recommends over an effect).
  const [syncedUrlQuery, setSyncedUrlQuery] = useState(urlQuery);
  if (urlQuery !== syncedUrlQuery) {
    setSyncedUrlQuery(urlQuery);
    setQuery(urlQuery);
  }

  const updateParams = (next: { category?: string | null; q?: string | null }) => {
    const sp = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value) sp.set(key, value);
      else sp.delete(key);
    }
    const qs = sp.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const results = useMemo(() => {
    const q = normalize(query);
    let list = products.filter((p) => {
      if (activeCategory && p.category !== activeCategory) return false;
      if (hideSoldOut && p.availability === "out") return false;
      if (!q) return true;
      const haystack = normalize(
        [p.name, p.short, p.description, ...p.details, categories.find((c) => c.id === p.category)?.name ?? ""].join(" "),
      );
      return q.split(/\s+/).every((word) => haystack.includes(word));
    });
    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }, [products, activeCategory, hideSoldOut, query, sort]);

  const heading = activeCategory
    ? categories.find((c) => c.id === activeCategory)!.name
    : "كل المنتجات";

  const chip = (id: CategoryId | null, label: string) => {
    const active = activeCategory === id;
    return (
      <button
        key={id ?? "all"}
        type="button"
        onClick={() => updateParams({ category: id })}
        aria-pressed={active}
        className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
          active
            ? "border-farha-berry bg-farha-berry text-white"
            : "border-farha-line bg-white text-farha-cocoa hover:border-farha-berry/40 hover:text-farha-berry"
        }`}
      >
        {label}
      </button>
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <h1 className="farha-display text-3xl font-bold text-farha-ink sm:text-4xl">{heading}</h1>
      <p className="mt-1 text-sm text-farha-cocoa">
        {results.length} {results.length === 1 ? "منتج" : "منتجات"}
        {urlQuery && ` لنتيجة البحث «${urlQuery}»`}
      </p>

      <div className="mt-6 space-y-4">
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            updateParams({ q: query.trim() || null });
          }}
          className="relative max-w-md"
        >
          <label htmlFor="listing-search" className="sr-only">
            ابحث في المنتجات
          </label>
          <SearchIcon className="pointer-events-none absolute start-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-farha-cocoa/70" />
          <input
            id="listing-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث باسم المنتج، مثلاً: ورد، شوكولاتة، اسم..."
            className="w-full rounded-full border border-farha-line bg-white py-3 pe-12 ps-11 text-sm text-farha-ink placeholder:text-farha-cocoa/60 focus:border-farha-berry focus:outline-none focus:ring-2 focus:ring-farha-berry/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                updateParams({ q: null });
              }}
              aria-label="امسح البحث"
              className="absolute end-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-farha-cocoa hover:bg-farha-sand"
            >
              <CloseIcon className="h-4 w-4" />
            </button>
          )}
        </form>

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]" aria-label="فلترة حسب القسم">
          {chip(null, "الكل")}
          {categories.map((c) => chip(c.id, c.name))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-farha-line py-3">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-farha-cocoa">
            <input
              type="checkbox"
              checked={hideSoldOut}
              onChange={(e) => setHideSoldOut(e.target.checked)}
              className="h-4 w-4 accent-farha-berry"
            />
            إخفاء المنتجات غير المتاحة
          </label>
          <label className="flex items-center gap-2 text-sm text-farha-cocoa">
            <span>ترتيب:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as Sort)}
              className="rounded-full border border-farha-line bg-white px-3 py-1.5 text-sm text-farha-ink focus:border-farha-berry focus:outline-none"
            >
              <option value="featured">المقترح</option>
              <option value="price-asc">السعر: من الأقل للأعلى</option>
              <option value="price-desc">السعر: من الأعلى للأقل</option>
            </select>
          </label>
        </div>
      </div>

      {results.length > 0 ? (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {results.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-3xl border border-dashed border-farha-line bg-white/60 px-6 py-14 text-center">
          <p className="farha-display text-xl font-bold text-farha-ink">مفيش منتجات مطابقة</p>
          <p className="mt-2 text-sm text-farha-cocoa">جرّب كلمة تانية أو اختار قسم مختلف.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setHideSoldOut(false);
              router.replace(pathname, { scroll: false });
            }}
            className="mt-5 rounded-full bg-farha-berry px-5 py-2.5 text-sm font-semibold text-white hover:bg-farha-berry-dark"
          >
            اعرض كل المنتجات
          </button>
        </div>
      )}
    </div>
  );
}
