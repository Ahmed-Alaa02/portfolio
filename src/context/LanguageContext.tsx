"use client";

import { en, ar } from "@/locales";
import { LanguageProvider, useLanguageState, type Language } from "./LanguageState";

// The provider and language state live in LanguageState.tsx; this module adds
// the portfolio's translations, so only pages that use them bundle them.
export { LanguageProvider };
export type { Language };

export function useLanguage() {
  const state = useLanguageState();
  return { ...state, translations: state.language === "en" ? en : ar };
}
