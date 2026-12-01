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

const browserStore = (storage: "local" | "session") =>
  storage === "session" ? window.sessionStorage : window.localStorage;

/**
 * Language state only (no dictionaries), so pages with their own copy — like
 * /shops — don't bundle the portfolio's translations. The portfolio reads its
 * translations through `useLanguage()` in LanguageContext.tsx.
 *
 * Each site surface keeps its own preference: the portfolio defaults to English
 * (key "language"), while the business landing page defaults to Arabic under a
 * separate key so a choice made on one surface doesn't flip the other.
 * Demo sites pass storage="session" so the choice only lasts for the visit.
 */
export function LanguageProvider({
  children,
  defaultLanguage = "en",
  storageKey = "language",
  storage = "local",
}: {
  children: ReactNode;
  defaultLanguage?: Language;
  storageKey?: string;
  storage?: "local" | "session";
}) {
  const [language, setLanguage] = useState<Language>(defaultLanguage);
  const [isHydrated, setIsHydrated] = useState(false);

  // Load the saved language on mount
  useEffect(() => {
    let savedLanguage: string | null = null;
    try {
      savedLanguage = browserStore(storage).getItem(storageKey);
    } catch {}
    if (savedLanguage && (savedLanguage === "en" || savedLanguage === "ar")) {
      // One-time hydration from browser storage: reading it during render would
      // make the server and client markup differ.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLanguage(savedLanguage);
    }
    setIsHydrated(true);
  }, [storageKey, storage]);

  // Save the language when it changes
  useEffect(() => {
    if (isHydrated) {
      try {
        browserStore(storage).setItem(storageKey, language);
      } catch {}
    }
  }, [language, isHydrated, storageKey, storage]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "en" ? "ar" : "en"));
  };

  const isRTL = language === "ar";

  // Update document direction and lang
  useEffect(() => {
    if (isHydrated) {
      document.documentElement.lang = language;
      document.documentElement.dir = isRTL ? "rtl" : "ltr";
      // Reveal pages the pre-paint script hid until the saved language had
      // rendered (see the business layout).
      document.documentElement.removeAttribute("data-lang-pending");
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
