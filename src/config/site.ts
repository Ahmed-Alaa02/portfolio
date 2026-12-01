/**
 * Optional site URLs. Leave CV empty to hide the download button until you add a file under `public/`.
 */
export const SITE_CV_URL = "";

/** Canonical production origin, used for metadata, canonical URLs and the sitemap. */
export const SITE_URL = "https://www.ahmedalaa.info";
export const SITE_DOMAIN = "ahmedalaa.info";

/** WhatsApp number in international format without "+" (as wa.me expects). */
export const WHATSAPP_NUMBER = "201010137937";

/** Prepared WhatsApp messages, chosen by the page the visitor starts from. */
export const WHATSAPP_MESSAGES = {
  general: "أهلاً أحمد، مهتم بخدمات تصميم وتطوير المواقع وعايز أعرف التفاصيل.",
  giftShopDemo:
    "أهلاً أحمد، شفت نموذج متجر الهدايا وعايز أعرف إمكانية تنفيذ متجر مشابه لبراند بتاعي.",
  clinicDemo:
    "أهلاً أحمد، شفت نموذج عيادة الأسنان وعايز أعرف إمكانية تنفيذ موقع حجز مواعيد مشابه لعيادتي.",
  clinicDemoEn:
    "Hi Ahmed, I saw the dental clinic demo and would like to discuss a similar appointment-booking website for my clinic.",
  restaurantDemo:
    "أهلاً أحمد، شفت نموذج المطعم وعايز أعرف إمكانية تنفيذ موقع بمنيو وطلبات وحجوزات لمطعمي.",
  restaurantDemoEn:
    "Hi Ahmed, I saw the restaurant demo and would like to discuss a similar website with a menu, ordering and reservations for my restaurant.",
  demosConsult:
    "أهلاً أحمد، شفت نماذج المواقع وعايز أتكلم عن موقع مناسب لنشاطي.",
  pageReview:
    "أهلاً أحمد، عايز أطلب مراجعة مجانية لصفحة البيزنس بتاعي.\nده لينك الصفحة: ",
  portfolio:
    "Hi Ahmed, I came across your portfolio and would like to get in touch.",
} as const;

export function whatsappLink(message?: string) {
  const base = `https://wa.me/${WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
