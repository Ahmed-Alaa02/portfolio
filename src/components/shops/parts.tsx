import type { CSSProperties, ReactNode } from "react";

/* Small building blocks shared by the /shops sections. */

export function Reveal({
  children,
  className = "",
  delay = 0,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  as?: "div" | "li" | "article";
}) {
  // Pure CSS (scroll-driven animation, see .reveal in globals.css): content
  // is never hidden while JavaScript loads, and browsers without support or
  // with reduced motion simply show it. `delay` staggers the scroll range.
  const Tag = as;
  const style = delay
    ? ({ "--reveal-start": `${Math.round(delay * 60)}%` } as CSSProperties)
    : undefined;
  return (
    <Tag className={`reveal ${className}`} style={style}>
      {children}
    </Tag>
  );
}

export function SectionHeading({ eyebrow, title, intro, center = false }: { eyebrow?: string; title: string; intro?: string; center?: boolean }) {
  return (
    <Reveal className={`mb-10 sm:mb-12 ${center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}`}>
      {eyebrow && <p className="t-label mb-3 text-sm font-semibold text-matte-gold">{eyebrow}</p>}
      <h2 className="t-heading text-[1.75rem] font-extrabold leading-[1.35] text-matte-text sm:text-4xl">{title}</h2>
      {intro && <p className="t-lead mt-4 text-base leading-relaxed text-matte-secondary sm:text-lg">{intro}</p>}
    </Reveal>
  );
}

export const Check = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
    <path fillRule="evenodd" d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.414 0l-3.5-3.5a1 1 0 111.414-1.42l2.793 2.795 6.793-6.795a1 1 0 011.414 0z" clipRule="evenodd" />
  </svg>
);

export const Arrow = ({ isRTL, className = "h-4 w-4" }: { isRTL: boolean; className?: string }) => (
  <svg className={`${className} ${isRTL ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
