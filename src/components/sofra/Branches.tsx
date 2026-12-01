"use client";

import Link from "next/link";
import { SOFRA_BRAND } from "@/data/sofra";
import { formatEGP, formatTime } from "@/lib/format";
import { useSofra, useSofraCopy } from "./SofraContext";
import { CalendarIcon, InfoIcon, MenuBookIcon, PinIcon, TruckIcon } from "./icons";
import { toMinutes } from "./logic";
import { ArchImage, OpenStatus, Wrap, btn } from "./ui";

const base = SOFRA_BRAND.basePath;
/** Saturday-first, as Egyptian restaurants list their week. */
const ORDER = [6, 0, 1, 2, 3, 4, 5];

export default function Branches() {
  const { t, pick, lang } = useSofraCopy();
  const { branches, ready, now } = useSofra();
  const todayIdx = ready ? now.getDay() : -1;
  return (
    <Wrap className="py-10 sm:py-14">
      <h1 className="sofra-display text-[2.8rem] leading-tight text-sofra-olive">{t.branches.title}</h1>
      <p className="mt-2 max-w-2xl text-sm text-sofra-muted">{t.branches.lead}</p>

      <div className="mt-12 space-y-20">
        {branches.map((b, i) => (
          <article key={b.id} id={b.id} className="grid scroll-mt-28 items-start gap-8 md:grid-cols-2 md:gap-12" data-branch={b.id}>
            <ArchImage
              src={b.image}
              alt={pick(b.name)}
              sizes="(min-width: 768px) 520px, 100vw"
              className={`aspect-[4/4.3] w-full ${i % 2 ? "md:order-2" : ""}`}
            />
            <div>
              <h2 className="sofra-display text-[2.4rem] leading-snug text-sofra-olive">{pick(b.name)}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-sofra-muted">
                <PinIcon className="h-4 w-4" />
                {pick(b.area)}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <OpenStatus branch={b} />
                {!b.acceptingOrders && (
                  <span className="rounded-full bg-[#F6DDD3] px-2.5 py-1 text-xs font-bold text-sofra-terracotta-dark">{t.branches.paused}</span>
                )}
              </div>
              <ul className="mt-4 flex flex-wrap gap-2">
                {b.features.map((f) => (
                  <li key={f.en} className="rounded-full border border-sofra-line px-3 py-1 text-xs font-bold text-sofra-ink/80">
                    {pick(f)}
                  </li>
                ))}
              </ul>

              <table className="mt-6 w-full text-sm">
                <caption className="mb-2 text-start font-bold text-sofra-ink">{t.common.hoursTitle}</caption>
                <tbody>
                  {ORDER.map((d) => {
                    const h = b.week[d];
                    const late = h && toMinutes(h.close) <= toMinutes(h.open);
                    return (
                      <tr key={d} className={`border-t border-sofra-line ${d === todayIdx ? "bg-sofra-saffron-soft/60 font-bold" : ""}`}>
                        <th scope="row" className="px-2 py-2 text-start font-normal">
                          {t.common.week[d]}
                          {d === todayIdx && <span className="ms-2 text-xs text-sofra-terracotta">({t.common.today})</span>}
                        </th>
                        <td className="px-2 py-2 text-end">
                          {h ? (
                            <>
                              {formatTime(h.open, lang)} – {formatTime(h.close, lang)}
                              {late && <span className="ms-1 text-xs text-sofra-muted">({t.admin.afterMidnight})</span>}
                            </>
                          ) : (
                            <span className="text-sofra-terracotta">{t.common.closedDay}</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="mt-6">
                <h3 className="flex items-center gap-2 text-sm font-bold">
                  <TruckIcon className="h-4 w-4 text-sofra-terracotta" />
                  {t.branches.deliveryZones}
                </h3>
                {b.delivery ? (
                  <ul className="mt-2 flex flex-wrap gap-2 text-xs">
                    {b.zones.map((z) => (
                      <li key={z.id} className="rounded-lg bg-sofra-sand px-2.5 py-1">
                        {pick(z.name)} · {formatEGP(z.fee, lang)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-sofra-muted">{t.branches.noDelivery}</p>
                )}
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link href={`${base}/reserve?branch=${b.id}`} className={btn.primary}>
                  <CalendarIcon className="h-5 w-5" />
                  {t.branches.reserveHere}
                </Link>
                <Link href={`${base}/menu`} className={btn.outline}>
                  <MenuBookIcon className="h-5 w-5" />
                  {t.branches.orderHere}
                </Link>
              </div>
              <p className="mt-4 flex items-start gap-1.5 text-xs text-sofra-muted">
                <InfoIcon className="mt-px h-3.5 w-3.5 shrink-0" />
                {t.branches.location} {t.branches.noPhone}
              </p>
            </div>
          </article>
        ))}
      </div>
    </Wrap>
  );
}
