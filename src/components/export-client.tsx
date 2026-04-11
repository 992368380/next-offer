"use client";

import { useState } from "react";

import { SiteHeader } from "@/components/site-header";
import { StructuredAnswerContent } from "@/components/structured-answer-content";
import { useAppShell } from "@/components/app-shell-provider";
import { buildAnswerCardMarkdown } from "@/lib/markdown";
import { getCopy, providerOrder } from "@/lib/site-copy";
import type { ProviderId, ProviderStatus } from "@/lib/ai/types";

const providerLabels: Record<ProviderId, string> = {
  openai: "ChatGPT",
  doubao: "Doubao",
  deepseek: "DeepSeek"
};

function getStatusLabel(locale: "zh-CN" | "en", status: ProviderStatus) {
  if (locale === "zh-CN") {
    switch (status) {
      case "success":
        return "已完成";
      case "error":
        return "错误";
      case "timeout":
        return "超时";
      case "loading":
        return "分析中";
      default:
        return "待生成";
    }
  }

  switch (status) {
    case "success":
      return "Ready";
    case "error":
      return "Error";
    case "timeout":
      return "Timed out";
    case "loading":
      return "Loading";
    default:
      return "Idle";
  }
}

export function ExportClient() {
  const { locale, exportCard } = useAppShell();
  const copy = getCopy(locale);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!exportCard) {
      return;
    }

    await navigator.clipboard.writeText(buildAnswerCardMarkdown(exportCard));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return (
    <div className="page-frame">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <section className="glass-panel rounded-[32px] px-6 py-8 sm:px-8">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
            {copy.common.export}
          </p>
          <h1 className="section-title mt-3 text-5xl leading-none sm:text-6xl">
            {copy.exportPage.title}
          </h1>
          <p className="mt-4 text-base leading-7 text-[var(--muted)]">
            {copy.exportPage.subtitle}
          </p>

          <div className="no-print mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!exportCard}
              className="rounded-full bg-[var(--text)] px-5 py-3 text-sm text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? copy.common.copied : copy.common.copy}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={!exportCard}
              className="rounded-full border border-[var(--border)] bg-white/80 px-5 py-3 text-sm text-[var(--text)] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copy.common.print}
            </button>
          </div>
        </section>

        {!exportCard ? (
          <section className="glass-panel rounded-[28px] p-8">
            <h2 className="section-title text-3xl">{copy.exportPage.emptyTitle}</h2>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">
              {copy.exportPage.emptyBody}
            </p>
          </section>
        ) : (
          <>
            <section className="glass-panel rounded-[28px] p-6 sm:p-8">
              <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
                <div>
                  <p className="text-sm uppercase tracking-[0.18em] text-[var(--muted)]">
                    {copy.workspace.currentQuestion}
                  </p>
                  <h2 className="section-title mt-3 text-4xl leading-tight">
                    {exportCard.title}
                  </h2>
                  <p className="mt-4 text-sm leading-6 text-[var(--muted)]">
                    {copy.exportPage.generatedAt}:{" "}
                    {new Date(exportCard.exportedAt).toLocaleString(exportCard.locale)}
                  </p>
                </div>

                <div className="grid gap-4">
                  {providerOrder.map((providerId) => {
                    const answer = exportCard.answers.find(
                      (entry) => entry.provider === providerId
                    );

                    if (!answer) {
                      return null;
                    }

                    return (
                      <article
                        key={providerId}
                        className="rounded-[24px] border border-[var(--border)] bg-white/80 p-5"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="text-lg font-semibold">
                            {providerLabels[providerId]}
                          </h3>
                          <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                            {getStatusLabel(locale, answer.status)}
                          </span>
                        </div>

                        <div className="mt-4">
                          {answer.status === "success" ? (
                            <StructuredAnswerContent locale={locale} content={answer.text} />
                          ) : (
                            <div className="rounded-[20px] border border-rose-200 bg-rose-50 p-4">
                              <p className="whitespace-pre-wrap text-sm leading-7 text-rose-900">
                                {answer.errorMessage || "-"}
                              </p>
                            </div>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="glass-panel rounded-[28px] p-6 sm:p-8">
              <h2 className="section-title text-3xl">{copy.exportPage.markdownTitle}</h2>
              <pre className="mt-5 overflow-x-auto rounded-[24px] border border-[var(--border)] bg-[#fffdf8] p-5 text-sm leading-7 text-[var(--text)]">
                {buildAnswerCardMarkdown(exportCard)}
              </pre>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
