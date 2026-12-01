/**
 * Small sessionStorage helpers for the demo sites. Everything a demo keeps
 * lives for the current tab only and is never sent anywhere. Reads and
 * writes never throw (private mode, blocked storage, quota).
 */
export function readSession<T>(key: string): T | null {
  try {
    const raw = window.sessionStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** Writes JSON, or removes the key when `value` is null. */
export function writeSession(key: string, value: unknown) {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

/** Small, fast seeded PRNG (mulberry32) for stable sample data. */
export function seededRandom(seedText: string) {
  let seed = 0;
  for (let i = 0; i < seedText.length; i++) seed = (Math.imul(31, seed) + seedText.charCodeAt(i)) | 0;
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Egyptian mobile number check; accepts Arabic-Indic digits, spaces and +20. */
export function normaliseEgyptianPhone(raw: string) {
  const western = raw.replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) & 0xf));
  let digits = western.replace(/[\s\-()]/g, "");
  if (digits.startsWith("+20")) digits = `0${digits.slice(3)}`;
  else if (digits.startsWith("0020")) digits = `0${digits.slice(4)}`;
  return digits;
}

export const isEgyptianMobile = (raw: string) => /^01[0125]\d{8}$/.test(normaliseEgyptianPhone(raw));
export const isPlausibleName = (raw: string) => /\p{L}.*\p{L}/u.test(raw.trim());
