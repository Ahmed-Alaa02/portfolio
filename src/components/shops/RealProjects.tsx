"use client";

import Image from "next/image";
import { useState } from "react";
import { displayDomain, realProjects, type RealProject } from "@/data/realProjects";
import type { ShopsContent } from "@/locales/shops";
import { Check, Reveal, SectionHeading } from "./parts";

type Copy = ShopsContent["realProjects"];
type Item = Copy["items"][number];

const ExternalIcon = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);

/** One completed project, presented as a short case study with real screenshots. */
function ProjectCard({ project, item, copy, index, last }: { project: RealProject; item: Item; copy: Copy; index: number; last: boolean }) {
  const [shot, setShot] = useState(0);
  return (
    <Reveal
      as="article"
      delay={index * 0.06}
      // On the two-column (tablet) grid the odd last card is centred.
      className={`h-full ${last ? "md:col-span-2 md:mx-auto md:w-[calc(50%-0.625rem)] lg:col-span-1 lg:w-auto" : ""}`}
    >
      <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-matte-gold/25 bg-gradient-to-b from-matte-surface to-matte-bg shadow-[0_40px_80px_-50px_rgba(201,169,110,0.45)]" data-project={project.id}>
        {/* screenshot gallery */}
        <div className="relative aspect-[16/10] overflow-hidden border-b border-matte-gold/20 bg-[#14120d]">
          <Image
            key={project.images[shot]}
            src={project.images[shot]}
            alt={item.alts[shot]}
            fill
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 92vw"
            className="object-cover object-top"
          />
        </div>
        <div role="group" aria-label={copy.screensLabel} className="grid grid-cols-3 gap-2 border-b border-matte-border p-3">
          {project.images.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-pressed={i === shot}
              aria-label={`${copy.screenLabel(i + 1)}: ${item.alts[i]}`}
              onClick={() => setShot(i)}
              className={`relative aspect-[16/9] overflow-hidden rounded-lg border transition ${
                i === shot ? "border-matte-gold ring-1 ring-matte-gold/50" : "border-matte-border opacity-60 hover:opacity-100"
              }`}
            >
              <Image src={src} alt="" fill sizes="120px" className="object-cover object-top" />
            </button>
          ))}
        </div>

        {/* case study */}
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <span className="t-label inline-flex items-center gap-1.5 rounded-full bg-matte-gold px-3 py-1 text-xs font-bold text-matte-bg">
              <Check className="h-3.5 w-3.5" />
              {copy.label}
            </span>
            <span className="font-mono text-xs text-matte-muted" aria-hidden>
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>
          <p className="t-label text-xs font-semibold text-matte-gold">{item.category}</p>
          <h3 className="t-title-lg mt-1.5 text-xl font-extrabold leading-snug text-matte-text">{item.name}</h3>
          <p className="t-body mt-3 text-sm leading-relaxed text-matte-secondary">{item.description}</p>
          <ul className="mt-4 space-y-2">
            {item.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-sm text-matte-secondary">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-matte-gold" />
                {h}
              </li>
            ))}
          </ul>
          {item.role && (
            <p className="mt-4 rounded-xl border border-matte-border bg-matte-bg/60 px-3 py-2 text-sm text-matte-secondary">
              <span className="font-bold text-matte-text">{copy.roleLabel}: </span>
              {item.role}
            </p>
          )}
          <div className="mt-5">
            <p className="text-xs text-matte-muted">{copy.techLabel}</p>
            <ul className="mt-2 flex flex-wrap gap-1.5" dir="ltr">
              {project.tech.map((t) => (
                <li key={t} className="rounded-md border border-matte-border bg-matte-elevated/60 px-2 py-0.5 font-mono text-[11px] text-matte-muted">
                  {t}
                </li>
              ))}
            </ul>
          </div>
          {project.href && (
            <div className="mt-auto pt-5">
            <a
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="t-button flex items-center justify-between gap-3 border-t border-matte-border pt-4 text-sm font-bold text-matte-gold transition-colors hover:text-matte-highlight"
            >
              <span className="inline-flex items-center gap-2">
                {copy.visit}
                <ExternalIcon />
              </span>
              <span className="truncate font-mono text-xs font-normal text-matte-muted" dir="ltr">
                {displayDomain(project.href)}
              </span>
            </a>
            </div>
          )}
        </div>
      </div>
    </Reveal>
  );
}

export default function RealProjects({ copy }: { copy: Copy }) {
  return (
    <section id="real-projects" className="relative scroll-mt-16 border-y border-matte-border bg-matte-surface/40 py-20 sm:py-28">
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading eyebrow={copy.eyebrow} title={copy.title} intro={copy.intro} center />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {realProjects.map((project, i) => {
            const item = copy.items.find((x) => x.id === project.id);
            return item ? <ProjectCard key={project.id} project={project} item={item} copy={copy} index={i} last={i === realProjects.length - 1 && realProjects.length % 2 === 1} /> : null;
          })}
        </div>
      </div>
    </section>
  );
}
