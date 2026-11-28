"use client";

import Image from "next/image";
import Link from "next/link";
import { useGiftShop } from "./GiftShopContext";
import { QtyStepper } from "./ProductCard";
import { ArrowIcon, BagIcon, TrashIcon } from "./icons";
import { DEMO_STORE, formatEGP } from "@/data/giftShop";

const base = DEMO_STORE.basePath;

export function OrderSummary({ children }: { children?: React.ReactNode }) {
  const { subtotal, delivery, total, cartCount } = useGiftShop();
  return (
    <div className="rounded-3xl border border-farha-line bg-white p-5 sm:p-6">
      <h2 className="farha-display text-xl font-bold text-farha-ink">ملخص الطلب</h2>
      <dl className="mt-4 space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-farha-cocoa">المنتجات ({cartCount})</dt>
          <dd className="font-semibold text-farha-ink">{formatEGP(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-farha-cocoa">التوصيل (رسوم افتراضية)</dt>
          <dd className="font-semibold text-farha-ink">{formatEGP(delivery)}</dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-farha-line pt-3 text-base">
          <dt className="font-bold text-farha-ink">الإجمالي</dt>
          <dd className="font-extrabold text-farha-berry">{formatEGP(total)}</dd>
        </div>
      </dl>
      {children}
    </div>
  );
}

export default function CartView() {
  const { cartItems, setQty, removeFromCart, maxQtyFor, showToast } = useGiftShop();

  if (cartItems.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-farha-blush text-farha-berry">
          <BagIcon className="h-7 w-7" />
        </span>
        <h1 className="farha-display mt-5 text-3xl font-bold text-farha-ink">السلة فاضية</h1>
        <p className="mt-2 text-sm text-farha-cocoa">اختار هدية من المنتجات وضيفها هنا.</p>
        <Link
          href={`${base}/products`}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-farha-berry px-6 py-3 text-sm font-bold text-white hover:bg-farha-berry-dark"
        >
          تسوّق الهدايا
          <ArrowIcon />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
      <h1 className="farha-display text-3xl font-bold text-farha-ink sm:text-4xl">السلة</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <ul className="divide-y divide-farha-line overflow-hidden rounded-3xl border border-farha-line bg-white">
          {cartItems.map(({ product, qty, lineTotal }) => (
            <li key={product.id} className="flex gap-4 p-4 sm:p-5">
              <Link
                href={`${base}/products/${product.id}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-farha-sand sm:h-28 sm:w-28"
              >
                <Image src={product.images[0]} alt={product.name} fill sizes="112px" className="object-cover" />
              </Link>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-bold leading-snug text-farha-ink">
                      <Link href={`${base}/products/${product.id}`} className="hover:text-farha-berry">
                        {product.name}
                      </Link>
                    </h2>
                    <p className="mt-0.5 text-sm text-farha-cocoa">{formatEGP(product.price)} للقطعة</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removeFromCart(product.id);
                      showToast(`اتشال «${product.name}» من السلة`);
                    }}
                    aria-label={`احذف ${product.name} من السلة`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-farha-cocoa hover:bg-farha-blush hover:text-farha-berry"
                  >
                    <TrashIcon />
                  </button>
                </div>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
                  <QtyStepper
                    value={qty}
                    max={maxQtyFor(product)}
                    onChange={(n) => setQty(product.id, n)}
                    label={`كمية ${product.name}`}
                    size="sm"
                  />
                  <p className="font-extrabold text-farha-ink">{formatEGP(lineTotal)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <div className="lg:sticky lg:top-24">
          <OrderSummary>
            <Link
              href={`${base}/checkout`}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-farha-berry text-[15px] font-bold text-white hover:bg-farha-berry-dark"
            >
              كمّل الطلب
              <ArrowIcon />
            </Link>
            <Link
              href={`${base}/products`}
              className="mt-3 block text-center text-sm font-semibold text-farha-berry hover:underline"
            >
              كمّل تسوّق
            </Link>
          </OrderSummary>
        </div>
      </div>
    </div>
  );
}
