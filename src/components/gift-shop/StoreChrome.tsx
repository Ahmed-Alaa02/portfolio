"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useGiftShop } from "./GiftShopContext";
import { BagIcon, CloseIcon, MenuIcon, SearchIcon } from "./icons";
import { categories, DEMO_NOTICE, DEMO_STORE } from "@/data/giftShop";
import { WHATSAPP_MESSAGES, whatsappLink } from "@/config/site";

const base = DEMO_STORE.basePath;

export function StoreLogo() {
  return (
    <Link href={base} className="flex items-center gap-2.5" aria-label="فرحة — الصفحة الرئيسية للمتجر التجريبي">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-farha-berry text-farha-cream">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden>
          <path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13" />
          <path d="M12 7c-1.5-3-5-3.5-5-1.2C7 7 9 7 12 7zM12 7c1.5-3 5-3.5 5-1.2C17 7 15 7 12 7z" />
        </svg>
      </span>
      <span className="leading-none">
        <span className="farha-display block text-2xl font-bold text-farha-ink">{DEMO_STORE.name}</span>
        <span className="mt-0.5 block text-[10px] tracking-[0.2em] text-farha-cocoa" dir="ltr">
          {DEMO_STORE.latinName.toUpperCase()} · GIFTS
        </span>
      </span>
    </Link>
  );
}

function SearchForm({ autoFocus = false, onDone }: { autoFocus?: boolean; onDone?: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const query = q.trim();
    router.push(query ? `${base}/products?q=${encodeURIComponent(query)}` : `${base}/products`);
    onDone?.();
  };

  return (
    <form role="search" onSubmit={submit} className="relative w-full">
      <label htmlFor={autoFocus ? "store-search-mobile" : "store-search"} className="sr-only">
        ابحث في المنتجات
      </label>
      <input
        id={autoFocus ? "store-search-mobile" : "store-search"}
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus={autoFocus}
        placeholder="دوّر على هدية..."
        className="w-full rounded-full border border-farha-line bg-white py-2.5 pe-11 ps-4 text-sm text-farha-ink placeholder:text-farha-cocoa/60 focus:border-farha-berry focus:outline-none focus:ring-2 focus:ring-farha-berry/15"
      />
      <button
        type="submit"
        aria-label="بحث"
        className="absolute inset-y-0 end-1 my-1 flex w-9 items-center justify-center rounded-full text-farha-cocoa hover:bg-farha-sand hover:text-farha-berry"
      >
        <SearchIcon className="h-[18px] w-[18px]" />
      </button>
    </form>
  );
}

export function StoreHeader() {
  const { cartCount } = useGiftShop();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // Close the menus after navigating (adjusting state during render).
  const [menusPath, setMenusPath] = useState(pathname);
  if (pathname !== menusPath) {
    setMenusPath(pathname);
    setMenuOpen(false);
    setSearchOpen(false);
  }

  const navLink = (href: string, label: string) => {
    const active = pathname === href;
    return (
      <Link
        href={href}
        className={`rounded-full px-3 py-2 text-sm transition-colors ${
          active ? "bg-farha-sand font-semibold text-farha-berry" : "text-farha-cocoa hover:text-farha-berry"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-farha-line/80 bg-farha-cream/95 backdrop-blur supports-[backdrop-filter]:bg-farha-cream/85">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:gap-6">
        <StoreLogo />

        <nav aria-label="أقسام المتجر" className="hidden flex-1 items-center gap-1 lg:flex">
          {navLink(base, "الرئيسية")}
          {navLink(`${base}/products`, "كل المنتجات")}
          {categories.slice(0, 3).map((c) => (
            <Link
              key={c.id}
              href={`${base}/products?category=${c.id}`}
              className="rounded-full px-3 py-2 text-sm text-farha-cocoa transition-colors hover:text-farha-berry"
            >
              {c.name}
            </Link>
          ))}
        </nav>

        <div className="ms-auto hidden w-64 md:block lg:ms-0">
          <SearchForm />
        </div>

        <div className="ms-auto flex items-center gap-1 md:ms-0">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="بحث"
            aria-expanded={searchOpen}
            className="flex h-11 w-11 items-center justify-center rounded-full text-farha-ink hover:bg-farha-sand md:hidden"
          >
            <SearchIcon />
          </button>
          <Link
            href={`${base}/cart`}
            aria-label={`السلة — ${cartCount} منتج`}
            className="relative flex h-11 w-11 items-center justify-center rounded-full text-farha-ink hover:bg-farha-sand"
          >
            <BagIcon className="h-[22px] w-[22px]" />
            {cartCount > 0 && (
              <span className="absolute end-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-farha-berry px-1 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="القائمة"
            aria-expanded={menuOpen}
            aria-controls="store-menu"
            className="flex h-11 w-11 items-center justify-center rounded-full text-farha-ink hover:bg-farha-sand lg:hidden"
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-farha-line px-4 py-3 md:hidden">
          <SearchForm autoFocus onDone={() => setSearchOpen(false)} />
        </div>
      )}

      {menuOpen && (
        <nav id="store-menu" aria-label="قائمة المتجر" className="border-t border-farha-line bg-farha-cream lg:hidden">
          <ul className="mx-auto grid max-w-6xl gap-1 px-4 py-3">
            <li>
              <Link href={base} className="block rounded-xl px-3 py-3 text-sm font-semibold text-farha-ink hover:bg-farha-sand">
                الرئيسية
              </Link>
            </li>
            <li>
              <Link href={`${base}/products`} className="block rounded-xl px-3 py-3 text-sm font-semibold text-farha-ink hover:bg-farha-sand">
                كل المنتجات
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`${base}/products?category=${c.id}`}
                  className="block rounded-xl px-3 py-3 text-sm text-farha-cocoa hover:bg-farha-sand"
                >
                  {c.name}
                </Link>
              </li>
            ))}
            <li className="mt-1 border-t border-farha-line pt-2">
              <Link href={`${base}/admin`} className="block rounded-xl px-3 py-3 text-sm text-farha-berry hover:bg-farha-sand">
                لوحة التحكم التجريبية
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

export function StoreFooter() {
  return (
    <footer className="mt-20 border-t border-farha-line bg-farha-sand/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-3">
          <StoreLogo />
          <p className="text-sm leading-relaxed text-farha-cocoa">
            {DEMO_STORE.tagline}. متجر افتراضي معمول كنموذج لعرض شكل وتجربة المتجر الإلكتروني.
          </p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-bold text-farha-ink">الأقسام</h2>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`${base}/products?category=${c.id}`} className="text-farha-cocoa hover:text-farha-berry">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-bold text-farha-ink">جرّب النموذج</h2>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href={`${base}/products`} className="text-farha-cocoa hover:text-farha-berry">
                كل المنتجات
              </Link>
            </li>
            <li>
              <Link href={`${base}/cart`} className="text-farha-cocoa hover:text-farha-berry">
                السلة
              </Link>
            </li>
            <li>
              <Link href={`${base}/admin`} className="text-farha-cocoa hover:text-farha-berry">
                لوحة التحكم التجريبية
              </Link>
            </li>
          </ul>
        </div>
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-farha-ink">عايز متجر زي ده؟</h2>
          <p className="text-sm leading-relaxed text-farha-cocoa">
            النموذج ده من تصميم وتنفيذ أحمد علاء. لو عندك محل أو براند، ممكن نعملك موقع بهوية البراند بتاعك.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/shops"
              className="rounded-full bg-farha-berry px-4 py-2 text-sm font-semibold text-white hover:bg-farha-berry-dark"
            >
              خدمات المواقع
            </Link>
            <a
              href={whatsappLink(WHATSAPP_MESSAGES.giftShopDemo)}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-farha-berry/30 px-4 py-2 text-sm font-semibold text-farha-berry hover:bg-white"
            >
              تواصل على واتساب
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-farha-line">
        <p className="mx-auto max-w-6xl px-4 py-5 text-center text-xs leading-relaxed text-farha-cocoa">
          {DEMO_NOTICE} الصور من Unsplash.
        </p>
      </div>
    </footer>
  );
}
