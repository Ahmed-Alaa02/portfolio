"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

export type Language = "en" | "ar";

interface LanguageStateType {
  language: Language;
  toggleLanguage: () => void;
  isRTL: boolean;
}

const LanguageStateContext = createContext<LanguageStateType | undefined>(
  undefined,
);

/**
 * Language state only (no dictionaries), so pages with their own copy — like
 * /shops — don't bundle the portfolio's translations. The portfolio reads its
 * translations through `useLanguage()` in LanguageContext.tsx.
 *
 * Each site surface keeps its own preference: the portfolio defaults to English
 * (key "language"), while the business landing page defaults to Arabic under a
 * separate key so a choice made on one surface doesn't flip the other.
 */
export function LanguageProvider({
  children,
  defaultLanguage = "en",
  storageKey = "language",
}: {
  children: ReactNode;
  defaultLanguage?: Language;
  storageKey?: string;
}) {
  const [language, setLanguage] = useState<Language>(defaultLanguage);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load language from localStorage on mount
  useEffect(() => {
    let savedLanguage: string | null = null;
    try {
      savedLanguage = localStorage.getItem(storageKey);
    } catch {}
    if (savedLanguage && (savedLanguage === "en" || savedLanguage === "ar")) {
      // One-time hydration from localStorage: reading it during render would
      // make the server and client markup differ.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLanguage(savedLanguage);
    }
    setIsHydrated(true);
  }, [storageKey]);

  // Save language to localStorage when it changes
  useEffect(() => {
    if (isHydrated) {
      try {
        localStorage.setItem(storageKey, language);
      } catch {}
    }
  }, [language, isHydrated, storageKey]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "en" ? "ar" : "en"));
  };

  const isRTL = language === "ar";

  // Update document direction and lang
  useEffect(() => {
    if (isHydrated) {
      document.documentElement.lang = language;
      document.documentElement.dir = isRTL ? "rtl" : "ltr";
    }
  }, [language, isRTL, isHydrated]);

  return (
    <LanguageStateContext.Provider value={{ language, toggleLanguage, isRTL }}>
      {children}
    </LanguageStateContext.Provider>
  );
}

export function useLanguageState() {
  const context = useContext(LanguageStateContext);
  if (context === undefined) {
    throw new Error("useLanguageState must be used within a LanguageProvider");
  }
  return context;
}
