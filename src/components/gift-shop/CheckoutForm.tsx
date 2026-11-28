"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { useGiftShop } from "./GiftShopContext";
import { OrderSummary } from "./CartView";
import { AlertIcon, CardIcon, CashIcon, CloseIcon } from "./icons";
import { DEMO_STORE, formatEGP, governorates, type PaymentMethod } from "@/data/giftShop";

const base = DEMO_STORE.basePath;

type Fields = {
  name: string;
  phone: string;
  email: string;
  governorate: string;
  area: string;
  address: string;
  notes: string;
};

const empty: Fields = { name: "", phone: "", email: "", governorate: "", area: "", address: "", notes: "" };

// Clearly fictional values for visitors who just want to try the flow.
const sample: Fields = {
  name: "عميل تجريبي",
  phone: "01000000000",
  email: "",
  governorate: "القاهرة",
  area: "منطقة افتراضية",
  address: "عنوان تجريبي للعرض فقط، شارع افتراضي",
  notes: "",
};

const validate = (f: Fields, ack: boolean) => {
  const e: Partial<Record<keyof Fields | "ack", string>> = {};
  if (f.name.trim().length < 3) e.name = "اكتب اسم من ٣ حروف على الأقل.";
  if (!/^01[0125]\d{8}$/.test(f.phone.replace(/\s|-/g, "")))
    e.phone = "رقم موبايل مصري من ١١ رقم يبدأ بـ 010 أو 011 أو 012 أو 015.";
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) e.email = "الإيميل مش مكتوب صح.";
  if (!f.governorate) e.governorate = "اختار المحافظة.";
  if (f.area.trim().length < 2) e.area = "اكتب المنطقة.";
  if (f.address.trim().length < 8) e.address = "اكتب العنوان بالتفصيل (٨ حروف على الأقل).";
  if (!ack) e.ack = "لازم توافق إن ده طلب تجريبي قبل ما تكمّل.";
  return e;
};

export default function CheckoutForm() {
  const { cartItems, total, placeOrder } = useGiftShop();
  const router = useRouter();
  const [fields, setFields] = useState<Fields>(empty);
  const [payment, setPayment] = useState<PaymentMethod>("cod");
  const [ack, setAck] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [paying, setPaying] = useState(false);
  const [processing, setProcessing] = useState(false);
  // Set once the order is placed so the "empty cart" state doesn't flash
  // between clearing the cart and navigating to the confirmation page.
  const [placed, setPlaced] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Errors are derived: shown live once the visitor has tried to submit.
  const errors = submitted ? validate(fields, ack) : {};

  if (cartItems.length === 0 && !placed) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="farha-display text-3xl font-bold text-farha-ink">مفيش منتجات في السلة</h1>
        <p className="mt-2 text-sm text-farha-cocoa">ضيف منتج للسلة الأول عشان تجرّب إتمام الطلب.</p>
        <Link
          href={`${base}/products`}
          className="mt-6 inline-flex rounded-full bg-farha-berry px-6 py-3 text-sm font-bold text-white hover:bg-farha-berry-dark"
        >
          تسوّق الهدايا
        </Link>
      </div>
    );
  }

  const set = (key: keyof Fields) => (e: { target: { value: string } }) =>
    setFields((f) => ({ ...f, [key]: e.target.value }));

  const finish = () => {
    setPlaced(true);
    // Nothing the visitor typed is kept: the demo order only records the
    // chosen governorate (from a fixed list) and the payment option.
    placeOrder({ governorate: fields.governorate, payment });
    setFields(empty);
    router.push(`${base}/order-confirmed`);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const errs = validate(fields, ack);
    const firstInvalid = Object.keys(errs)[0];
    if (firstInvalid) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstInvalid}"]`)?.focus();
      return;
    }
    if (payment === "online") setPaying(true);
    else finish();
  };

  const confirmSimulatedPayment = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setPaying(false);
      finish();
    }, 1200);
  };

  const inputCls = (key: keyof Fields) =>
    `mt-1.5 w-full rounded-2xl border bg-white px-4 py-3 text-[15px] text-farha-ink placeholder:text-farha-cocoa/50 focus:outline-none focus:ring-2 ${
      errors[key]
        ? "border-[#B42318] focus:ring-[#B42318]/15"
        : "border-farha-line focus:border-farha-berry focus:ring-farha-berry/15"
    }`;

  const err = (k: keyof Fields | "ack") =>
    errors[k] ? (
      <p id={`${k}-error`} className="mt-1.5 text-xs font-semibold text-[#B42318]">
        {errors[k]}
      </p>
    ) : null;

  const field = (
    key: keyof Fields,
    label: string,
    props: React.InputHTMLAttributes<HTMLInputElement> = {},
    optional = false,
  ) => (
    <div>
      <label htmlFor={`co-${key}`} className="text-sm font-semibold text-farha-ink">
        {label} {optional && <span className="font-normal text-farha-cocoa">(اختياري)</span>}
      </label>
      <input
        id={`co-${key}`}
        name={key}
        value={fields[key]}
        onChange={set(key)}
        autoComplete="off"
        aria-invalid={!!errors[key]}
        aria-describedby={errors[key] ? `${key}-error` : undefined}
        className={inputCls(key)}
        {...props}
      />
      {err(key)}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <h1 className="farha-display text-3xl font-bold text-farha-ink sm:text-4xl">إتمام الطلب</h1>

      <div
        role="alert"
        className="mt-5 flex gap-3 rounded-3xl border-2 border-[#E9B949] bg-[#FFF6DF] p-4 text-sm leading-relaxed text-[#5C3D00] sm:p-5"
      >
        <AlertIcon className="mt-0.5 h-6 w-6 shrink-0 text-[#B7791F]" />
        <div>
          <p className="font-bold">ده طلب تجريبي — متدخلش أي بيانات حقيقية أو حساسة.</p>
          <p className="mt-1">
            الطلب مش هيتبعت لأي محل ومفيش أي دفع حقيقي. البيانات اللي هتكتبها مش بتتحفظ ولا بتتبعت لأي مكان. استخدم بيانات وهمية أو اضغط «املأ ببيانات تجريبية».
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <form ref={formRef} onSubmit={submit} noValidate className="space-y-6">
          <fieldset aria-labelledby="co-customer" className="rounded-3xl border border-farha-line bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id="co-customer" className="farha-display text-xl font-bold text-farha-ink">بيانات العميل</h2>
              <button
                type="button"
                onClick={() => {
                  setFields(sample);
                  setAck(true);
                }}
                className="rounded-full bg-farha-sand px-4 py-2 text-xs font-bold text-farha-berry hover:bg-farha-blush"
              >
                املأ ببيانات تجريبية
              </button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {field("name", "الاسم", { placeholder: "اسم وهمي للتجربة" })}
              {field("phone", "رقم الموبايل", {
                type: "tel",
                inputMode: "numeric",
                dir: "ltr",
                placeholder: "01000000000",
                className: `${inputCls("phone")} text-end`,
              })}
              <div className="sm:col-span-2">
                {field("email", "الإيميل", { type: "email", dir: "ltr", placeholder: "demo@example.com", className: `${inputCls("email")} text-end` }, true)}
              </div>
            </div>
          </fieldset>

          <fieldset aria-labelledby="co-address" className="rounded-3xl border border-farha-line bg-white p-5 sm:p-6">
            <h2 id="co-address" className="farha-display text-xl font-bold text-farha-ink">عنوان التوصيل</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-governorate" className="text-sm font-semibold text-farha-ink">
                  المحافظة
                </label>
                <select
                  id="co-governorate"
                  name="governorate"
                  value={fields.governorate}
                  onChange={set("governorate")}
                  aria-invalid={!!errors.governorate}
                  aria-describedby={errors.governorate ? "governorate-error" : undefined}
                  className={inputCls("governorate")}
                >
                  <option value="">اختار المحافظة</option>
                  {governorates.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
                {err("governorate")}
              </div>
              {field("area", "المنطقة", { placeholder: "مثلاً: منطقة افتراضية" })}
              <div className="sm:col-span-2">{field("address", "العنوان بالتفصيل", { placeholder: "عنوان تجريبي" })}</div>
              <div className="sm:col-span-2">
                <label htmlFor="co-notes" className="text-sm font-semibold text-farha-ink">
                  رسالة الكارت أو ملاحظات <span className="font-normal text-farha-cocoa">(اختياري)</span>
                </label>
                <textarea
                  id="co-notes"
                  name="notes"
                  rows={3}
                  value={fields.notes}
                  onChange={set("notes")}
                  autoComplete="off"
                  placeholder="مثلاً: كل سنة وإنت طيب 🌷"
                  className={`${inputCls("notes")} resize-none`}
                />
              </div>
            </div>
          </fieldset>

          <fieldset aria-labelledby="co-payment" className="rounded-3xl border border-farha-line bg-white p-5 sm:p-6">
            <h2 id="co-payment" className="farha-display text-xl font-bold text-farha-ink">طريقة الدفع</h2>
            <div className="mt-4 grid gap-3">
              {(
                [
                  ["cod", "الدفع عند الاستلام", "تدفع كاش لمندوب التوصيل (تجريبي).", CashIcon],
                  ["online", "دفع أونلاين — محاكاة", "هتشوف صفحة دفع تجريبية من غير أي بيانات كارت ولا خصم حقيقي.", CardIcon],
                ] as const
              ).map(([value, title, hint, Icon]) => (
                <label
                  key={value}
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition-colors ${
                    payment === value ? "border-farha-berry bg-farha-blush/40" : "border-farha-line hover:border-farha-berry/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={value}
                    checked={payment === value}
                    onChange={() => setPayment(value)}
                    className="mt-1 h-4 w-4 accent-farha-berry"
                  />
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-farha-berry" />
                  <span>
                    <span className="block text-sm font-bold text-farha-ink">{title}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-farha-cocoa">{hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label className="flex cursor-pointer items-start gap-3 text-sm text-farha-ink">
              <input
                type="checkbox"
                name="ack"
                checked={ack}
                onChange={(e) => setAck(e.target.checked)}
                aria-invalid={!!errors.ack}
                aria-describedby={errors.ack ? "ack-error" : undefined}
                className="mt-0.5 h-5 w-5 shrink-0 accent-farha-berry"
              />
              <span>فاهم إن ده متجر تجريبي، والطلب افتراضي ومش هيتنفذ، ومدخلتش بيانات حقيقية.</span>
            </label>
            {err("ack")}
          </div>

          <button
            type="submit"
            className="flex h-14 w-full items-center justify-center rounded-full bg-farha-berry text-base font-bold text-white shadow-[0_14px_30px_-14px_rgba(122,46,58,0.8)] hover:bg-farha-berry-dark"
          >
            {payment === "online" ? "كمّل للدفع التجريبي" : "أكّد الطلب التجريبي"} · {formatEGP(total)}
          </button>
        </form>

        <div className="space-y-4 lg:sticky lg:top-24">
          <OrderSummary>
            <ul className="mt-5 space-y-3 border-t border-farha-line pt-4">
              {cartItems.map(({ product, qty, lineTotal }) => (
                <li key={product.id} className="flex items-center gap-3">
                  <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-farha-sand">
                    <Image src={product.images[0]} alt="" fill sizes="48px" className="object-cover" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block truncate font-semibold text-farha-ink">{product.name}</span>
                    <span className="text-farha-cocoa">× {qty}</span>
                  </span>
                  <span className="text-sm font-bold text-farha-ink">{formatEGP(lineTotal)}</span>
                </li>
              ))}
            </ul>
          </OrderSummary>
          <Link href={`${base}/cart`} className="block text-center text-sm font-semibold text-farha-berry hover:underline">
            ارجع للسلة
          </Link>
        </div>
      </div>

      {paying && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-[#2A1E1B]/60 p-0 sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pay-title"
        >
          <div className="w-full max-w-md rounded-t-[2rem] bg-white p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] shadow-2xl sm:rounded-[2rem]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="inline-block rounded bg-[#F2C46D] px-2 py-0.5 text-[11px] font-bold text-farha-ink">محاكاة</p>
                <h2 id="pay-title" className="farha-display mt-2 text-2xl font-bold text-farha-ink">
                  صفحة دفع تجريبية
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPaying(false)}
                disabled={processing}
                aria-label="إلغاء"
                className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-farha-sand"
              >
                <CloseIcon />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-farha-cocoa">
              في المتجر الحقيقي، العميل بيتحوّل هنا لبوابة دفع آمنة (زي بوابات الدفع المصرية) عشان يدفع بالكارت أو المحفظة. في النموذج ده مفيش بوابة دفع متوصلة، ومش هنطلب منك أي بيانات كارت.
            </p>
            <div className="mt-5 flex items-center justify-between rounded-2xl bg-farha-sand px-4 py-3">
              <span className="text-sm text-farha-cocoa">المبلغ (افتراضي)</span>
              <span className="text-lg font-extrabold text-farha-berry">{formatEGP(total)}</span>
            </div>
            <button
              type="button"
              onClick={confirmSimulatedPayment}
              disabled={processing}
              className="mt-5 flex h-12 w-full items-center justify-center rounded-full bg-farha-berry text-sm font-bold text-white hover:bg-farha-berry-dark disabled:opacity-70"
            >
              {processing ? "جاري محاكاة الدفع..." : "أكّد الدفع التجريبي"}
            </button>
            <button
              type="button"
              onClick={() => setPaying(false)}
              disabled={processing}
              className="mt-2 h-11 w-full rounded-full text-sm font-semibold text-farha-cocoa hover:bg-farha-sand"
            >
              ارجع واختار الدفع عند الاستلام
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
