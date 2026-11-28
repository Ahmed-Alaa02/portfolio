"use client";

import Image from "next/image";
import Link from "next/link";
import { useGiftShop } from "./GiftShopContext";
import { BagIcon, MinusIcon, PlusIcon } from "./icons";
import { WhatsAppIcon } from "@/components/ui/WhatsAppButton";
import {
  availabilityLabel,
  categoryName,
  DEMO_STORE,
  formatEGP,
  type Availability,
  type Product,
} from "@/data/giftShop";
import { whatsappLink } from "@/config/site";

/** Product inquiry sent to Ahmed — clearly about the demo, not a real order. */
export const productInquiryLink = (product: Product) =>
  whatsappLink(
    [
      "أهلاً أحمد، بستفسر من نموذج متجر الهدايا التجريبي عن المنتج ده:",
      `• المنتج: ${product.name}`,
      `• السعر المعروض في النموذج: ${formatEGP(product.price)}`,
      "(ده استفسار عن المتجر التجريبي، مش طلب شراء حقيقي)",
    ].join("\n"),
  );

export function AvailabilityBadge({
  availability,
  className = "",
}: {
  availability: Availability;
  className?: string;
}) {
  const tone =
    availability === "available"
      ? "bg-[#E6EFE2] text-farha-sage"
      : availability === "limited"
        ? "bg-[#FBEBD3] text-[#8A5A12]"
        : "bg-[#EFE7E2] text-farha-cocoa";
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${tone} ${className}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {availabilityLabel[availability]}
    </span>
  );
}

export function QtyStepper({
  value,
  max,
  onChange,
  label,
  size = "md",
}: {
  value: number;
  max: number;
  onChange: (qty: number) => void;
  label: string;
  size?: "sm" | "md";
}) {
  const btn = size === "sm" ? "h-8 w-8" : "h-11 w-11";
  return (
    <div className="inline-flex items-center rounded-full border border-farha-line bg-white" role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="زوّد الكمية"
        className={`${btn} flex items-center justify-center rounded-full text-farha-ink hover:bg-farha-sand disabled:opacity-30 disabled:hover:bg-transparent`}
      >
        <PlusIcon />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        value={value}
        onChange={(e) => {
          const n = parseInt(e.target.value, 10);
          if (!Number.isNaN(n)) onChange(Math.max(1, Math.min(max, n)));
        }}
        aria-label="الكمية"
        className={`qty-input w-9 bg-transparent text-center font-bold text-farha-ink focus:outline-none ${size === "sm" ? "text-sm" : "text-base"}`}
      />
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="قلّل الكمية"
        className={`${btn} flex items-center justify-center rounded-full text-farha-ink hover:bg-farha-sand disabled:opacity-30 disabled:hover:bg-transparent`}
      >
        <MinusIcon />
      </button>
    </div>
  );
}

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { addToCart } = useGiftShop();
  const href = `${DEMO_STORE.basePath}/products/${product.id}`;
  const soldOut = product.availability === "out";

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-farha-line/70 bg-white shadow-[0_18px_40px_-32px_rgba(42,30,27,0.45)] transition-shadow hover:shadow-[0_24px_50px_-28px_rgba(42,30,27,0.5)]">
      <Link href={href} className="relative block aspect-square overflow-hidden bg-farha-sand">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          priority={priority}
          sizes="(min-width: 1024px) 280px, (min-width: 640px) 33vw, 50vw"
          className={`object-cover transition-transform duration-500 group-hover:scale-[1.04] ${soldOut ? "opacity-70 grayscale-[35%]" : ""}`}
        />
        <AvailabilityBadge availability={product.availability} className="absolute start-3 top-3 shadow-sm" />
      </Link>
      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <p className="text-[11px] font-semibold text-farha-rose">{categoryName(product.category)}</p>
        <h3 className="mt-1 text-[15px] sm:text-base font-bold leading-snug text-farha-ink">
          <Link href={href} className="hover:text-farha-berry">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-xs sm:text-[13px] leading-relaxed text-farha-cocoa">{product.short}</p>
        <div className="mt-auto pt-3">
          <p className="text-base sm:text-lg font-extrabold text-farha-berry">{formatEGP(product.price)}</p>
          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => addToCart(product.id)}
              disabled={soldOut}
              className="flex h-10 min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-farha-berry px-2 text-[12px] font-semibold text-white transition-colors hover:bg-farha-berry-dark disabled:cursor-not-allowed disabled:bg-farha-line disabled:text-farha-cocoa sm:px-3 sm:text-[13px]"
            >
              <BagIcon className="hidden h-4 w-4 shrink-0 sm:block" />
              {soldOut ? "غير متاح" : "أضف للسلة"}
            </button>
            <a
              href={productInquiryLink(product)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`استفسر على واتساب عن ${product.name} (نموذج تجريبي)`}
              title="استفسر على واتساب"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#25D366]/40 text-[#128C4B] hover:bg-[#25D366]/10"
            >
              <WhatsAppIcon className="h-[18px] w-[18px]" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
