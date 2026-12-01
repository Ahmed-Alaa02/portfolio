/**
 * Display formatting shared by the demo sites. Arabic copy uses Western
 * digits (the convention across this site), e.g. "1,250 ج.م".
 */
export type DisplayLang = "ar" | "en";

export const formatEGP = (amount: number, lang: DisplayLang = "ar") => {
  const n = Math.round(amount).toLocaleString("en-US");
  return lang === "ar" ? `${n} ج.م` : `EGP ${n}`;
};

const DATE_LOCALE: Record<DisplayLang, string> = { ar: "ar-EG-u-nu-latn", en: "en-GB" };

/** Formats a local "YYYY-MM-DD" date. */
export const formatDate = (iso: string, lang: DisplayLang, options: Intl.DateTimeFormatOptions) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Intl.DateTimeFormat(DATE_LOCALE[lang], options).format(new Date(y, m - 1, d));
};

/** "16:30" → "4:30 م" / "4:30 PM". */
export const formatTime = (time: string, lang: DisplayLang) => {
  const [h, m] = time.split(":").map(Number);
  const hour = h % 12 || 12;
  const suffix = lang === "ar" ? (h < 12 ? "ص" : "م") : h < 12 ? "AM" : "PM";
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
};

/** 30 → "30 دقيقة", 60 → "ساعة", 90 → "ساعة ونص" (and English equivalents). */
export const formatDuration = (mins: number, lang: DisplayLang) => {
  if (lang === "en") {
    if (mins < 60) return `${mins} min`;
    const h = mins / 60;
    return `${h} ${h === 1 ? "hour" : "hours"}`;
  }
  if (mins < 60) return `${mins} دقيقة`;
  if (mins === 60) return "ساعة";
  if (mins === 90) return "ساعة ونص";
  if (mins === 120) return "ساعتين";
  return `${mins / 60} ساعات`;
};
