"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { startTransition, useEffect, useRef, useState } from "react";

import { SiteHeader } from "@/components/site-header";
import { ProviderAnswerCard } from "@/components/provider-answer-card";
import { useAppShell } from "@/components/app-shell-provider";
import { getCopy, providerOrder } from "@/lib/site-copy";
import type {
  ChatContext,
  ChatResponseBody,
  ProviderCatalogItem,
  ProviderCardState,
  ProviderId
} from "@/lib/ai/types";

type WorkspaceClientProps = {
  providers: ProviderCatalogItem[];
};

type ActiveTurn = {
  prompt: string;
  requestContext?: ChatContext;
  answers: ProviderCardState[];
};

export function WorkspaceClient({ providers }: WorkspaceClientProps) {
  const { locale, setExportCard } = useAppShell();
  const copy = getCopy(locale);
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultProviders = providers
    .filter((provider) => provider.mode !== "unavailable")
    .map((provider) => provider.id);
  const queryPrompt = searchParams.get("prompt");
  const hasSeededPrompt = useRef(false);

  const [selectedProviders, setSelectedProviders] = useState<ProviderId[]>(defaultProviders);
  const [promptInput, setPromptInput] = useState("");
  const [followUpInput, setFollowUpInput] = useState("");
  const [banner, setBanner] = useState<string | null>(null);
  const [activeTurn, setActiveTurn] = useState<ActiveTurn | null>(null);
  const [activeMobileProvider, setActiveMobileProvider] = useState<ProviderId>(
    providerOrder[0]
  );

  useEffect(() => {
    if (!queryPrompt || hasSeededPrompt.current) {
      return;
    }

    setPromptInput(queryPrompt);
    hasSeededPrompt.current = true;
  }, [queryPrompt]);

  useEffect(() => {
    const nextProvider =
      selectedProviders.find((providerId) => providerId === activeMobileProvider) ??
      selectedProviders[0] ??
      providerOrder[0];
    setActiveMobileProvider(nextProvider);
  }, [activeMobileProvider, selectedProviders]);

  function createAnswerSlots(requestedProviders: ProviderId[]) {
    return providerOrder.map((providerId) => {
      const provider = providers.find((item) => item.id === providerId);

      if (!provider || !requestedProviders.includes(providerId)) {
        return {
          provider: providerId,
          status: "idle"
        } satisfies ProviderCardState;
      }

      if (provider.mode === "unavailable") {
        return {
          provider: providerId,
          status: "error",
          errorCode: "not_configured",
          errorMessage: copy.workspace.unavailableBody
        } satisfies ProviderCardState;
      }

      return {
        provider: providerId,
        status: "loading"
      } satisfies ProviderCardState;
    });
  }

  function buildFollowUpContext(turn: ActiveTurn | null): ChatContext | undefined {
    if (!turn) {
      return undefined;
    }

    const previousAnswers = turn.answers
      .filter((answer) => answer.status === "success" && answer.text)
      .map((answer) => ({
        provider: answer.provider,
        text: answer.text as string
      }));

    if (previousAnswers.length === 0) {
      return undefined;
    }

    return {
      previousPrompt: turn.prompt,
      previousAnswers
    };
  }

  async function runPrompt(
    nextPrompt: string,
    requestedProviders: ProviderId[],
    requestContext?: ChatContext
  ) {
    const trimmedPrompt = nextPrompt.trim();

    if (!trimmedPrompt) {
      setBanner(copy.workspace.emptyPrompt);
      return;
    }

    if (requestedProviders.length === 0) {
      setBanner(copy.workspace.noProvider);
      return;
    }

    const draftTurn: ActiveTurn = {
      prompt: trimmedPrompt,
      requestContext,
      answers: createAnswerSlots(requestedProviders)
    };

    setBanner(null);
    setActiveTurn(draftTurn);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: trimmedPrompt,
          locale,
          providers: requestedProviders,
          context: requestContext
        })
      });

      const payload = (await response.json()) as
        | { error: string }
        | ChatResponseBody;

      if (!response.ok || !("answers" in payload)) {
        throw new Error("error" in payload ? payload.error : "Request failed.");
      }

      setActiveTurn({
        prompt: payload.prompt,
        requestContext,
        answers: providerOrder.map((providerId) => {
          const match = payload.answers.find((answer) => answer.provider === providerId);

          if (!match) {
            return {
              provider: providerId,
              status: "idle"
            } satisfies ProviderCardState;
          }

          return {
            provider: providerId,
            status: match.status,
            text: match.text,
            latencyMs: match.latencyMs,
            errorCode: match.errorCode,
            errorMessage: match.errorMessage
          } satisfies ProviderCardState;
        })
      });
      setFollowUpInput("");
    } catch (error) {
      setBanner(error instanceof Error ? error.message : "Unknown request error.");
      setActiveTurn((current) =>
        current
          ? {
              ...current,
              answers: current.answers.map((answer) =>
                requestedProviders.includes(answer.provider)
                  ? {
                      ...answer,
                      status: "error",
                      errorCode: "network_error",
                      errorMessage:
                        error instanceof Error ? error.message : "Unknown request error."
                    }
                  : answer
              )
            }
          : current
      );
    }
  }

  async function retryProvider(providerId: ProviderId) {
    if (!activeTurn) {
      return;
    }

    setActiveTurn({
      ...activeTurn,
      answers: activeTurn.answers.map((answer) =>
        answer.provider === providerId
          ? {
              ...answer,
              status: "loading",
              text: undefined,
              errorCode: undefined,
              errorMessage: undefined
            }
          : answer
      )
    });

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: activeTurn.prompt,
          locale,
          providers: [providerId],
          context: activeTurn.requestContext
        })
      });

      const payload = (await response.json()) as
        | { error: string }
        | ChatResponseBody;

      if (!response.ok || !("answers" in payload)) {
        throw new Error("error" in payload ? payload.error : "Retry failed.");
      }

      const nextAnswer = payload.answers[0];

      setActiveTurn((current) =>
        current
          ? {
              ...current,
              answers: current.answers.map((answer) =>
                answer.provider === providerId
                  ? {
                      provider: providerId,
                      status: nextAnswer.status,
                      text: nextAnswer.text,
                      latencyMs: nextAnswer.latencyMs,
                      errorCode: nextAnswer.errorCode,
                      errorMessage: nextAnswer.errorMessage
                    }
                  : answer
              )
            }
          : current
      );
    } catch (error) {
      setActiveTurn((current) =>
        current
          ? {
              ...current,
              answers: current.answers.map((answer) =>
                answer.provider === providerId
                  ? {
                      ...answer,
                      status: "error",
                      errorCode: "network_error",
                      errorMessage: error instanceof Error ? error.message : "Retry failed."
                    }
                  : answer
              )
            }
          : current
      );
    }
  }

  function toggleProvider(providerId: ProviderId) {
    const provider = providers.find((item) => item.id === providerId);

    if (!provider || provider.mode === "unavailable") {
      return;
    }

    setSelectedProviders((current) =>
      current.includes(providerId)
        ? current.filter((item) => item !== providerId)
        : [...current, providerId]
    );
  }

  function handleExport() {
    if (!activeTurn) {
      return;
    }

    setExportCard({
      prompt: activeTurn.prompt,
      locale,
      answers: activeTurn.answers,
      exportedAt: new Date().toISOString()
    });

    startTransition(() => {
      router.push("/export");
    });
  }

  const hasAnyProvider = defaultProviders.length > 0;

  return (
    <div className="page-frame">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <section className="glass-panel rounded-[32px] px-6 py-8 sm:px-8">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
            {copy.workspacePage.eyebrow}
          </p>
          <div className="mt-4 grid gap-4 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <h1 className="section-title text-5xl leading-none sm:text-6xl">
                {copy.workspacePage.title}
              </h1>
              <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--muted)]">
                {copy.workspacePage.description}
              </p>
            </div>
            <div className="rounded-[28px] border border-[var(--border)] bg-white/70 p-5 text-sm leading-6 text-[var(--muted)]">
              <p className="font-semibold text-[var(--text)]">{copy.workspace.guidanceTitle}</p>
              <p className="mt-3">{copy.workspace.guidanceBody}</p>
              <p className="mt-3">{copy.workspace.exportHint}</p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.34fr_0.66fr]">
          <aside className="glass-panel rounded-[28px] p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="section-title text-3xl">{copy.workspace.providerPanelTitle}</h2>
              <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                {copy.workspace.selectedCount} {selectedProviders.length}
              </span>
            </div>

            <div className="mt-5 grid gap-3">
              {providerOrder.map((providerId) => {
                const provider = providers.find((item) => item.id === providerId);

                if (!provider) {
                  return null;
                }

                const selected = selectedProviders.includes(provider.id);

                return (
                  <button
                    key={provider.id}
                    type="button"
                    onClick={() => toggleProvider(provider.id)}
                    disabled={provider.mode === "unavailable"}
                    className={`rounded-[24px] border px-4 py-4 text-left transition ${
                      selected
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                        : "border-[var(--border)] bg-white/80"
                    } ${
                      provider.mode === "unavailable"
                        ? "cursor-not-allowed opacity-60"
                        : "hover:-translate-y-0.5"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <strong>{provider.label}</strong>
                      <span className="rounded-full bg-black/5 px-3 py-1 text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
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
                  </button>
                );
              })}
            </div>

            <div className="mt-6">
              <label className="text-sm font-medium text-[var(--text)]" htmlFor="prompt-input">
                {copy.workspace.promptLabel}
              </label>
              <textarea
                id="prompt-input"
                value={promptInput}
                onChange={(event) => setPromptInput(event.target.value)}
                placeholder={copy.workspace.promptPlaceholder}
                rows={7}
                className="mt-3 w-full rounded-[24px] border border-[var(--border)] bg-white/80 px-4 py-4 text-sm leading-7 outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />
            </div>

            <div className="mt-4 grid gap-3">
              <button
                type="button"
                onClick={() => runPrompt(promptInput, selectedProviders)}
                disabled={!hasAnyProvider}
                className="rounded-full bg-[var(--text)] px-5 py-3 text-sm text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copy.workspace.ask}
              </button>
              {!hasAnyProvider && (
                <p className="text-sm leading-6 text-[var(--muted)]">
                  {copy.workspace.noConfiguredProvider}
                </p>
              )}
            </div>

            {banner && (
              <div className="mt-4 rounded-[22px] border border-amber-700/20 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
                {banner}
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-2">
              {copy.home.suggestions.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => setPromptInput(prompt)}
                  className="rounded-full border border-[var(--border)] bg-white/70 px-3 py-2 text-xs text-[var(--muted)] transition hover:bg-white"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </aside>

          <section className="flex flex-col gap-6">
            <div className="glass-panel rounded-[28px] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="section-title text-3xl">{copy.workspace.answerPanelTitle}</h2>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {activeTurn?.prompt
                      ? `${copy.workspace.currentQuestion}: ${activeTurn.prompt}`
                      : copy.workspace.answerSummary}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 no-print">
                  {providerOrder.map((providerId) => {
                    const provider = providers.find((item) => item.id === providerId);

                    if (!provider) {
                      return null;
                    }

                    return (
                      <button
                        key={providerId}
                        type="button"
                        onClick={() => setActiveMobileProvider(providerId)}
                        className={`rounded-full border px-3 py-2 text-xs uppercase tracking-[0.16em] lg:hidden ${
                          activeMobileProvider === providerId
                            ? "border-[var(--text)] bg-[var(--text)] text-white"
                            : "border-[var(--border)] bg-white/80 text-[var(--muted)]"
                        }`}
                      >
                        {provider.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 grid gap-4 lg:hidden">
                {providerOrder.map((providerId) => {
                  if (providerId !== activeMobileProvider) {
                    return null;
                  }

                  const provider = providers.find((item) => item.id === providerId);
                  const answer =
                    activeTurn?.answers.find((item) => item.provider === providerId) ??
                    ({ provider: providerId, status: "idle" } satisfies ProviderCardState);

                  if (!provider) {
                    return null;
                  }

                  return (
                    <ProviderAnswerCard
                      key={provider.id}
                      locale={locale}
                      provider={provider}
                      answer={answer}
                      onRetry={() => retryProvider(provider.id)}
                    />
                  );
                })}
              </div>

              <div className="mt-5 hidden gap-4 lg:grid lg:grid-cols-3">
                {providerOrder.map((providerId) => {
                  const provider = providers.find((item) => item.id === providerId);
                  const answer =
                    activeTurn?.answers.find((item) => item.provider === providerId) ??
                    ({ provider: providerId, status: "idle" } satisfies ProviderCardState);

                  if (!provider) {
                    return null;
                  }

                  return (
                    <ProviderAnswerCard
                      key={provider.id}
                      locale={locale}
                      provider={provider}
                      answer={answer}
                      onRetry={() => retryProvider(provider.id)}
                    />
                  );
                })}
              </div>
            </div>

            <div className="glass-panel rounded-[28px] p-6">
              <label className="text-sm font-medium text-[var(--text)]" htmlFor="follow-up-input">
                {copy.workspace.followUpLabel}
              </label>
              <textarea
                id="follow-up-input"
                value={followUpInput}
                onChange={(event) => setFollowUpInput(event.target.value)}
                placeholder={copy.workspace.followUpPlaceholder}
                rows={4}
                className="mt-3 w-full rounded-[24px] border border-[var(--border)] bg-white/80 px-4 py-4 text-sm leading-7 outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
              />

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() =>
                    runPrompt(followUpInput, selectedProviders, buildFollowUpContext(activeTurn))
                  }
                  className="rounded-full bg-[var(--text)] px-5 py-3 text-sm text-white transition hover:-translate-y-0.5"
                >
                  {copy.workspace.followUpAction}
                </button>
                <button
                  type="button"
                  onClick={handleExport}
                  disabled={!activeTurn}
                  className="rounded-full border border-[var(--border)] bg-white/80 px-5 py-3 text-sm text-[var(--text)] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {copy.workspace.exportAction}
                </button>
                <Link
                  href="/export"
                  className="rounded-full border border-transparent px-5 py-3 text-sm text-[var(--muted)] underline-offset-4 transition hover:text-[var(--text)] hover:underline"
                >
                  {copy.common.export}
                </Link>
              </div>
            </div>
          </section>
        </section>
      </main>
    </div>
  );
}
