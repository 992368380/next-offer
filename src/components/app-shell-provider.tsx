"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode
} from "react";

import type { AnswerCard, Locale } from "@/lib/ai/types";
import { isLocale } from "@/lib/site-copy";

type AppShellContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  exportCard: AnswerCard | null;
  setExportCard: (card: AnswerCard | null) => void;
};

const AppShellContext = createContext<AppShellContextValue | null>(null);
const LOCALE_STORAGE_KEY = "interview-roundtable-locale";

export function AppShellProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window === "undefined") {
      return "zh-CN";
    }

    const savedLocale = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return savedLocale && isLocale(savedLocale) ? savedLocale : "zh-CN";
  });
  const [exportCard, setExportCard] = useState<AnswerCard | null>(null);

  function setLocale(nextLocale: Locale) {
    setLocaleState(nextLocale);
    window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
  }

  return (
    <AppShellContext.Provider
      value={{
        locale,
        setLocale,
        exportCard,
        setExportCard
      }}
    >
      {children}
    </AppShellContext.Provider>
  );
}

export function useAppShell() {
  const context = useContext(AppShellContext);

  if (!context) {
    throw new Error("useAppShell must be used within AppShellProvider");
  }

  return context;
}
