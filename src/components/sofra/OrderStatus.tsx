"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SOFRA_BRAND, orderFlow, orderStatusLabel, orderTypeLabel, paymentLabel } from "@/data/sofra";
import { formatTime } from "@/lib/format";
import { useSofra, useSofraCopy } from "./SofraContext";
import { ArrowIcon, CheckIcon, InfoIcon, WarnIcon } from "./icons";
import { Price, StarPattern, Wrap, btn, panel } from "./ui";

const base = SOFRA_BRAND.basePath;

export default function OrderStatus() {
  const { t, pick, lang } = useSofraCopy();
  const { ready, myOrders, getBranch } = useSofra();
  const code = useSearchParams().get("code") ?? "";
  const order = myOrders.find((o) => o.code === code);

  if (!ready) return <Wrap className="py-14"><div className="h-80 animate-pulse rounded-2xl bg-sofra-sand/70" aria-busy="true" /></Wrap>;
  if (!order) {
    return (
      <Wrap className="py-16">
        <h1 className="sofra-display text-[2.6rem] text-sofra-olive">{t.order.title}</h1>
        <p className="mt-6 flex items-start gap-2 rounded-xl bg-sofra-saffron-soft px-4 py-3 text-sm text-[#5B3F0B]">
          <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
          {t.order.notFound}
        </p>
        <Link href={`${base}/menu`} className={`${btn.olive} mt-6`}>
          {t.order.backToMenu}
        </Link>
      </Wrap>
    );
  }

  const branch = getBranch(order.branchId);
  const zone = branch?.zones.find((z) => z.id === order.zoneId);
  const flow = orderFlow[order.type];
  const step = flow.indexOf(order.status);

  return (
    <Wrap className="py-10 sm:py-14">
      <div className="mx-auto max-w-2xl">
        <div className="relative overflow-hidden rounded-[1.75rem] bg-sofra-olive px-6 py-8 text-center text-sofra-cream">
          <StarPattern color="#E3A72F" opacity={0.1} />
          <div className="relative">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sofra-saffron text-sofra-olive">
              <CheckIcon className="h-7 w-7" />
            </span>
            <h1 className="sofra-display mt-4 text-[2.1rem] leading-snug text-white">{t.order.placed}</h1>
            <p className="mt-1 text-sm text-sofra-cream/80">
              {pick(orderTypeLabel[order.type])}
              {branch && ` · ${pick(branch.name)}`}
              {order.table && ` · ${t.order.table(order.table)}`}
              {zone && ` · ${pick(zone.name)}`}
            </p>
            <p className="mt-5 text-xs text-sofra-cream/70">{t.order.code}</p>
            <p className="text-3xl font-bold tracking-wider text-white" dir="ltr" data-testid="order-code">
              {order.code}
            </p>
          </div>
        </div>

        {/* status timeline */}
        <div className={`${panel} mt-6 p-5`} data-testid="order-status" data-status={order.status}>
          {order.status === "cancelled" ? (
            <p className="flex items-center gap-2 font-bold text-sofra-terracotta-dark">
              <WarnIcon className="h-5 w-5" />
              {t.order.cancelled}
            </p>
          ) : (
            <ol className="grid grid-cols-4 gap-2">
              {flow.map((s, i) => (
                <li key={s} className="flex flex-col items-center gap-2 text-center" aria-current={i === step ? "step" : undefined}>
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                      i < step ? "bg-sofra-olive text-sofra-cream" : i === step ? "bg-sofra-terracotta text-white ring-4 ring-sofra-terracotta/20" : "bg-sofra-sand text-sofra-muted"
                    }`}
                  >
                    {i < step ? <CheckIcon className="h-4 w-4" /> : i + 1}
                  </span>
                  <span className={`text-xs ${i === step ? "font-bold text-sofra-ink" : "text-sofra-muted"}`}>{pick(orderStatusLabel[s])}</span>
                </li>
              ))}
            </ol>
          )}
          {order.readyFrom && order.status === "new" && (
            <p className="mt-4 text-center text-sm text-sofra-muted">{t.order.readyFrom(formatTime(order.readyFrom, lang))}</p>
          )}
        </div>

        <div className={`${panel} mt-6 p-5`}>
          <h2 className="font-bold">{t.order.items}</h2>
          <ul className="mt-3 divide-y divide-sofra-line text-sm">
            {order.lines.map((l, i) => (
              <li key={i} className="flex justify-between gap-3 py-2.5">
                <span>
                  {l.qty} × {pick(l.name)}
                  {(l.sizeLabel || l.extras.length > 0) && (
                    <span className="block text-xs text-sofra-muted">
                      {[l.sizeLabel && pick(l.sizeLabel), ...l.extras.map((x) => `+ ${pick(x.label)}`)].filter(Boolean).join(" · ")}
                    </span>
                  )}
                </span>
                <Price amount={l.unitPrice * l.qty} />
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1.5 border-t border-sofra-line pt-3 text-sm">
            {order.deliveryFee > 0 && (
              <div className="flex justify-between">
                <dt className="text-sofra-muted">{t.basket.deliveryFee}</dt>
                <dd>
                  <Price amount={order.deliveryFee} />
                </dd>
              </div>
            )}
            <div className="flex justify-between text-base font-bold">
              <dt>{t.basket.total}</dt>
              <dd>
                <Price amount={order.total} />
              </dd>
            </div>
            <div className="flex justify-between text-xs text-sofra-muted">
              <dt>{t.admin.payment}</dt>
              <dd>{pick(paymentLabel[order.payment])}</dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 space-y-2 rounded-2xl bg-sofra-sand/60 p-4 text-sm text-sofra-ink/80">
          <p className="flex items-start gap-2">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-sofra-terracotta" />
            {t.order.demoNote}
          </p>
          {order.type !== "dine-in" && (
            <p className="flex items-start gap-2">
              <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-sofra-terracotta" />
              {t.order.discarded}
            </p>
          )}
          <p className="flex items-start gap-2">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0 text-sofra-terracotta" />
            {t.demo.sessionOnly}
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`${base}/admin?tab=orders`} className={btn.olive}>
            {t.order.seeInAdmin}
            <ArrowIcon className="h-4 w-4" />
          </Link>
          <Link href={`${base}/menu`} className={btn.ghost}>
            {t.order.backToMenu}
          </Link>
        </div>
      </div>
    </Wrap>
  );
}
