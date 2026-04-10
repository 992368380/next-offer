"use client";

import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { useAppShell } from "@/components/app-shell-provider";
import { getTeamRoles } from "@/lib/interview-team";
import { getCopy, providerOrder } from "@/lib/site-copy";
import type { ProviderCatalogItem } from "@/lib/ai/types";

type HomePageProps = {
  providers: ProviderCatalogItem[];
};

export function HomePage({ providers }: HomePageProps) {
  const { locale } = useAppShell();
  const copy = getCopy(locale);
  const teamRoles = getTeamRoles(locale);

  return (
    <div className="page-frame">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="glass-panel rounded-[32px] px-6 py-8 sm:px-8 sm:py-10">
            <p className="mb-4 text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
              {copy.home.eyebrow}
            </p>
            <h1 className="section-title max-w-5xl text-5xl leading-none sm:text-6xl">
              {copy.home.title}
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-7 text-[var(--muted)] sm:text-lg">
              {copy.home.description}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/workspace"
                className="rounded-full bg-[var(--text)] px-5 py-3 text-sm text-white transition hover:-translate-y-0.5"
              >
                {copy.home.primaryCta}
              </Link>
              <Link
                href="/workspace"
                className="rounded-full border border-[var(--border)] bg-white/70 px-5 py-3 text-sm text-[var(--text)] transition hover:bg-white"
              >
                {copy.home.secondaryCta}
              </Link>
            </div>
          </div>

          <aside className="glass-panel rounded-[32px] px-6 py-8 sm:px-8">
            <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
              {copy.home.statLabel}
            </p>
            <p className="section-title mt-3 text-3xl leading-tight">
              {copy.home.statValue}
            </p>

            <div className="mt-8 space-y-4">
              {copy.home.previewBullets.map((item) => (
                <div
                  key={item}
                  className="rounded-3xl border border-[var(--border)] bg-white/70 px-4 py-4 text-sm leading-6 text-[var(--muted)]"
                >
                  {item}
                </div>
              ))}
            </div>
          </aside>
        </section>

        <section className="glass-panel rounded-[28px] p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
                {copy.home.teamTitle}
              </p>
              <h2 className="section-title mt-3 text-4xl">{copy.home.teamDescription}</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {teamRoles.map((role) => (
                <article
                  key={role.key}
                  className="rounded-3xl border border-[var(--border)] bg-white/80 p-5"
                >
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
                    {role.owner}
                  </p>
                  <h3 className="mt-3 text-xl font-semibold text-[var(--text)]">
                    {role.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                    {role.responsibility}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="glass-panel rounded-[28px] p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="section-title text-3xl">{copy.home.suggestionTitle}</h2>
              <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
                Intake
              </span>
            </div>
            <div className="mt-5 grid gap-3">
              {copy.home.suggestions.map((item) => (
                <div
                  key={item}
                  className="rounded-3xl border border-[var(--border)] bg-white/80 px-4 py-4 text-sm leading-6 text-[var(--text)]"
                >
                  {item}
                </div>
              ))}
            </div>

            <h3 className="section-title mt-8 text-2xl">{copy.home.deliverablesTitle}</h3>
            <div className="mt-4 grid gap-3">
              {copy.home.deliverables.map((item) => (
                <div
                  key={item}
                  className="rounded-3xl border border-[var(--border)] bg-white/80 px-4 py-4 text-sm leading-6 text-[var(--muted)]"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="glass-panel rounded-[28px] p-6">
            <h2 className="section-title text-3xl">{copy.home.modelTitle}</h2>
            <div className="mt-5 grid gap-4">
              {providerOrder.map((providerId) => {
                const provider = providers.find((item) => item.id === providerId);

                if (!provider) {
                  return null;
                }

                return (
                  <article
                    key={provider.id}
                    className="rounded-3xl border border-[var(--border)] bg-white/80 p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="text-lg font-semibold text-[var(--text)]">
                        {provider.label}
                      </h3>
                      <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
                        {provider.mode === "live"
                          ? copy.common.live
                          : provider.mode === "mock"
                            ? copy.common.mock
                            : copy.common.unavailable}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                      {copy.providerDescriptions[provider.id]}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="glass-panel rounded-[28px] p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
                {copy.home.flowTitle}
              </p>
              <h2 className="section-title mt-3 text-4xl">
                {copy.home.previewTitle}
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {copy.home.flowSteps.map((step) => (
                <article
                  key={step.title}
                  className="rounded-3xl border border-[var(--border)] bg-white/75 p-5"
                >
                  <h3 className="text-lg font-semibold">{step.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                    {step.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
