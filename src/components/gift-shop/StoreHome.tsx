"use client";

import Image from "next/image";
import Link from "next/link";
import { useGiftShop } from "./GiftShopContext";
import ProductCard from "./ProductCard";
import { ArrowIcon, GiftIcon, TruckIcon } from "./icons";
import { WhatsAppIcon } from "@/components/ui/WhatsAppButton";
import { categories, DEMO_STORE } from "@/data/giftShop";

const base = DEMO_STORE.basePath;

export default function StoreHome() {
  const { products } = useGiftShop();
  const featured = products.filter((p) => p.featured).slice(0, 6);
  const countFor = (id: string) => products.filter((p) => p.category === id).length;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 pb-12 pt-8 sm:pt-12 lg:grid-cols-2 lg:gap-12 lg:pb-20">
          <div className="order-2 lg:order-1">
            <p className="inline-flex items-center gap-2 rounded-full bg-farha-blush px-3 py-1 text-xs font-semibold text-farha-berry">
              <GiftIcon className="h-4 w-4" />
              هدايا لكل مناسبة
            </p>
            <h1 className="farha-display mt-4 text-[2.15rem] font-bold leading-[1.25] text-farha-ink sm:text-5xl">
              هدية حلوة، <span className="text-farha-berry">بتوصل في وقتها</span>
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-farha-cocoa sm:text-base">
              بوكسات هدايا وورد وشوكولاتة وهدايا بالاسم — اختار اللي يناسبك، وضيف رسالتك، وإحنا نجهّزها بتغليف يليق بالمناسبة.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`${base}/products`}
                className="inline-flex items-center gap-2 rounded-full bg-farha-berry px-6 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-14px_rgba(122,46,58,0.8)] hover:bg-farha-berry-dark"
              >
                تسوّق الهدايا
                <ArrowIcon />
              </Link>
              <Link
                href={`${base}/products?category=personalized`}
                className="inline-flex items-center gap-2 rounded-full border border-farha-ink/15 bg-white px-6 py-3.5 text-sm font-bold text-farha-ink hover:border-farha-berry/40"
              >
                هدايا بالاسم
              </Link>
            </div>
            <ul className="mt-8 grid max-w-md grid-cols-2 gap-3 text-[13px] text-farha-cocoa">
              <li className="flex items-center gap-2 rounded-2xl bg-white/70 px-3 py-2.5">
                <TruckIcon className="h-5 w-5 shrink-0 text-farha-rose" />
                توصيل لكل المحافظات
              </li>
              <li className="flex items-center gap-2 rounded-2xl bg-white/70 px-3 py-2.5">
                <WhatsAppIcon className="h-5 w-5 shrink-0 text-[#128C4B]" />
                استفسار سريع على واتساب
              </li>
            </ul>
          </div>

          <div className="relative order-1 lg:order-2">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-farha-sand shadow-[0_40px_80px_-40px_rgba(42,30,27,0.55)] sm:aspect-[16/11]">
              <Image
                src="/images/gift-shop/hero.webp"
                alt="إيدين بتقدّم بوكس هدية مربوط بشريطة بينك"
                fill
                priority
                quality={70}
                sizes="(min-width: 1024px) 560px, 100vw"
                className="object-cover"
              />
            </div>
            <div className="absolute -bottom-5 start-4 hidden rounded-2xl bg-white px-4 py-3 shadow-xl sm:block">
              <p className="text-xs text-farha-cocoa">مع كل هدية</p>
              <p className="text-sm font-bold text-farha-ink">كارت إهداء برسالتك</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section aria-labelledby="cats-title" className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <h2 id="cats-title" className="farha-display text-2xl font-bold text-farha-ink sm:text-3xl">
            تسوّق حسب القسم
          </h2>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.id}>
              <Link
                href={`${base}/products?category=${c.id}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-farha-sand sm:aspect-[4/4.4]"
              >
                <Image
                  src={c.image}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 270px, 50vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-[#2A1E1B]/80 via-[#2A1E1B]/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <span className="farha-display block text-xl font-bold">{c.name}</span>
                  <span className="mt-0.5 block text-xs text-white/80">
                    {c.blurb} · {countFor(c.id)} منتجات
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured */}
      <section aria-labelledby="featured-title" className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 id="featured-title" className="farha-display text-2xl font-bold text-farha-ink sm:text-3xl">
              الأكثر طلباً
            </h2>
            <p className="mt-1 text-sm text-farha-cocoa">اختيارات بيحبها عملاؤنا (في النموذج التجريبي).</p>
          </div>
          <Link href={`${base}/products`} className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-farha-berry hover:underline">
            كل المنتجات
            <ArrowIcon />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* How ordering works */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-4 rounded-[2rem] bg-farha-berry p-6 text-white sm:grid-cols-3 sm:p-10">
          {[
            ["١", "اختار الهدية", "تصفّح الأقسام أو دوّر على اللي في بالك."],
            ["٢", "ضيف للسلة", "حدّد الكمية وكمّل بياناتك في خطوة واحدة."],
            ["٣", "أكّد الطلب", "ادفع عند الاستلام أو أونلاين (في النموذج: محاكاة فقط)."],
          ].map(([n, title, text]) => (
            <div key={n} className="flex gap-4">
              <span className="farha-display flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15 text-xl font-bold">
                {n}
              </span>
              <div>
                <h3 className="font-bold">{title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-white/80">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
