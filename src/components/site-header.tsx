"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useAppShell } from "@/components/app-shell-provider";
import { LanguageToggle } from "@/components/language-toggle";
import { getCopy } from "@/lib/site-copy";

export function SiteHeader() {
  const pathname = usePathname();
  const { locale } = useAppShell();
  const copy = getCopy(locale);

  const links = [
    { href: "/", label: copy.brand },
    { href: "/workspace", label: copy.common.workspace },
    { href: "/export", label: copy.common.export }
  ];

  return (
    <header className="no-print mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
      <nav className="flex items-center gap-2 sm:gap-3">
        {links.map((link, index) => {
          const active = pathname === link.href;

          return (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-full px-4 py-2 text-sm transition ${
                active
                  ? "bg-[var(--text)] text-white"
                  : index === 0
                    ? "text-base font-semibold text-[var(--text)]"
                    : "text-[var(--muted)] hover:bg-white/70 hover:text-[var(--text)]"
              }`}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="flex items-center gap-3">
        <LanguageToggle />
        <Link
          href="/workspace"
          className="rounded-full border border-[var(--border)] bg-white/80 px-4 py-2 text-sm text-[var(--text)] transition hover:-translate-y-0.5 hover:bg-white"
        >
          {copy.common.launch}
        </Link>
      </div>
    </header>
  );
}
