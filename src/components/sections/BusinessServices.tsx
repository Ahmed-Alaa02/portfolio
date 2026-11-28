"use client";

import Link from "next/link";
import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { useLanguage } from "@/context/LanguageContext";
import { staggerContainer, staggerItem } from "@/lib/animations";
import { WHATSAPP_MESSAGES, whatsappLink } from "@/config/site";
import { PhoneFrame } from "@/components/ui/DeviceFrames";
import { WhatsAppIcon } from "@/components/ui/WhatsAppButton";

/**
 * Homepage entry point for the small-business audience. Deliberately a single
 * card so it's discoverable without competing with the developer portfolio.
 */
export default function BusinessServices() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const { translations, isRTL } = useLanguage();
  const t = translations.business;

  return (
    <section id="services" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <motion.div
          ref={ref}
          initial="hidden"
          animate={isInView ? "visible" : "hidden"}
          variants={staggerContainer}
          className="relative overflow-hidden rounded-3xl border border-matte-gold/25 bg-gradient-to-br from-matte-elevated via-matte-surface to-matte-bg shadow-[0_40px_120px_-60px_rgba(201,169,110,0.45)]"
        >
          <div
            className="pointer-events-none absolute -top-32 end-0 h-80 w-80 rounded-full bg-matte-gold/10 blur-3xl"
            aria-hidden
          />
          <div className="relative grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-[1.25fr_0.75fr] lg:p-14">
            <div>
              <motion.p variants={staggerItem} className="section-tag">
                {t.tag}
              </motion.p>
              <motion.h2
                variants={staggerItem}
                className="font-serif text-2xl sm:text-3xl md:text-4xl font-normal leading-snug text-matte-text"
              >
                {t.title}
              </motion.h2>
              <motion.p
                variants={staggerItem}
                className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-matte-secondary"
              >
                {t.description}
              </motion.p>

              <motion.ul variants={staggerItem} className="mt-6 flex flex-wrap gap-2 !p-0">
                {t.points.map((point) => (
                  <li
                    key={point}
                    className="inline-flex items-center gap-2 rounded-full border border-matte-border bg-matte-bg/40 px-3.5 py-1.5 text-xs sm:text-sm text-matte-secondary"
                  >
                    <svg className="h-3.5 w-3.5 text-matte-gold" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
                      <path
                        fillRule="evenodd"
                        d="M16.704 5.29a1 1 0 010 1.42l-7.5 7.5a1 1 0 01-1.414 0l-3.5-3.5a1 1 0 111.414-1.42l2.793 2.795 6.793-6.795a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {point}
                  </li>
                ))}
              </motion.ul>

              <motion.div variants={staggerItem} className="mt-8 flex flex-col sm:flex-row flex-wrap gap-3">
                <Link
                  href="/shops"
                  className="btn-cyber-primary inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base"
                >
                  {t.cta}
                  <svg
                    className={`h-4 w-4 ${isRTL ? "rtl-flip" : ""}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    aria-hidden
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
                <a
                  href={whatsappLink(WHATSAPP_MESSAGES.general)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#25D366]/45 bg-[#25D366]/10 px-6 py-3.5 text-sm sm:text-base font-semibold text-[#5fe08f] transition-colors hover:bg-[#25D366]/20"
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  {t.whatsappCta}
                </a>
              </motion.div>
              <motion.div variants={staggerItem} className="mt-5">
                <a
                  href="/demo/gift-shop"
                  className="text-sm text-matte-muted underline decoration-matte-gold/40 underline-offset-4 transition-colors hover:text-matte-gold"
                >
                  {t.demoCta}
                </a>
              </motion.div>
            </div>

            <motion.div variants={staggerItem} className="relative mx-auto w-full max-w-[15rem] lg:max-w-[16rem]">
              <PhoneFrame
                src="/images/shops/demo-mobile.webp"
                alt={t.previewAlt}
                sizes="256px"
              />
              <span className="absolute -top-3 -start-3 rounded-full border border-matte-teal/40 bg-matte-bg px-3 py-1 text-[11px] font-semibold text-matte-teal shadow-lg">
                {t.demoBadge}
              </span>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
