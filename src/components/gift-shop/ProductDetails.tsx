"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useGiftShop } from "./GiftShopContext";
import ProductCard, { AvailabilityBadge, productInquiryLink, QtyStepper } from "./ProductCard";
import { BagIcon, CheckIcon, GiftIcon, TruckIcon } from "./icons";
import { WhatsAppIcon } from "@/components/ui/WhatsAppButton";
import { categoryName, DEMO_STORE, formatEGP } from "@/data/giftShop";

const base = DEMO_STORE.basePath;

export default function ProductDetails({ id }: { id: string }) {
  const { getProduct, products, addToCart, maxQtyFor } = useGiftShop();
  const product = getProduct(id);
  const [active, setActive] = useState(0);
  const [qty, setQty] = useState(1);

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="farha-display text-3xl font-bold text-farha-ink">المنتج ده مش موجود</h1>
        <p className="mt-3 text-sm text-farha-cocoa">
          ممكن يكون اتحذف من لوحة التحكم التجريبية أو اتعمل له إعادة ضبط.
        </p>
        <Link
          href={`${base}/products`}
          className="mt-6 inline-flex rounded-full bg-farha-berry px-6 py-3 text-sm font-semibold text-white hover:bg-farha-berry-dark"
        >
          ارجع لكل المنتجات
        </Link>
      </div>
    );
  }

  const max = maxQtyFor(product);
  const soldOut = max === 0;
  const image = product.images[Math.min(active, product.images.length - 1)];
  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const add = () => {
    addToCart(product.id, qty);
    setQty(1);
  };

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-10">
        <nav aria-label="مسار التصفح" className="mb-5 text-xs text-farha-cocoa">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href={base} className="hover:text-farha-berry">الرئيسية</Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link href={`${base}/products?category=${product.category}`} className="hover:text-farha-berry">
                {categoryName(product.category)}
              </Link>
            </li>
            <li aria-hidden>/</li>
            <li aria-current="page" className="font-semibold text-farha-ink">{product.name}</li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Gallery */}
          <div>
            <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-farha-sand">
              <Image
                key={image}
                src={image}
                alt={`${product.name} — صورة ${active + 1}`}
                fill
                priority
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
            {product.images.length > 1 && (
              <div className="mt-3 flex gap-3" role="group" aria-label="صور المنتج">
                {product.images.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`اعرض الصورة ${i + 1}`}
                    aria-pressed={i === active}
                    className={`relative h-20 w-20 overflow-hidden rounded-2xl border-2 transition-colors ${
                      i === active ? "border-farha-berry" : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold text-farha-rose">{categoryName(product.category)}</span>
              <AvailabilityBadge availability={product.availability} />
            </div>
            <h1 className="farha-display mt-2 text-3xl font-bold leading-tight text-farha-ink sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-3 text-2xl font-extrabold text-farha-berry">{formatEGP(product.price)}</p>
            <p className="mt-1 text-xs text-farha-cocoa">سعر افتراضي للعرض فقط</p>

            <p className="mt-5 text-[15px] leading-loose text-farha-cocoa">{product.description}</p>

            <div className="mt-6 rounded-3xl border border-farha-line bg-white p-5">
              <h2 className="text-sm font-bold text-farha-ink">تفاصيل المنتج</h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {product.details.map((d) => (
                  <li key={d} className="flex items-center gap-2 text-sm text-farha-cocoa">
                    <CheckIcon className="h-4 w-4 shrink-0 text-farha-sage" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 hidden flex-wrap items-center gap-3 md:flex">
              {!soldOut && (
                <QtyStepper value={qty} max={max} onChange={setQty} label={`كمية ${product.name}`} />
              )}
              <button
                type="button"
                onClick={add}
                disabled={soldOut}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-farha-berry px-6 text-[15px] font-bold text-white shadow-[0_14px_30px_-14px_rgba(122,46,58,0.8)] hover:bg-farha-berry-dark disabled:cursor-not-allowed disabled:bg-farha-line disabled:text-farha-cocoa disabled:shadow-none"
              >
                <BagIcon />
                {soldOut ? "غير متاح حالياً" : `أضف للسلة · ${formatEGP(product.price * qty)}`}
              </button>
            </div>
            {!soldOut && max < 10 && (
              <p className="mt-2 hidden text-xs text-[#8A5A12] md:block">متبقي {max} قطع بس في المخزون (افتراضي).</p>
            )}

            <a
              href={productInquiryLink(product)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-[#25D366]/50 bg-[#25D366]/10 px-6 text-sm font-bold text-[#0F7A40] hover:bg-[#25D366]/15"
            >
              <WhatsAppIcon className="h-5 w-5" />
              {soldOut ? "اسأل عن التوفر على واتساب" : "استفسر عن المنتج على واتساب"}
            </a>
            <p className="mt-2 text-center text-[11px] text-farha-cocoa">
              الرسالة بتوصل لأحمد علاء (مطور النموذج) كاستفسار عن المتجر التجريبي — مش طلب شراء.
            </p>

            <ul className="mt-6 grid gap-3 text-sm text-farha-cocoa sm:grid-cols-2">
              <li className="flex items-center gap-2.5 rounded-2xl bg-farha-sand/70 px-4 py-3">
                <TruckIcon className="h-5 w-5 shrink-0 text-farha-rose" />
                توصيل لكل المحافظات (افتراضي)
              </li>
              <li className="flex items-center gap-2.5 rounded-2xl bg-farha-sand/70 px-4 py-3">
                <GiftIcon className="h-5 w-5 shrink-0 text-farha-rose" />
                تغليف هدايا وكارت برسالتك
              </li>
            </ul>
          </div>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related-title" className="mt-16">
            <h2 id="related-title" className="farha-display mb-5 text-2xl font-bold text-farha-ink">
              ممكن يعجبك كمان
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky buy bar on phones */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-farha-line bg-farha-cream/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur md:hidden">
        <div className="flex items-center gap-3">
          {!soldOut && (
            <QtyStepper value={qty} max={max} onChange={setQty} label={`كمية ${product.name}`} size="sm" />
          )}
          <button
            type="button"
            onClick={add}
            disabled={soldOut}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-farha-berry px-4 text-sm font-bold text-white disabled:bg-farha-line disabled:text-farha-cocoa"
          >
            <BagIcon className="h-[18px] w-[18px]" />
            {soldOut ? "غير متاح حالياً" : `أضف للسلة · ${formatEGP(product.price * qty)}`}
          </button>
        </div>
      </div>
      <div className="h-20 md:hidden" aria-hidden />
    </>
  );
}
