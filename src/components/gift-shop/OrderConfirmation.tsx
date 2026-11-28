"use client";

import Link from "next/link";
import { useGiftShop } from "./GiftShopContext";
import { CheckIcon } from "./icons";
import { WhatsAppIcon } from "@/components/ui/WhatsAppButton";
import { DEMO_STORE, formatEGP, paymentLabel } from "@/data/giftShop";
import { WHATSAPP_MESSAGES, whatsappLink } from "@/config/site";

const base = DEMO_STORE.basePath;

export default function OrderConfirmation() {
  const { lastOrder } = useGiftShop();

  if (!lastOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="farha-display text-3xl font-bold text-farha-ink">مفيش طلب تجريبي حالي</h1>
        <p className="mt-2 text-sm text-farha-cocoa">
          الطلبات التجريبية مش بتتحفظ، فلو عملت تحديث للصفحة بتختفي. جرّب تعمل طلب جديد.
        </p>
        <Link
          href={`${base}/products`}
          className="mt-6 inline-flex rounded-full bg-farha-berry px-6 py-3 text-sm font-bold text-white hover:bg-farha-berry-dark"
        >
          تسوّق الهدايا
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <div className="rounded-[2rem] border border-farha-line bg-white p-6 text-center sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E6EFE2] text-farha-sage">
          <CheckIcon className="h-8 w-8" />
        </span>
        <p className="mt-5 inline-block rounded-full bg-[#F2C46D] px-3 py-1 text-xs font-bold text-farha-ink">
          طلب تجريبي — Demo order
        </p>
        <h1 className="farha-display mt-3 text-3xl font-bold text-farha-ink sm:text-4xl">تم استلام طلبك التجريبي!</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-farha-cocoa">
          ده طلب تجريبي في متجر افتراضي، ومش هيتنفذ ولا هيتبعت لأي محل، ومفيش أي مبلغ اتدفع أو اتخصم. ده بس شكل الصفحة اللي العميل بيشوفها بعد ما يطلب.
        </p>

        <dl className="mt-8 grid gap-3 text-sm sm:grid-cols-3">
          <div className="rounded-2xl bg-farha-sand/70 p-4">
            <dt className="text-farha-cocoa">رقم الطلب</dt>
            <dd className="mt-1 font-bold text-farha-ink" dir="ltr">#{lastOrder.id}</dd>
          </div>
          <div className="rounded-2xl bg-farha-sand/70 p-4">
            <dt className="text-farha-cocoa">طريقة الدفع</dt>
            <dd className="mt-1 font-bold text-farha-ink">{paymentLabel[lastOrder.payment]}</dd>
          </div>
          <div className="rounded-2xl bg-farha-sand/70 p-4">
            <dt className="text-farha-cocoa">الإجمالي (افتراضي)</dt>
            <dd className="mt-1 font-bold text-farha-berry">{formatEGP(lastOrder.total)}</dd>
          </div>
        </dl>

        <ul className="mt-6 divide-y divide-farha-line rounded-2xl border border-farha-line text-start text-sm">
          {lastOrder.items.map((i) => (
            <li key={i.productId} className="flex justify-between gap-4 px-4 py-3">
              <span className="text-farha-ink">
                {i.name} <span className="text-farha-cocoa">× {i.qty}</span>
              </span>
              <span className="font-semibold text-farha-ink">{formatEGP(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-8 rounded-2xl bg-farha-blush/50 p-5 text-start">
          <p className="font-bold text-farha-ink">شوف الطلب من ناحية صاحب المحل</p>
          <p className="mt-1 text-sm leading-relaxed text-farha-cocoa">
            الطلب ده ظهر دلوقتي في لوحة التحكم التجريبية، وتقدر تغيّر حالته من «جديد» لـ «بيتجهز» و«في الطريق».
          </p>
          <Link
            href={`${base}/admin?tab=orders`}
            className="mt-3 inline-flex rounded-full bg-farha-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-black"
          >
            افتح لوحة التحكم التجريبية
          </Link>
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href={`${base}/products`}
            className="rounded-full border border-farha-line px-6 py-3 text-sm font-bold text-farha-ink hover:border-farha-berry/40"
          >
            ارجع للمتجر
          </Link>
          <a
            href={whatsappLink(WHATSAPP_MESSAGES.giftShopDemo)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F7A40] px-6 py-3 text-sm font-bold text-white hover:bg-[#0B6635]"
          >
            <WhatsAppIcon className="h-5 w-5" />
            عايز متجر زي ده لبراندي
          </a>
        </div>
      </div>
    </div>
  );
}
