"use client";

import Link from "next/link";
import { useState } from "react";
import { SITE_DOMAIN } from "@/config/site";
import { BrowserFrame } from "@/components/ui/DeviceFrames";
import type { ShopsContent } from "@/locales/shops";
import { accentOf } from "./accents";
import { Arrow, Check, Reveal, SectionHeading } from "./parts";

/**
 * The three demo dashboards side by side: pick a business, then flip through
 * a few real screens of its admin. Each keeps its own accent, features and
 * link, so they read as three different management experiences.
 */
export default function DashboardShowcase({ t, isRTL }: { t: ShopsContent; isRTL: boolean }) {
  const items = t.dashboard.items;
  const [active, setActive] = useState(items[0].id);
  const item = items.find((x) => x.id === active) ?? items[0];
  const [viewByItem, setViewByItem] = useState<Record<string, string>>({});
  const view = item.views.find((v) => v.id === viewByItem[item.id]) ?? item.views[0];
  const a = accentOf(item.id);

  return (
    <section id="dashboard" className="scroll-mt-16 border-y border-matte-border bg-matte-surface/60 py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading title={t.dashboard.title} intro={t.dashboard.description} />

        <Reveal>
          <div role="tablist" aria-label={t.dashboard.listLabel} className="grid gap-3 sm:grid-cols-3">
            {items.map((it) => {
              const acc = accentOf(it.id);
              const selected = it.id === item.id;
              return (
                <button
                  key={it.id}
                  type="button"
                  role="tab"
                  id={`dash-tab-${it.id}`}
                  aria-selected={selected}
                  aria-controls="dash-panel"
                  onClick={() => setActive(it.id)}
                  className={`flex items-start gap-3 rounded-2xl border p-4 text-start transition-colors ${
                    selected ? acc.selected : "border-matte-border bg-matte-bg/40 hover:border-matte-gold/30"
                  }`}
                >
                  <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${acc.dot} ${selected ? "" : "opacity-50"}`} aria-hidden />
                  <span className="min-w-0">
                    <span className={`t-label block text-xs font-semibold ${selected ? acc.text : "text-matte-muted"}`}>{it.category}</span>
                    <span className={`t-title mt-0.5 block font-bold ${selected ? "text-matte-text" : "text-matte-secondary"}`}>{it.name}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </Reveal>

        <div id="dash-panel" role="tabpanel" aria-labelledby={`dash-tab-${item.id}`} data-dashboard={item.id} className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px] lg:items-start">
          <div className="min-w-0">
            <div role="group" aria-label={t.dashboard.viewsLabel} className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              {item.views.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  aria-pressed={v.id === view.id}
                  data-view={v.id}
                  onClick={() => setViewByItem((m) => ({ ...m, [item.id]: v.id }))}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                    v.id === view.id ? a.chip : "border-matte-border text-matte-muted hover:text-matte-text"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
            <BrowserFrame
              key={`${item.id}-${view.id}`}
              src={view.image}
              alt={`${item.name} — ${view.label}`}
              url={`${SITE_DOMAIN}${item.href}/admin`}
              sizes="(min-width: 1024px) 800px, 92vw"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-matte-secondary">{view.caption}</p>
              {view.note && <span className="t-label rounded-full bg-matte-teal/10 px-3 py-1 text-[11px] font-bold text-matte-teal">{view.note}</span>}
            </div>
          </div>

          <aside className="rounded-3xl border border-matte-border bg-matte-bg/70 p-6">
            <span className={`t-label rounded-full border px-3 py-1 text-xs font-bold ${a.pill}`}>{item.category}</span>
            <h3 className="t-title-lg mt-4 text-xl font-extrabold text-matte-text">{item.name}</h3>
            <p className="mt-2 text-sm leading-relaxed text-matte-secondary">{item.description}</p>
            <p className="mt-5 text-sm font-bold text-matte-text">{t.dashboard.featuresTitle}</p>
            <ul className="mt-3 space-y-2.5">
              {item.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-matte-secondary">
                  <Check className={`mt-0.5 h-4 w-4 shrink-0 ${a.text}`} />
                  {f}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-col gap-2">
              <Link href={`${item.href}/admin`} className={`t-button inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold transition ${a.button}`}>
                {t.dashboard.cta}
                <Arrow isRTL={isRTL} />
              </Link>
              <Link href={item.href} className={`t-button inline-flex items-center justify-center px-3 py-2 text-sm font-bold underline-offset-4 hover:underline ${a.text}`}>
                {t.dashboard.siteCta}
              </Link>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-matte-muted">{t.dashboard.previewNote}</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
