import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

export const SUPPORTED_LANGUAGES = ["en", "es", "it", "tr", "ru", "zh"] as const;
export type LanguageCode = (typeof SUPPORTED_LANGUAGES)[number];

export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: "🇬🇧 English",
  es: "🇪🇸 Español",
  it: "🇮🇹 Italiano",
  tr: "🇹🇷 Türkçe",
  ru: "🇷🇺 Русский",
  zh: "🇨🇳 中文",
};

const STORAGE_KEY = "vitalplan.language";

function isSupportedLanguage(value: string | null): value is LanguageCode {
  return value !== null && (SUPPORTED_LANGUAGES as readonly string[]).includes(value);
}

function readStoredLanguage(): LanguageCode {
  const stored = localStorage.getItem(STORAGE_KEY);
  return isSupportedLanguage(stored) ? stored : "en";
}

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (language: LanguageCode) => void;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(readStoredLanguage);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage: (next: LanguageCode) => {
        localStorage.setItem(STORAGE_KEY, next);
        setLanguageState(next);
      },
    }),
    [language]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return ctx;
}
