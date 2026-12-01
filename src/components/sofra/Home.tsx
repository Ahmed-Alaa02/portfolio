"use client";

import Image from "next/image";
import Link from "next/link";
import { SOFRA_BRAND } from "@/data/sofra";
import { useSofra, useSofraCopy } from "./SofraContext";
import { ArrowIcon, CalendarIcon, MenuBookIcon, PinIcon, QrIcon, StoreIcon, TruckIcon } from "./icons";
import { startingPrice } from "./logic";
import { ArchImage, DishImage, Eyebrow, OpenStatus, Price, StarPattern, TagChip, Wrap, btn } from "./ui";

const base = SOFRA_BRAND.basePath;

function Hero() {
  const { t, pick } = useSofraCopy();
  const { branches } = useSofra();
  return (
    <section className="relative isolate flex min-h-[calc(100svh-6rem)] flex-col justify-end overflow-hidden bg-sofra-olive text-sofra-cream md:min-h-[44rem]">
      <Image src="/images/sofra/hero.webp" alt={t.home.heroAlt} fill priority sizes="100vw" className="-z-10 object-cover" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#14211a] via-[#14211a]/70 to-[#14211a]/25" />
      <Wrap className="pb-10 pt-28 sm:pb-14">
        <div className="max-w-2xl">
          <Eyebrow light>{t.home.eyebrow}</Eyebrow>
          <h1 className="sofra-display mt-5 text-balance text-[2.9rem] leading-[1.35] text-white sm:text-[4rem] lg:text-[4.6rem]">
            {t.home.title}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-sofra-cream/90 sm:text-lg">{t.home.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`${base}/menu`} className={btn.primary}>
              <MenuBookIcon className="h-5 w-5" />
              {t.home.order}
            </Link>
            <Link
              href={`${base}/reserve`}
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-sofra-cream/80 px-6 py-3 text-[15px] font-bold text-sofra-cream transition hover:bg-sofra-cream hover:text-sofra-olive"
            >
              <CalendarIcon className="h-5 w-5" />
              {t.home.reserve}
            </Link>
          </div>
        </div>
        <div className="mt-10 border-t border-white/20 pt-5" aria-label={t.home.statusTitle} role="group">
          <p className="mb-3 text-xs font-bold text-sofra-saffron">{t.home.statusTitle}</p>
          <ul className="grid gap-2 sm:grid-cols-3">
            {branches.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-black/20 px-3 py-2.5 backdrop-blur-sm" data-branch={b.id}>
                <span className="text-sm font-bold">{pick(b.area).split("،")[0].split(",")[0]}</span>
                <OpenStatus branch={b} tone="dark" />
              </li>
            ))}
          </ul>
        </div>
      </Wrap>
    </section>
  );
}

function Story() {
  const { t } = useSofraCopy();
  return (
    <section className="relative overflow-hidden py-20 sm:py-28">
      <StarPattern />
      <Wrap className="relative grid items-center gap-12 md:grid-cols-[1fr_1.1fr]">
        <div className="relative mx-auto w-full max-w-sm">
          <ArchImage src="/images/sofra/story.webp" alt={t.home.storyAlt} sizes="(min-width: 768px) 380px, 80vw" className="aspect-[4/5] w-full" />
          <div className="absolute -bottom-6 -start-4 w-40 sm:-start-10 sm:w-48">
            <ArchImage src="/images/sofra/koshari.webp" alt="" sizes="200px" className="aspect-[3/4] w-full border-4 border-sofra-cream" />
          </div>
        </div>
        <div>
          <Eyebrow>{t.home.storyEyebrow}</Eyebrow>
          <h2 className="sofra-display mt-4 text-[2.1rem] leading-[1.45] text-sofra-olive sm:text-[2.7rem]">{t.home.storyTitle}</h2>
          <p className="mt-5 max-w-xl text-[15px] leading-8 text-sofra-ink/85 sm:text-base">{t.home.storyBody}</p>
          <p className="sofra-display mt-8 border-s-4 border-sofra-saffron ps-5 text-2xl leading-relaxed text-sofra-terracotta">{t.home.storyQuote}</p>
        </div>
      </Wrap>
    </section>
  );
}

function Signature() {
  const { t, pick } = useSofraCopy();
  const { menuDishes } = useSofra();
  const dishes = menuDishes.filter((d) => d.signature).slice(0, 5);
  if (!dishes.length) return null;
  const [lead, ...rest] = dishes;
  return (
    <section className="bg-sofra-paper py-20 sm:py-24">
      <Wrap>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Eyebrow>{t.home.signatureEyebrow}</Eyebrow>
            <h2 className="sofra-display mt-3 text-[2.3rem] leading-snug text-sofra-olive sm:text-[3rem]">{t.home.signatureTitle}</h2>
            <p className="mt-2 text-sofra-muted">{t.home.signatureLead}</p>
          </div>
          <Link href={`${base}/menu`} className="inline-flex items-center gap-2 font-bold text-sofra-terracotta hover:text-sofra-terracotta-dark">
            {t.home.fullMenu}
            <ArrowIcon className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_1fr]">
          <Link href={`${base}/menu?dish=${lead.id}`} className="group relative block overflow-hidden rounded-3xl">
            <DishImage dish={lead} sizes="(min-width: 1024px) 560px, 100vw" className="aspect-[4/3.4] w-full transition duration-500 group-hover:scale-[1.02]" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-6 pt-20 text-white">
              <span className="font-bold text-sofra-saffron">01</span>
              <h3 className="sofra-display mt-1 text-3xl">{pick(lead.name)}</h3>
              <p className="mt-2 max-w-md text-sm leading-7 text-white/85">{pick(lead.description)}</p>
              <p className="mt-3 font-bold">
                {t.common.from} <Price amount={startingPrice(lead)} />
              </p>
            </div>
          </Link>
          <ol className="divide-y divide-sofra-line border-y border-sofra-line">
            {rest.map((d, i) => (
              <li key={d.id}>
                <Link href={`${base}/menu?dish=${d.id}`} className="group flex items-center gap-4 py-4">
                  <span className="w-8 shrink-0 text-sm font-bold text-sofra-terracotta">{String(i + 2).padStart(2, "0")}</span>
                  <DishImage dish={d} sizes="96px" className="h-20 w-20 shrink-0 rounded-t-full rounded-b-xl text-[9px]" />
                  <span className="min-w-0 flex-1">
                    <span className="sofra-display block text-xl leading-snug text-sofra-olive group-hover:text-sofra-terracotta">{pick(d.name)}</span>
                    <span className="mt-1 line-clamp-1 block text-sm text-sofra-muted">{pick(d.description)}</span>
                    <span className="mt-1.5 flex flex-wrap gap-1">
                      {d.tags.slice(0, 2).map((tag) => (
                        <TagChip key={tag} tag={tag} />
                      ))}
                    </span>
                  </span>
                  <Price amount={startingPrice(d)} className="shrink-0 font-bold text-sofra-ink" />
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </Wrap>
    </section>
  );
}

function Categories() {
  const { t, pick } = useSofraCopy();
  const { categories, menuDishes } = useSofra();
  const shown = categories.filter((c) => c.active && menuDishes.some((d) => d.category === c.id));
  return (
    <section className="py-16 sm:py-20">
      <Wrap>
        <h2 className="sofra-display text-[2rem] text-sofra-olive">{t.home.categoriesTitle}</h2>
        <ul className="no-scrollbar -mx-4 mt-6 flex gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-6">
          {shown.map((c) => {
            const cover = menuDishes.find((d) => d.category === c.id && d.image) ?? menuDishes.find((d) => d.category === c.id)!;
            return (
              <li key={c.id} className="w-32 shrink-0 sm:w-auto">
                <Link href={`${base}/menu#cat-${c.id}`} className="group block text-center">
                  <DishImage dish={cover} sizes="180px" className="mx-auto aspect-[3/4] w-full rounded-t-full rounded-b-2xl text-[10px] transition group-hover:-translate-y-1" />
                  <span className="mt-3 block text-sm font-bold text-sofra-ink group-hover:text-sofra-terracotta">{pick(c.name)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </Wrap>
    </section>
  );
}

function Ways() {
  const { t } = useSofraCopy();
  const icons = [StoreIcon, TruckIcon, QrIcon];
  return (
    <section className="relative overflow-hidden bg-sofra-olive py-20 text-sofra-cream sm:py-24">
      <StarPattern color="#E3A72F" opacity={0.08} />
      <Wrap className="relative">
        <h2 className="sofra-display max-w-xl text-[2.2rem] leading-snug text-white sm:text-[2.8rem]">{t.home.waysTitle}</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {t.home.ways.map((w, i) => {
            const Icon = icons[i];
            return (
              <li key={w.title} className="relative border-t border-white/20 pt-6">
                <span className="absolute -top-3 start-0 bg-sofra-olive pe-3 text-xs font-bold text-sofra-saffron">0{i + 1}</span>
                <Icon className="h-9 w-9 text-sofra-saffron" />
                <h3 className="mt-4 text-xl font-bold text-white">{w.title}</h3>
                <p className="mt-2 text-sm leading-7 text-sofra-cream/80">{w.body}</p>
                {i === 2 && (
                  <Link
                    href={`${base}/menu?table=12&branch=zamalek`}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-sofra-saffron px-4 py-2 text-sm font-bold text-sofra-olive hover:brightness-105"
                  >
                    <QrIcon className="h-4 w-4" />
                    {t.home.tryTable}
                    <span className="rounded bg-sofra-olive/15 px-1.5 text-[10px]">{t.demo.tag}</span>
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </Wrap>
    </section>
  );
}

function BranchesPreview() {
  const { t, pick } = useSofraCopy();
  const { branches } = useSofra();
  return (
    <section className="py-20 sm:py-24">
      <Wrap>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="sofra-display text-[2.3rem] text-sofra-olive sm:text-[2.8rem]">{t.home.branchesTitle}</h2>
          <Link href={`${base}/branches`} className="inline-flex items-center gap-2 font-bold text-sofra-terracotta hover:text-sofra-terracotta-dark">
            {t.home.allBranches}
            <ArrowIcon className="h-4 w-4" />
          </Link>
        </div>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {branches.map((b) => (
            <li key={b.id}>
              <Link href={`${base}/branches#${b.id}`} className="group block">
                <ArchImage src={b.image} alt={pick(b.name)} sizes="(min-width: 768px) 360px, 100vw" className="aspect-[4/4.4] w-full" />
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="sofra-display text-2xl text-sofra-olive group-hover:text-sofra-terracotta">{pick(b.name)}</h3>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-sofra-muted">
                  <PinIcon className="h-4 w-4" />
                  {pick(b.area)}
                </p>
                <OpenStatus branch={b} className="mt-3" />
              </Link>
            </li>
          ))}
        </ul>
      </Wrap>
    </section>
  );
}

function ReserveBand() {
  const { t } = useSofraCopy();
  return (
    <section className="pb-20">
      <Wrap>
        <div className="relative overflow-hidden rounded-[2rem] bg-sofra-terracotta px-6 py-12 text-white sm:px-12">
          <StarPattern color="#FFFFFF" opacity={0.1} />
          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="sofra-display text-[2.2rem] leading-snug sm:text-[2.8rem]">{t.home.reserveTitle}</h2>
              <p className="mt-2 max-w-md text-white/90">{t.home.reserveBody}</p>
            </div>
            <Link href={`${base}/reserve`} className={`${btn.olive} shrink-0`}>
              <CalendarIcon className="h-5 w-5" />
              {t.home.reserve}
            </Link>
          </div>
        </div>
      </Wrap>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Hero />
      <Story />
      <Signature />
      <Categories />
      <Ways />
      <BranchesPreview />
      <ReserveBand />
    </>
  );
}
