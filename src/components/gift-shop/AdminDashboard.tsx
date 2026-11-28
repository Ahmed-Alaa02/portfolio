"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState, type FormEvent, type ReactElement, type ReactNode } from "react";
import { useGiftShop } from "./GiftShopContext";
import { AvailabilityBadge } from "./ProductCard";
import { StoreLogo } from "./StoreChrome";
import {
  AlertIcon,
  BoxIcon,
  CloseIcon,
  GridIcon,
  PencilIcon,
  PlusIcon,
  ReceiptIcon,
  ResetIcon,
  TagIcon,
  TrashIcon,
  UsersIcon,
} from "./icons";
import {
  availabilityLabel,
  categories,
  categoryName,
  DEMO_STORE,
  formatEGP,
  orderStatusLabel,
  paymentLabel,
  seedProducts,
  type Availability,
  type CategoryId,
  type OrderStatus,
  type Product,
} from "@/data/giftShop";

const base = DEMO_STORE.basePath;

type Tab = "overview" | "products" | "categories" | "orders" | "customers";

const tabs: { id: Tab; label: string; icon: (p: { className?: string }) => ReactElement; store?: boolean }[] = [
  { id: "overview", label: "نظرة عامة", icon: GridIcon },
  { id: "products", label: "المنتجات", icon: BoxIcon },
  { id: "categories", label: "الأقسام", icon: TagIcon },
  { id: "orders", label: "الطلبات", icon: ReceiptIcon, store: true },
  { id: "customers", label: "العملاء", icon: UsersIcon, store: true },
];

const statusTone: Record<OrderStatus, string> = {
  new: "bg-[#E8EEFB] text-[#2F4FA2]",
  preparing: "bg-[#FBEBD3] text-[#8A5A12]",
  shipping: "bg-[#EDE6F7] text-[#5B3A93]",
  delivered: "bg-[#E6EFE2] text-farha-sage",
  cancelled: "bg-[#F3E5E5] text-[#9B2C2C]",
};

const lowStock = (p: Product) => p.availability !== "out" && p.stock <= 4;

/* ------------------------------------------------------------------ */

function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-farha-line bg-white p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-farha-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function StoreOnlyNote() {
  return (
    <p className="mb-4 rounded-2xl bg-farha-sand/70 px-4 py-3 text-xs leading-relaxed text-farha-cocoa">
      إدارة الطلبات والعملاء جزء من خدمة <strong className="text-farha-ink">المتجر الإلكتروني المتكامل</strong>. باقة الكتالوج بتشمل إدارة المنتجات والأقسام والأسعار والتوفر، والطلب فيها بيكون على واتساب.
    </p>
  );
}

/* ------------------------------------------------------------------ */

function Overview({ go }: { go: (t: Tab) => void }) {
  const { products, orders } = useGiftShop();
  const newOrders = orders.filter((o) => o.status === "new").length;
  const delivered = orders.filter((o) => o.status === "delivered");
  const revenue = delivered.reduce((s, o) => s + o.total, 0);
  const available = products.filter((p) => p.availability !== "out").length;
  const low = products.filter(lowStock);
  const out = products.filter((p) => p.availability === "out");

  const stats = [
    { label: "طلبات جديدة", value: String(newOrders), tab: "orders" as Tab },
    { label: "مبيعات اتسلّمت (افتراضي)", value: formatEGP(revenue), tab: "orders" as Tab },
    { label: "منتجات متاحة", value: `${available} من ${products.length}`, tab: "products" as Tab },
    { label: "محتاجة تزويد", value: String(low.length + out.length), tab: "products" as Tab },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => go(s.tab)}
            className="rounded-3xl border border-farha-line bg-white p-4 text-start transition-colors hover:border-farha-berry/40 sm:p-5"
          >
            <p className="text-xs text-farha-cocoa">{s.label}</p>
            <p className="mt-2 text-xl font-extrabold text-farha-ink sm:text-2xl">{s.value}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Panel
          title="أحدث الطلبات"
          action={
            <button type="button" onClick={() => go("orders")} className="text-sm font-semibold text-farha-berry hover:underline">
              كل الطلبات
            </button>
          }
        >
          <ul className="divide-y divide-farha-line">
            {orders.slice(0, 5).map((o) => (
              <li key={o.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-semibold text-farha-ink">
                    <span dir="ltr">#{o.id}</span> · {o.customer}
                  </p>
                  <p className="truncate text-xs text-farha-cocoa">
                    {o.items.map((i) => i.name).join("، ")} · {o.placedAt}
                  </p>
                </div>
                <div className="shrink-0 text-end">
                  <p className="font-bold text-farha-ink">{formatEGP(o.total)}</p>
                  <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${statusTone[o.status]}`}>
                    {orderStatusLabel[o.status]}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="المخزون">
          {low.length + out.length === 0 ? (
            <p className="text-sm text-farha-cocoa">كل المنتجات متوفرة بكميات كويسة.</p>
          ) : (
            <ul className="space-y-3">
              {[...out, ...low].map((p) => (
                <li key={p.id} className="flex items-center gap-3">
                  <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-farha-sand">
                    <Image src={p.images[0]} alt="" fill sizes="44px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-farha-ink">{p.name}</span>
                    <span className="text-xs text-farha-cocoa">متبقي {p.stock} قطع</span>
                  </span>
                  <AvailabilityBadge availability={p.availability} />
                </li>
              ))}
            </ul>
          )}
          <div className="mt-5 space-y-2">
            {categories.map((c) => {
              const count = products.filter((p) => p.category === c.id).length;
              const pct = products.length ? Math.round((count / products.length) * 100) : 0;
              return (
                <div key={c.id}>
                  <div className="flex justify-between text-xs text-farha-cocoa">
                    <span>{c.name}</span>
                    <span>{count} منتجات</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-farha-sand">
                    <div className="h-full rounded-full bg-farha-rose" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

type Draft = {
  name: string;
  category: CategoryId;
  price: string;
  stock: string;
  availability: Availability;
  short: string;
  image: string;
};

const imageChoices = Array.from(new Set(seedProducts.flatMap((p) => p.images)));

function ProductForm({
  initial,
  onClose,
  onSave,
  title,
}: {
  initial: Draft;
  onClose: () => void;
  onSave: (d: Draft) => void;
  title: string;
}) {
  const [d, setD] = useState<Draft>(initial);
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const price = Number(d.price);
    const stock = Number(d.stock);
    if (d.name.trim().length < 2) return setError("اكتب اسم المنتج.");
    if (!Number.isFinite(price) || price <= 0) return setError("السعر لازم يكون رقم أكبر من صفر.");
    if (!Number.isInteger(stock) || stock < 0) return setError("الكمية لازم تكون رقم صحيح.");
    onSave(d);
  };

  const input =
    "mt-1.5 w-full rounded-xl border border-farha-line bg-white px-3 py-2.5 text-sm text-farha-ink focus:border-farha-berry focus:outline-none focus:ring-2 focus:ring-farha-berry/15";

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-[#2A1E1B]/60 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="pf-title">
      <form
        onSubmit={submit}
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-[2rem] bg-white p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-[2rem] sm:p-6"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id="pf-title" className="text-xl font-bold text-farha-ink">{title}</h2>
          <button type="button" onClick={onClose} aria-label="إغلاق" className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-farha-sand">
            <CloseIcon />
          </button>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-farha-ink sm:col-span-2">
            اسم المنتج
            <input className={input} value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} autoFocus />
          </label>
          <label className="text-sm font-semibold text-farha-ink">
            القسم
            <select className={input} value={d.category} onChange={(e) => setD({ ...d, category: e.target.value as CategoryId })}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-farha-ink">
            الحالة
            <select className={input} value={d.availability} onChange={(e) => setD({ ...d, availability: e.target.value as Availability })}>
              {(Object.keys(availabilityLabel) as Availability[]).map((a) => (
                <option key={a} value={a}>{availabilityLabel[a]}</option>
              ))}
            </select>
          </label>
          <label className="text-sm font-semibold text-farha-ink">
            السعر (ج.م)
            <input className={input} type="number" inputMode="numeric" min={1} value={d.price} onChange={(e) => setD({ ...d, price: e.target.value })} dir="ltr" />
          </label>
          <label className="text-sm font-semibold text-farha-ink">
            الكمية في المخزون
            <input className={input} type="number" inputMode="numeric" min={0} value={d.stock} onChange={(e) => setD({ ...d, stock: e.target.value })} dir="ltr" />
          </label>
          <label className="text-sm font-semibold text-farha-ink sm:col-span-2">
            وصف قصير
            <input className={input} value={d.short} onChange={(e) => setD({ ...d, short: e.target.value })} />
          </label>
          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-semibold text-farha-ink">صورة المنتج</legend>
            <p className="mt-0.5 text-xs text-farha-cocoa">في النسخة الحقيقية بترفع صورة من موبايلك؛ هنا بتختار من صور النموذج.</p>
            <div className="mt-2 grid grid-cols-6 gap-2">
              {imageChoices.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setD({ ...d, image: src })}
                  aria-pressed={d.image === src}
                  aria-label="اختار الصورة دي"
                  className={`relative aspect-square overflow-hidden rounded-lg border-2 ${d.image === src ? "border-farha-berry" : "border-transparent opacity-70 hover:opacity-100"}`}
                >
                  <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          </fieldset>
        </div>
        {error && <p className="mt-4 text-sm font-semibold text-[#B42318]" role="alert">{error}</p>}
        <div className="mt-5 flex gap-2">
          <button type="submit" className="h-11 flex-1 rounded-full bg-farha-berry text-sm font-bold text-white hover:bg-farha-berry-dark">
            حفظ
          </button>
          <button type="button" onClick={onClose} className="h-11 rounded-full px-5 text-sm font-semibold text-farha-cocoa hover:bg-farha-sand">
            إلغاء
          </button>
        </div>
      </form>
    </div>
  );
}

function Products() {
  const { products, updateProduct, addProduct, deleteProduct, showToast } = useGiftShop();
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [filter, setFilter] = useState<CategoryId | "all">("all");

  const list = filter === "all" ? products : products.filter((p) => p.category === filter);

  const toDraft = (p?: Product): Draft => ({
    name: p?.name ?? "",
    category: p?.category ?? "gift-boxes",
    price: p ? String(p.price) : "",
    stock: p ? String(p.stock) : "10",
    availability: p?.availability ?? "available",
    short: p?.short ?? "",
    image: p?.images[0] ?? imageChoices[0],
  });

  const save = (d: Draft) => {
    const patch = {
      name: d.name.trim(),
      category: d.category,
      price: Math.round(Number(d.price)),
      stock: Number(d.stock),
      availability: d.availability,
      short: d.short.trim() || d.name.trim(),
    };
    if (editing === "new") {
      addProduct({
        ...patch,
        description: patch.short,
        details: ["منتج مضاف من لوحة التحكم التجريبية"],
        images: [d.image],
      });
      showToast("اتضاف المنتج — هتلاقيه في المتجر");
    } else if (editing) {
      const images = editing.images[0] === d.image ? editing.images : [d.image, ...editing.images.filter((i) => i !== d.image)];
      updateProduct(editing.id, { ...patch, images });
      showToast("اتحفظت التعديلات");
    }
    setEditing(null);
  };

  return (
    <Panel
      title={`المنتجات (${products.length})`}
      action={
        <button
          type="button"
          onClick={() => setEditing("new")}
          className="inline-flex items-center gap-1.5 rounded-full bg-farha-berry px-4 py-2 text-sm font-bold text-white hover:bg-farha-berry-dark"
        >
          <PlusIcon />
          إضافة منتج
        </button>
      }
    >
      <p className="mb-4 text-xs leading-relaxed text-farha-cocoa">
        عدّل السعر أو الكمية أو الحالة من هنا مباشرة، وافتح المتجر هتلاقي التعديل ظهر. (التعديلات مؤقتة في المتصفح ده بس.)
      </p>
      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {[{ id: "all" as const, name: "الكل" }, ...categories].map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setFilter(c.id)}
            aria-pressed={filter === c.id}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
              filter === c.id ? "border-farha-ink bg-farha-ink text-white" : "border-farha-line text-farha-cocoa hover:border-farha-ink/30"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <ul className="divide-y divide-farha-line">
        {list.map((p) => (
          <li key={p.id} className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-x-3 gap-y-3 py-4 md:grid-cols-[3.5rem_1.5fr_7rem_6rem_9rem_auto]">
            <span className="relative h-14 w-14 overflow-hidden rounded-xl bg-farha-sand">
              <Image src={p.images[0]} alt="" fill sizes="56px" className="object-cover" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-farha-ink">{p.name}</p>
              <p className="text-xs text-farha-cocoa">{categoryName(p.category)}</p>
            </div>
            <div className="flex items-center gap-1 md:order-last">
              <button
                type="button"
                onClick={() => setEditing(p)}
                aria-label={`تعديل ${p.name}`}
                className="flex h-9 w-9 items-center justify-center rounded-full text-farha-cocoa hover:bg-farha-sand hover:text-farha-ink"
              >
                <PencilIcon />
              </button>
              {confirmDelete === p.id ? (
                <span className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      deleteProduct(p.id);
                      setConfirmDelete(null);
                      showToast("اتحذف المنتج");
                    }}
                    className="rounded-full bg-[#B42318] px-3 py-1.5 text-xs font-bold text-white"
                  >
                    تأكيد الحذف
                  </button>
                  <button type="button" onClick={() => setConfirmDelete(null)} className="rounded-full px-2 py-1.5 text-xs text-farha-cocoa hover:bg-farha-sand">
                    لا
                  </button>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(p.id)}
                  aria-label={`حذف ${p.name}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-farha-cocoa hover:bg-[#F3E5E5] hover:text-[#B42318]"
                >
                  <TrashIcon />
                </button>
              )}
            </div>
            <div className="col-span-3 grid grid-cols-3 gap-2 md:col-span-3 md:grid-cols-[7rem_6rem_9rem] md:gap-x-3">
              <label className="text-[11px] text-farha-cocoa">
                <span className="md:sr-only">السعر</span>
                <input
                  type="number"
                  min={1}
                  inputMode="numeric"
                  value={p.price}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isFinite(n) && n > 0) updateProduct(p.id, { price: Math.round(n) });
                  }}
                  aria-label={`سعر ${p.name}`}
                  dir="ltr"
                  className="mt-1 w-full rounded-lg border border-farha-line px-2 py-1.5 text-sm font-semibold text-farha-ink focus:border-farha-berry focus:outline-none md:mt-0"
                />
              </label>
              <label className="text-[11px] text-farha-cocoa">
                <span className="md:sr-only">المخزون</span>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={p.stock}
                  onChange={(e) => {
                    const n = Math.floor(Number(e.target.value));
                    if (Number.isFinite(n) && n >= 0) {
                      updateProduct(p.id, {
                        stock: n,
                        availability: n === 0 ? "out" : p.availability === "out" ? "available" : p.availability,
                      });
                    }
                  }}
                  aria-label={`مخزون ${p.name}`}
                  dir="ltr"
                  className={`mt-1 w-full rounded-lg border px-2 py-1.5 text-sm font-semibold focus:border-farha-berry focus:outline-none md:mt-0 ${
                    lowStock(p) || p.stock === 0 ? "border-[#E9B949] bg-[#FFF6DF] text-[#8A5A12]" : "border-farha-line text-farha-ink"
                  }`}
                />
              </label>
              <label className="text-[11px] text-farha-cocoa">
                <span className="md:sr-only">الحالة</span>
                <select
                  value={p.availability}
                  onChange={(e) => updateProduct(p.id, { availability: e.target.value as Availability })}
                  aria-label={`حالة ${p.name}`}
                  className="mt-1 w-full rounded-lg border border-farha-line bg-white px-2 py-1.5 text-sm text-farha-ink focus:border-farha-berry focus:outline-none md:mt-0"
                >
                  {(Object.keys(availabilityLabel) as Availability[]).map((a) => (
                    <option key={a} value={a}>{availabilityLabel[a]}</option>
                  ))}
                </select>
              </label>
            </div>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="py-8 text-center text-sm text-farha-cocoa">مفيش منتجات في القسم ده.</p>}

      {editing && (
        <ProductForm
          title={editing === "new" ? "إضافة منتج جديد" : "تعديل المنتج"}
          initial={toDraft(editing === "new" ? undefined : editing)}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}
    </Panel>
  );
}

function Categories() {
  const { products } = useGiftShop();
  return (
    <Panel title="الأقسام">
      <p className="mb-4 text-xs leading-relaxed text-farha-cocoa">
        كل منتج بيتربط بقسم، والأقسام بتظهر في المتجر كفلاتر وصفحات. في النموذج ده الأقسام ثابتة، وتقدر تنقل أي منتج لقسم تاني من شاشة تعديل المنتج.
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {categories.map((c) => {
          const items = products.filter((p) => p.category === c.id);
          const available = items.filter((p) => p.availability !== "out").length;
          return (
            <li key={c.id} className="flex items-center gap-4 rounded-2xl border border-farha-line p-3">
              <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-farha-sand">
                <Image src={c.image} alt="" fill sizes="64px" className="object-cover" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-farha-ink">{c.name}</span>
                <span className="block text-xs text-farha-cocoa">
                  {items.length} منتجات · {available} متاح
                </span>
              </span>
              <Link
                href={`${base}/products?category=${c.id}`}
                className="shrink-0 rounded-full border border-farha-line px-3 py-1.5 text-xs font-semibold text-farha-berry hover:bg-farha-sand"
              >
                اعرض في المتجر
              </Link>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}

function Orders() {
  const { orders, updateOrderStatus, showToast } = useGiftShop();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const list = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <Panel title={`الطلبات (${orders.length})`}>
      <StoreOnlyNote />
      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        {(["all", ...Object.keys(orderStatusLabel)] as (OrderStatus | "all")[]).map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            aria-pressed={filter === s}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${
              filter === s ? "border-farha-ink bg-farha-ink text-white" : "border-farha-line text-farha-cocoa hover:border-farha-ink/30"
            }`}
          >
            {s === "all" ? "الكل" : orderStatusLabel[s]} ({s === "all" ? orders.length : orders.filter((o) => o.status === s).length})
          </button>
        ))}
      </div>
      <ul className="space-y-3">
        {list.map((o) => (
          <li key={o.id} className="rounded-2xl border border-farha-line p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-bold text-farha-ink">
                  <span dir="ltr">#{o.id}</span> · {o.customer}
                </p>
                <p className="mt-0.5 text-xs text-farha-cocoa">
                  {o.governorate} · {o.placedAt} · {paymentLabel[o.payment]}
                </p>
              </div>
              <label className="flex items-center gap-2 text-xs text-farha-cocoa">
                الحالة
                <select
                  value={o.status}
                  onChange={(e) => {
                    updateOrderStatus(o.id, e.target.value as OrderStatus);
                    showToast(`الطلب #${o.id}: ${orderStatusLabel[e.target.value as OrderStatus]}`);
                  }}
                  className={`rounded-full border-0 px-3 py-1.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-farha-berry/20 ${statusTone[o.status]}`}
                >
                  {(Object.keys(orderStatusLabel) as OrderStatus[]).map((s) => (
                    <option key={s} value={s}>{orderStatusLabel[s]}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-farha-line pt-3 text-sm">
              <p className="text-farha-cocoa">{o.items.map((i) => `${i.name} × ${i.qty}`).join("، ")}</p>
              <p className="font-extrabold text-farha-ink">{formatEGP(o.total)}</p>
            </div>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="py-8 text-center text-sm text-farha-cocoa">مفيش طلبات بالحالة دي.</p>}
    </Panel>
  );
}

function Customers() {
  const { orders } = useGiftShop();
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; governorate: string; count: number; spent: number; last: string }>();
    for (const o of orders) {
      const c = map.get(o.customer) ?? { name: o.customer, governorate: o.governorate, count: 0, spent: 0, last: o.placedAt };
      c.count += 1;
      if (o.status !== "cancelled") c.spent += o.total;
      map.set(o.customer, c);
    }
    return Array.from(map.values());
  }, [orders]);

  return (
    <Panel title={`العملاء (${customers.length})`}>
      <StoreOnlyNote />
      <p className="mb-4 text-xs text-farha-cocoa">كل الأسماء افتراضية، وأرقام التليفونات مخفية في النموذج.</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-farha-line text-start text-xs text-farha-cocoa">
              <th className="py-2 text-start font-semibold">العميل</th>
              <th className="py-2 text-start font-semibold">المحافظة</th>
              <th className="py-2 text-start font-semibold">الطلبات</th>
              <th className="py-2 text-start font-semibold">إجمالي المشتريات</th>
              <th className="py-2 text-start font-semibold">آخر طلب</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-farha-line">
            {customers.map((c) => (
              <tr key={c.name}>
                <td className="py-3 font-semibold text-farha-ink">{c.name}</td>
                <td className="py-3 text-farha-cocoa">{c.governorate}</td>
                <td className="py-3 text-farha-ink">{c.count}</td>
                <td className="py-3 font-semibold text-farha-ink">{formatEGP(c.spent)}</td>
                <td className="py-3 text-farha-cocoa">{c.last}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */

export default function AdminDashboard() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { resetDemo, catalogEdited, showToast } = useGiftShop();
  const [confirmReset, setConfirmReset] = useState(false);

  const tabParam = params.get("tab") as Tab | null;
  const tab: Tab = tabs.some((t) => t.id === tabParam) ? (tabParam as Tab) : "overview";
  const go = (t: Tab) => router.replace(t === "overview" ? pathname : `${pathname}?tab=${t}`, { scroll: false });

  return (
    <div className="min-h-screen bg-[#F6F1EA]">
      <header className="border-b border-farha-line bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <StoreLogo />
          <span className="rounded-full bg-[#F2C46D] px-2.5 py-1 text-[11px] font-bold text-farha-ink">لوحة تحكم تجريبية</span>
          <div className="ms-auto flex items-center gap-2">
            {confirmReset ? (
              <span className="flex items-center gap-1.5">
                <span className="hidden text-xs text-farha-cocoa sm:inline">ترجّع كل البيانات للأصل؟</span>
                <button
                  type="button"
                  onClick={() => {
                    resetDemo();
                    setConfirmReset(false);
                    showToast("رجعت بيانات النموذج للأصل");
                  }}
                  className="rounded-full bg-farha-ink px-3 py-2 text-xs font-bold text-white"
                >
                  أيوه، ارجع للأصل
                </button>
                <button type="button" onClick={() => setConfirmReset(false)} className="rounded-full px-3 py-2 text-xs text-farha-cocoa hover:bg-farha-sand">
                  إلغاء
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-farha-line px-3 py-2 text-xs font-semibold text-farha-cocoa hover:bg-farha-sand"
              >
                <ResetIcon />
                إعادة ضبط النموذج
              </button>
            )}
            <Link href={base} className="rounded-full bg-farha-berry px-4 py-2 text-xs font-bold text-white hover:bg-farha-berry-dark">
              افتح المتجر
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-5">
        <div role="note" className="mb-5 flex gap-3 rounded-2xl border border-[#E9B949] bg-[#FFF6DF] p-4 text-sm leading-relaxed text-[#5C3D00]">
          <AlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#B7791F]" />
          <p>
            <strong>معاينة تجريبية للوحة التحكم.</strong> مفيش تسجيل دخول ولا قاعدة بيانات — كل البيانات افتراضية، والتعديلات مؤقتة ومحفوظة في المتصفح ده بس، وتقدر ترجّعها للأصل في أي وقت.
            {catalogEdited && " (عندك تعديلات على المنتجات ظاهرة دلوقتي في المتجر.)"}
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
          <nav aria-label="أقسام لوحة التحكم" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
            <ul className="flex gap-2 lg:sticky lg:top-5 lg:flex-col">
              {tabs.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => go(t.id)}
                    aria-current={tab === t.id ? "page" : undefined}
                    className={`flex w-full shrink-0 items-center gap-2.5 whitespace-nowrap rounded-2xl px-4 py-3 text-sm font-semibold transition-colors ${
                      tab === t.id ? "bg-farha-ink text-white" : "bg-white text-farha-cocoa hover:text-farha-ink"
                    }`}
                  >
                    <t.icon className="h-[18px] w-[18px]" />
                    {t.label}
                    {t.store && (
                      <span className={`ms-auto hidden rounded-full px-1.5 py-0.5 text-[10px] lg:inline ${tab === t.id ? "bg-white/15" : "bg-farha-sand"}`}>
                        متجر متكامل
                      </span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            {tab === "overview" && <Overview go={go} />}
            {tab === "products" && <Products />}
            {tab === "categories" && <Categories />}
            {tab === "orders" && <Orders />}
            {tab === "customers" && <Customers />}
          </div>
        </div>
      </div>
    </div>
  );
}
