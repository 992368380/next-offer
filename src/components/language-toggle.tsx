"use client";

import { useAppShell } from "@/components/app-shell-provider";
import { getCopy, locales } from "@/lib/site-copy";

export function LanguageToggle() {
  const { locale, setLocale } = useAppShell();
  const copy = getCopy(locale);

  return (
    <div
      className="flex items-center gap-1 rounded-full border border-[var(--border)] bg-white/70 p-1"
      aria-label={copy.localeLabel}
    >
      {locales.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => setLocale(item)}
          className={`rounded-full px-3 py-1 text-sm transition ${
            locale === item
              ? "bg-[var(--text)] text-white"
              : "text-[var(--muted)] hover:bg-black/5"
          }`}
        >
          {copy.localeShort[item]}
        </button>
      ))}
    </div>
  );
}
