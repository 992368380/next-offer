"use client";

import { StructuredAnswerContent } from "@/components/structured-answer-content";
import { getCopy } from "@/lib/site-copy";
import type { Locale, ProviderCatalogItem, ProviderCardState } from "@/lib/ai/types";

type ProviderAnswerCardProps = {
  locale: Locale;
  provider: ProviderCatalogItem;
  answer: ProviderCardState;
  onRetry?: () => void;
};

export function ProviderAnswerCard({
  locale,
  provider,
  answer,
  onRetry
}: ProviderAnswerCardProps) {
  const copy = getCopy(locale);

  const badgeLabel =
    answer.status === "loading"
      ? copy.workspace.loadingTitle
      : provider.mode === "live"
        ? copy.common.live
        : provider.mode === "mock"
          ? copy.common.mock
          : copy.common.unavailable;

  return (
    <article className="glass-panel rounded-[28px] p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-xl font-semibold text-[var(--text)]">{provider.label}</h3>
          <p className="mt-1 text-sm text-[var(--muted)]">
            {provider.model ?? provider.missing.join(" / ")}
          </p>
        </div>
        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
          {badgeLabel}
        </span>
      </div>

      <div className="mt-5 min-h-52 rounded-[24px] border border-[var(--border)] bg-white/80 p-4">
        {answer.status === "idle" && (
          <p className="text-sm leading-6 text-[var(--muted)]">
            {provider.mode === "unavailable"
              ? copy.workspace.unavailableBody
              : copy.workspace.answerSummary}
          </p>
        )}

        {answer.status === "loading" && (
          <div className="space-y-3">
            <div className="h-4 w-3/4 animate-pulse rounded-full bg-black/8" />
            <div className="h-4 w-full animate-pulse rounded-full bg-black/8" />
            <div className="h-4 w-5/6 animate-pulse rounded-full bg-black/8" />
            <div className="h-4 w-2/3 animate-pulse rounded-full bg-black/8" />
          </div>
        )}

        {(answer.status === "success" ||
          answer.status === "error" ||
          answer.status === "timeout") && (
          <div className="space-y-4">
            {answer.status === "success" ? (
              <StructuredAnswerContent locale={locale} content={answer.text} />
            ) : (
              <div className="rounded-[20px] border border-rose-200 bg-rose-50 p-4">
                <p className="whitespace-pre-wrap text-sm leading-7 text-rose-900">
                  {answer.errorMessage}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4 text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
              <span>{answer.latencyMs ? `${answer.latencyMs} ms` : "-"}</span>
              {(answer.status === "error" || answer.status === "timeout") && onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="rounded-full border border-[var(--border)] px-3 py-1 text-[11px] text-[var(--text)] transition hover:bg-black/5"
                >
                  {copy.common.retry}
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
