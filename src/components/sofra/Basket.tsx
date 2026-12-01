"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type ReactNode } from "react";
import { WhatsAppIcon } from "@/components/ui/WhatsAppButton";
import { whatsappLink } from "@/config/site";
import { isEgyptianMobile, isPlausibleName } from "@/components/demo-kit/session";
import { formatEGP, formatTime } from "@/lib/format";
import { SOFRA_BRAND, orderTypeLabel, paymentLabel, type Branch, type PaymentMethod } from "@/data/sofra";
import { useSofra, useSofraCopy, type BasketItem } from "./SofraContext";
import { BellIcon, InfoIcon, QrIcon, StoreIcon, TruckIcon, WarnIcon } from "./icons";
import { branchStatus } from "./logic";
import { DishImage, OpenStatus, Price, Stepper, Wrap, btn, field, panel } from "./ui";

const base = SOFRA_BRAND.basePath;

function Lines() {
  const { t, pick } = useSofraCopy();
  const { basket, setQty } = useSofra();
  return (
    <ul className="divide-y divide-sofra-line" data-testid="basket-lines">
      {basket.map((l: BasketItem) => {
        const size = l.dish.sizes?.find((s) => s.id === l.sizeId);
        const extras = (l.dish.extras ?? []).filter((x) => l.extras.includes(x.id));
        return (
          <li key={l.key} className="flex gap-3 py-4" data-line={l.dishId}>
            <DishImage dish={l.dish} sizes="64px" className="h-16 w-16 shrink-0 rounded-xl text-[8px]" />
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-3">
                <p className="font-bold text-sofra-ink">{pick(l.dish.name)}</p>
                <Price amount={l.lineTotal} className={`font-bold ${l.unavailable ? "text-sofra-muted line-through" : "text-sofra-olive"}`} />
              </div>
              {(size || extras.length > 0) && (
                <p className="mt-0.5 text-xs text-sofra-muted">
                  {[size && pick(size.label), ...extras.map((x) => `+ ${pick(x.label)}`)].filter(Boolean).join(" · ")}
                </p>
              )}
              {l.unavailable ? (
                <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-sofra-terracotta-dark">
                  <WarnIcon className="h-4 w-4" />
                  {t.basket.unavailable}
                  <button type="button" onClick={() => setQty(l.key, 0)} className="ms-1 underline underline-offset-2">
                    {t.common.remove}
                  </button>
                </p>
              ) : (
                <div className="mt-2 flex items-center justify-between">
                  <Stepper value={l.qty} onChange={(v) => setQty(l.key, v)} min={0} label={`${t.common.qty}: ${pick(l.dish.name)}`} size="sm" />
                  <span className="text-xs text-sofra-muted">
                    <Price amount={l.unitPrice} /> × {l.qty}
                  </span>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Totals({ fee }: { fee: number | null }) {
  const { t } = useSofraCopy();
  const { basketSubtotal } = useSofra();
  return (
    <dl className="space-y-2 text-sm" data-testid="totals">
      <div className="flex justify-between">
        <dt className="text-sofra-muted">{t.basket.subtotal}</dt>
        <dd data-value={basketSubtotal}>
          <Price amount={basketSubtotal} />
        </dd>
      </div>
      {fee !== null && (
        <div className="flex justify-between">
          <dt className="text-sofra-muted">{t.basket.deliveryFee}</dt>
          <dd data-value={fee}>
            <Price amount={fee} />
          </dd>
        </div>
      )}
      <div className="flex justify-between border-t border-sofra-line pt-3 text-base font-bold">
        <dt>{t.basket.total}</dt>
        <dd data-value={basketSubtotal + (fee ?? 0)} data-testid="total">
          <Price amount={basketSubtotal + (fee ?? 0)} />
        </dd>
      </div>
      <p className="pt-1 text-xs text-sofra-muted">{t.basket.taxNote}</p>
    </dl>
  );
}

function Choice({ checked, onChange, children, name, value, disabled }: { checked: boolean; onChange: () => void; children: ReactNode; name: string; value: string; disabled?: boolean }) {
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-3.5 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sofra-terracotta/40 ${
        checked ? "border-sofra-olive bg-sofra-olive-soft/60" : disabled ? "cursor-not-allowed border-dashed border-sofra-line opacity-60" : "border-sofra-line bg-sofra-paper hover:border-sofra-olive/40"
      }`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} disabled={disabled} className="sr-only" />
      {children}
    </label>
  );
}

/** Items, type and total only: never the visitor's name, phone or address. */
function whatsappOrder(
  t: ReturnType<typeof useSofraCopy>["t"],
  pick: ReturnType<typeof useSofraCopy>["pick"],
  lang: "ar" | "en",
  basket: BasketItem[],
  typeLabel: string,
  place: string,
  total: number,
) {
  const lines = basket
    .filter((l) => !l.unavailable)
    .map((l) => {
      const size = l.dish.sizes?.find((s) => s.id === l.sizeId);
      const extras = (l.dish.extras ?? []).filter((x) => l.extras.includes(x.id)).map((x) => pick(x.label));
      return `• ${l.qty} × ${pick(l.dish.name)}${size ? ` (${pick(size.label)})` : ""}${extras.length ? ` + ${extras.join("، ")}` : ""}: ${formatEGP(l.lineTotal, lang)}`;
    });
  return [t.basket.waHeader, "", ...lines, "", `${t.basket.waType}: ${typeLabel}${place ? ` · ${place}` : ""}`, `${t.basket.waTotal}: ${formatEGP(total, lang)}`].join("\n");
}

function TableCheckout() {
  const { t, pick } = useSofraCopy();
  const { table, getBranch, placeOrder, basketSubtotal, basket } = useSofra();
  const router = useRouter();
  const branch = getBranch(table!.branchId)!;
  const blocked = basket.some((l) => l.unavailable) || basketSubtotal === 0;
  return (
    <div className={`${panel} p-5`}>
      <p className="flex items-center gap-2 font-bold text-sofra-olive">
        <QrIcon className="h-5 w-5" />
        {t.menu.tableTitle(table!.table)} · {pick(branch.name)}
      </p>
      <p className="mt-2 text-sm text-sofra-muted">{t.menu.tableBody(pick(branch.name))}</p>
      <div className="mt-5">
        <Totals fee={null} />
      </div>
      <p className="mt-4 text-sm text-sofra-muted">{pick(paymentLabel["pay-at-table"])}</p>
      <button
        type="button"
        className={`${btn.primary} mt-5 w-full`}
        disabled={blocked}
        onClick={() => {
          const order = placeOrder({ type: "dine-in", branchId: branch.id, payment: "pay-at-table" });
          if (order) router.push(`${base}/order?code=${order.code}`);
        }}
      >
        <BellIcon className="h-5 w-5" />
        {t.basket.sendWaiter}
      </button>
      <p className="mt-3 flex items-start gap-2 text-xs text-sofra-muted">
        <InfoIcon className="mt-px h-4 w-4 shrink-0" />
        {t.menu.tableDemo}
      </p>
    </div>
  );
}

function Checkout() {
  const { t, pick, lang } = useSofraCopy();
  const { branches, basket, basketSubtotal, placeOrder, now } = useSofra();
  const router = useRouter();
  const orderable = (b: Branch) => b.acceptingOrders;
  const [type, setType] = useState<"pickup" | "delivery">("pickup");
  const [branchId, setBranchId] = useState(() => branches.find(orderable)?.id ?? "");
  const [zone, setZone] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("cash");
  const [ack, setAck] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const zones = branches.filter((b) => b.delivery && b.acceptingOrders).flatMap((b) => b.zones.map((z) => ({ ...z, branch: b })));
  const chosenZone = zones.find((z) => `${z.branch.id}:${z.id}` === zone);
  const branch = type === "pickup" ? branches.find((b) => b.id === branchId) : chosenZone?.branch;
  const fee = type === "delivery" ? (chosenZone?.fee ?? 0) : null;
  const status = branch ? branchStatus(branch, now) : null;
  const blocked = basket.some((l) => l.unavailable) || basketSubtotal === 0;
  const total = basketSubtotal + (fee ?? 0);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (type === "delivery" && !chosenZone) errs.zone = t.basket.errZone;
    if (!isPlausibleName(name)) errs.name = t.basket.errName;
    if (!isEgyptianMobile(phone)) errs.phone = t.basket.errPhone;
    if (type === "delivery" && address.trim().length < 4) errs.address = t.basket.errAddress;
    if (!ack) errs.ack = t.basket.errAck;
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`co-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    if (!branch || blocked) return;
    const order = placeOrder({ type, branchId: branch.id, zoneId: chosenZone?.id, payment });
    // The contact details were only needed to validate the form.
    setName("");
    setPhone("");
    setAddress("");
    if (order) router.push(`${base}/order?code=${order.code}`);
  };

  const err = (k: string) =>
    errors[k] ? (
      <span id={`err-${k}`} className="mt-1.5 block text-xs font-bold text-sofra-terracotta-dark">
        {errors[k]}
      </span>
    ) : null;

  const waText = whatsappOrder(
    t,
    pick,
    lang,
    basket,
    pick(orderTypeLabel[type]),
    type === "pickup" ? (branch ? pick(branch.name) : "") : chosenZone ? pick(chosenZone.name) : "",
    total,
  );

  return (
    <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[1fr_22rem]">
      <div className="min-w-0 space-y-8">
        {/* type */}
        <fieldset>
          <legend className="mb-3 text-lg font-bold text-sofra-ink">{t.basket.howTitle}</legend>
          <div className="grid grid-cols-2 gap-3">
            <Choice name="type" value="pickup" checked={type === "pickup"} onChange={() => setType("pickup")}>
              <StoreIcon className="h-6 w-6 text-sofra-terracotta" />
              <span>
                <span className="block font-bold">{t.basket.pickup}</span>
                <span className="text-xs text-sofra-muted">{t.basket.etaPickup}</span>
              </span>
            </Choice>
            <Choice name="type" value="delivery" checked={type === "delivery"} onChange={() => setType("delivery")}>
              <TruckIcon className="h-6 w-6 text-sofra-terracotta" />
              <span>
                <span className="block font-bold">{t.basket.delivery}</span>
                <span className="text-xs text-sofra-muted">{t.basket.etaDelivery}</span>
              </span>
            </Choice>
          </div>
        </fieldset>

        {type === "pickup" ? (
          <fieldset>
            <legend className="mb-3 font-bold text-sofra-ink">{t.basket.branch}</legend>
            <div className="space-y-2">
              {branches.map((b) => (
                <Choice key={b.id} name="branch" value={b.id} checked={branchId === b.id} onChange={() => setBranchId(b.id)} disabled={!orderable(b)}>
                  <span className="flex flex-1 flex-wrap items-center justify-between gap-2">
                    <span>
                      <span className="block font-bold">{pick(b.name)}</span>
                      <span className="text-xs text-sofra-muted">{orderable(b) ? pick(b.area) : t.basket.branchOff}</span>
                    </span>
                    <OpenStatus branch={b} />
                  </span>
                </Choice>
              ))}
            </div>
          </fieldset>
        ) : (
          <label className="block">
            <span className="mb-2 block font-bold text-sofra-ink">{t.basket.zone}</span>
            <select
              id="co-zone"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              aria-invalid={!!errors.zone}
              aria-describedby={errors.zone ? "err-zone" : undefined}
              className={field}
            >
              <option value="">{t.basket.chooseZone}</option>
              {branches
                .filter((b) => b.delivery && b.acceptingOrders)
                .map((b) => (
                  <optgroup key={b.id} label={pick(b.name)}>
                    {b.zones.map((z) => (
                      <option key={z.id} value={`${b.id}:${z.id}`}>
                        {pick(z.name)} · {formatEGP(z.fee, lang)}
                      </option>
                    ))}
                  </optgroup>
                ))}
            </select>
            {err("zone")}
          </label>
        )}

        {status && !status.open && (
          <p className="flex items-start gap-2 rounded-xl bg-sofra-saffron-soft px-4 py-3 text-sm text-[#5B3F0B]" data-testid="closed-note">
            <InfoIcon className="mt-0.5 h-4 w-4 shrink-0" />
            {t.basket.closedNote(formatTime(status.opensAt, lang))}
          </p>
        )}

        {/* details */}
        <fieldset>
          <legend className="mb-3 text-lg font-bold text-sofra-ink">{t.basket.detailsTitle}</legend>
          <div className="rounded-xl border border-[#E9CF95] bg-[#FBF1D9] p-4 text-sm text-[#5B3F0B]">
            <p className="flex items-center gap-2 font-bold">
              <WarnIcon className="h-4 w-4" />
              {t.basket.demoWarningTitle}
            </p>
            <p className="mt-1 leading-6">{t.basket.demoWarning}</p>
            <button
              type="button"
              className="mt-3 rounded-full border border-[#D9B56A] bg-white px-4 py-1.5 font-bold hover:bg-[#FFF8E8]"
              onClick={() => {
                setName(t.basket.sampleName);
                setPhone("01000000000");
                setAddress(t.basket.sampleAddress);
                setErrors({});
              }}
            >
              {t.basket.fillSample}
            </button>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">{t.basket.name}</span>
              <input id="co-name" name="demo-name" autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? "err-name" : undefined} className={field} />
              {err("name")}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold">{t.basket.phone}</span>
              <input
                id="co-phone"
                name="demo-phone"
                type="tel"
                inputMode="tel"
                dir="ltr"
                autoComplete="off"
                placeholder="01xxxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? "err-phone" : undefined}
                className={`${field} rtl:text-right`}
              />
              {err("phone")}
            </label>
            {type === "delivery" && (
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-bold">{t.basket.address}</span>
                <input id="co-address" name="demo-address" autoComplete="off" value={address} onChange={(e) => setAddress(e.target.value)} aria-invalid={!!errors.address} aria-describedby={errors.address ? "err-address" : undefined} className={field} />
                {err("address")}
              </label>
            )}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-3 text-lg font-bold text-sofra-ink">{t.basket.paymentTitle}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {(["cash", "card-on-delivery"] as const).map((p) => (
              <Choice key={p} name="payment" value={p} checked={payment === p} onChange={() => setPayment(p)}>
                <span className="font-bold">{pick(paymentLabel[p])}</span>
              </Choice>
            ))}
          </div>
          <p className="mt-2 text-xs text-sofra-muted">{t.basket.onlineNote}</p>
        </fieldset>

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-sofra-line bg-sofra-paper p-4">
          <input id="co-ack" type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} aria-invalid={!!errors.ack} aria-describedby={errors.ack ? "err-ack" : undefined} className="mt-0.5 h-5 w-5 shrink-0 accent-[#22392C]" />
          <span className="text-sm leading-6">
            {t.basket.ack}
            {err("ack")}
          </span>
        </label>
      </div>

      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className={`${panel} p-5`}>
          <h2 className="font-bold text-sofra-ink">{t.basket.summary}</h2>
          <div className="mt-4">
            <Totals fee={fee} />
          </div>
          <button type="submit" className={`${btn.primary} mt-5 w-full`} disabled={blocked}>
            {t.basket.confirm}
          </button>
          <p className="mt-3 text-xs leading-5 text-sofra-muted">{t.demo.sessionOnly}</p>

          <div className="mt-5 border-t border-sofra-line pt-5">
            <p className="text-center text-xs font-bold text-sofra-muted">{t.basket.waOr}</p>
            <h3 className="mt-3 font-bold text-sofra-ink">{t.basket.waTitle}</h3>
            <p className="mt-1 text-xs leading-5 text-sofra-muted">{t.basket.waBody}</p>
            <a
              href={blocked ? undefined : whatsappLink(waText)}
              target="_blank"
              rel="noopener noreferrer"
              aria-disabled={blocked}
              className={`mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-[#0D2417] transition hover:brightness-105 ${blocked ? "pointer-events-none opacity-50" : ""}`}
              data-testid="whatsapp-order"
            >
              <WhatsAppIcon className="h-5 w-5" />
              {t.basket.waCta}
            </a>
          </div>
        </div>
      </aside>
    </form>
  );
}

export default function Basket() {
  const { t } = useSofraCopy();
  const { ready, basket, table } = useSofra();
  return (
    <Wrap className="py-10 sm:py-14">
      <h1 className="sofra-display text-[2.8rem] leading-tight text-sofra-olive">{t.basket.title}</h1>
      {!ready ? (
        <div className="mt-8 h-64 animate-pulse rounded-2xl bg-sofra-sand/70" aria-busy="true" />
      ) : basket.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-sofra-line py-16 text-center">
          <p className="text-sofra-muted">{t.basket.empty}</p>
          <Link href={`${base}/menu`} className={`${btn.olive} mt-5`}>
            {t.basket.emptyCta}
          </Link>
        </div>
      ) : (
        table ? (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_22rem]">
            <div className={`${panel} self-start px-5`}>
              <Lines />
            </div>
            <TableCheckout />
          </div>
        ) : (
          <div className="mt-8 space-y-8">
            <div className={`${panel} px-5`}>
              <Lines />
            </div>
            <Checkout />
          </div>
        )
      )}
    </Wrap>
  );
}
