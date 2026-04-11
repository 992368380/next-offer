"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  startTransition,
  useEffect,
  useRef,
  useState,
  type RefObject
} from "react";

import { SiteHeader } from "@/components/site-header";
import { ProviderAnswerCard } from "@/components/provider-answer-card";
import { useAppShell } from "@/components/app-shell-provider";
import {
  buildCaseTitle,
  buildCoachingPrompt,
  getTeamRoles,
  getWorkflowSteps,
  hasPrimaryMaterials,
  type CoachingIntake
} from "@/lib/interview-team";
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
  title: string;
  prompt: string;
  intake: CoachingIntake;
  requestContext?: ChatContext;
  answers: ProviderCardState[];
};

const emptyIntake: CoachingIntake = {
  targetRole: "",
  targetCompany: "",
  targetIndustry: "",
  resumeText: "",
  targetJD: "",
  strongestExperiences: "",
  weakAreas: "",
  fearedQuestions: "",
  portfolioLinks: "",
  xiaohongshuResearch: "",
  extraNotes: ""
};

export function WorkspaceClient({ providers }: WorkspaceClientProps) {
  const { locale, setExportCard } = useAppShell();
  const copy = getCopy(locale);
  const router = useRouter();
  const searchParams = useSearchParams();
  const teamRoles = getTeamRoles(locale);
  const workflowSteps = getWorkflowSteps(locale);
  const defaultProviders = providers
    .filter((provider) => provider.mode !== "unavailable")
    .map((provider) => provider.id);
  const hasSeededParams = useRef(false);

  const [selectedProviders, setSelectedProviders] = useState<ProviderId[]>(defaultProviders);
  const [followUpInput, setFollowUpInput] = useState("");
  const [banner, setBanner] = useState<string | null>(null);
  const [activeTurn, setActiveTurn] = useState<ActiveTurn | null>(null);
  const [activeMobileProvider, setActiveMobileProvider] = useState<ProviderId>(
    providerOrder[0]
  );
  const [intake, setIntake] = useState<CoachingIntake>(emptyIntake);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPrimaryMaterialError, setShowPrimaryMaterialError] = useState(false);
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const targetRoleRef = useRef<HTMLInputElement | null>(null);
  const resumeTextRef = useRef<HTMLTextAreaElement | null>(null);
  const targetJdRef = useRef<HTMLTextAreaElement | null>(null);
  const strongestExperiencesRef = useRef<HTMLTextAreaElement | null>(null);
  const fearedQuestionsRef = useRef<HTMLTextAreaElement | null>(null);
  const weakAreasRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (hasSeededParams.current) {
      return;
    }

    const role = searchParams.get("role");
    const company = searchParams.get("company");

    if (!role && !company) {
      hasSeededParams.current = true;
      return;
    }

    setIntake((current) => ({
      ...current,
      targetRole: role ?? current.targetRole,
      targetCompany: company ?? current.targetCompany
    }));
    hasSeededParams.current = true;
  }, [searchParams]);

  useEffect(() => {
    const nextProvider =
      selectedProviders.find((providerId) => providerId === activeMobileProvider) ??
      selectedProviders[0] ??
      providerOrder[0];
    setActiveMobileProvider(nextProvider);
  }, [activeMobileProvider, selectedProviders]);

  function updateIntake<K extends keyof CoachingIntake>(field: K, value: CoachingIntake[K]) {
    if (showPrimaryMaterialError) {
      setShowPrimaryMaterialError(false);
    }

    setIntake((current) => ({
      ...current,
      [field]: value
    }));
  }

  function showBanner(message: string) {
    setBanner(message);
    requestAnimationFrame(() => {
      if (typeof bannerRef.current?.scrollIntoView !== "function") {
        return;
      }

      bannerRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    });
  }

  function focusFirstPrimaryField(nextIntake: CoachingIntake) {
    const prioritizedFields: Array<{
      value: string;
      ref: RefObject<HTMLInputElement | null> | RefObject<HTMLTextAreaElement | null>;
    }> = [
      { value: nextIntake.resumeText, ref: resumeTextRef },
      { value: nextIntake.targetJD, ref: targetJdRef },
      { value: nextIntake.strongestExperiences, ref: strongestExperiencesRef },
      { value: nextIntake.fearedQuestions, ref: fearedQuestionsRef },
      { value: nextIntake.weakAreas, ref: weakAreasRef },
      { value: nextIntake.targetRole, ref: targetRoleRef }
    ];

    const firstEmpty = prioritizedFields.find((field) => field.value.trim().length === 0);
    firstEmpty?.ref.current?.focus();
  }

  function getInputClass(shouldHighlight: boolean) {
    return `mt-3 w-full rounded-[20px] bg-white/80 px-4 py-3 text-sm outline-none transition placeholder:text-[var(--muted)] ${
      shouldHighlight
        ? "border border-rose-400 ring-4 ring-rose-100 focus:border-rose-500"
        : "border border-[var(--border)] focus:border-[var(--accent)]"
    }`;
  }

  function getTextareaClass(shouldHighlight: boolean) {
    return `mt-3 w-full rounded-[24px] bg-white/80 px-4 py-4 text-sm leading-7 outline-none transition placeholder:text-[var(--muted)] ${
      shouldHighlight
        ? "border border-rose-400 ring-4 ring-rose-100 focus:border-rose-500"
        : "border border-[var(--border)] focus:border-[var(--accent)]"
    }`;
  }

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
      previousPrompt: turn.title,
      previousAnswers
    };
  }

  async function runAnalysis(
    nextIntake: CoachingIntake,
    requestedProviders: ProviderId[],
    followUpNote?: string
  ) {
    if (!hasPrimaryMaterials(nextIntake)) {
      setShowPrimaryMaterialError(true);
      showBanner(copy.workspace.emptyPrompt);
      focusFirstPrimaryField(nextIntake);
      return;
    }

    if (requestedProviders.length === 0) {
      showBanner(copy.workspace.noProvider);
      return;
    }

    const title = buildCaseTitle(nextIntake, locale);
    const prompt = buildCoachingPrompt(nextIntake, locale, followUpNote);
    const requestContext = followUpNote ? buildFollowUpContext(activeTurn) : undefined;

    const draftTurn: ActiveTurn = {
      title,
      prompt,
      intake: nextIntake,
      requestContext,
      answers: createAnswerSlots(requestedProviders)
    };

    setShowPrimaryMaterialError(false);
    setBanner(null);
    setIsSubmitting(true);
    setActiveTurn(draftTurn);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt,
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
        title,
        prompt,
        intake: nextIntake,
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
      showBanner(error instanceof Error ? error.message : "Unknown request error.");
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
    } finally {
      setIsSubmitting(false);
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
      title: activeTurn.title,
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
  const highlightPrimaryInputs = showPrimaryMaterialError && !hasPrimaryMaterials(intake);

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
              <div className="mt-4 grid gap-3">
                {workflowSteps.slice(0, 3).map((step, index) => (
                  <div
                    key={step.key}
                    className="rounded-[18px] border border-[var(--border)] bg-white/75 px-4 py-3"
                  >
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                      {index + 1}. {step.owner}
                    </p>
                    <p className="mt-2 font-medium text-[var(--text)]">{step.title}</p>
                    <p className="mt-1 text-xs leading-6 text-[var(--muted)]">
                      {step.output}
                    </p>
                  </div>
                ))}
              </div>
              <p className="mt-4">{copy.workspace.exportHint}</p>
            </div>
          </div>
        </section>

        <section className="glass-panel rounded-[28px] p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr]">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
                {copy.workspace.rolesTitle}
              </p>
              <h2 className="section-title mt-3 text-4xl">
                {copy.workspace.rolesDescription}
              </h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {teamRoles.map((role) => (
                <article
                  key={role.key}
                  className="rounded-3xl border border-[var(--border)] bg-white/80 p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
                        {role.positioning}
                      </p>
                      <h3 className="mt-3 text-xl font-semibold text-[var(--text)]">
                        {role.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
                      {role.owner}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                    {role.responsibility}
                  </p>
                  <div className="mt-4 grid gap-3 rounded-[20px] border border-[var(--border)] bg-[rgba(255,251,245,0.82)] p-4 text-sm leading-6">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                        {locale === "zh-CN" ? "输入" : "Input"}
                      </p>
                      <p className="mt-1 text-[var(--text)]">{role.input}</p>
                    </div>
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--muted)]">
                        {locale === "zh-CN" ? "输出" : "Output"}
                      </p>
                      <p className="mt-1 text-[var(--text)]">{role.output}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[0.4fr_0.6fr]">
          <aside className="glass-panel rounded-[28px] p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="section-title text-3xl">{copy.workspace.intakeTitle}</h2>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  {copy.workspace.intakeDescription}
                </p>
              </div>
              <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                {copy.workspace.selectedCount} {selectedProviders.length}
              </span>
            </div>

            <div className="mt-6 grid gap-4">
              <div>
                <label className="text-sm font-medium text-[var(--text)]" htmlFor="target-role">
                  {copy.workspace.targetRoleLabel}
                </label>
                <input
                  id="target-role"
                  ref={targetRoleRef}
                  value={intake.targetRole}
                  onChange={(event) => updateIntake("targetRole", event.target.value)}
                  placeholder={copy.workspace.targetRolePlaceholder}
                  aria-invalid={highlightPrimaryInputs && intake.targetRole.trim().length === 0}
                  className={getInputClass(
                    highlightPrimaryInputs && intake.targetRole.trim().length === 0
                  )}
                />
                <p className="mt-2 text-xs leading-6 text-[var(--muted)]">
                  {copy.workspace.roleHint}
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label
                    className="text-sm font-medium text-[var(--text)]"
                    htmlFor="target-company"
                  >
                    {copy.workspace.targetCompanyLabel}
                  </label>
                  <input
                    id="target-company"
                    value={intake.targetCompany}
                    onChange={(event) => updateIntake("targetCompany", event.target.value)}
                    placeholder={copy.workspace.targetCompanyPlaceholder}
                    className="mt-3 w-full rounded-[20px] border border-[var(--border)] bg-white/80 px-4 py-3 text-sm outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label
                    className="text-sm font-medium text-[var(--text)]"
                    htmlFor="target-industry"
                  >
                    {copy.workspace.targetIndustryLabel}
                  </label>
                  <input
                    id="target-industry"
                    value={intake.targetIndustry}
                    onChange={(event) => updateIntake("targetIndustry", event.target.value)}
                    placeholder={copy.workspace.targetIndustryPlaceholder}
                    className="mt-3 w-full rounded-[20px] border border-[var(--border)] bg-white/80 px-4 py-3 text-sm outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-[var(--text)]" htmlFor="resume-text">
                  {copy.workspace.resumeLabel}
                </label>
                <textarea
                  id="resume-text"
                  ref={resumeTextRef}
                  value={intake.resumeText}
                  onChange={(event) => updateIntake("resumeText", event.target.value)}
                  placeholder={copy.workspace.resumePlaceholder}
                  rows={9}
                  aria-invalid={highlightPrimaryInputs && intake.resumeText.trim().length === 0}
                  className={getTextareaClass(
                    highlightPrimaryInputs && intake.resumeText.trim().length === 0
                  )}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-[var(--text)]" htmlFor="target-jd">
                  {copy.workspace.jdLabel}
                </label>
                <textarea
                  id="target-jd"
                  ref={targetJdRef}
                  value={intake.targetJD}
                  onChange={(event) => updateIntake("targetJD", event.target.value)}
                  placeholder={copy.workspace.jdPlaceholder}
                  rows={8}
                  aria-invalid={highlightPrimaryInputs && intake.targetJD.trim().length === 0}
                  className={getTextareaClass(
                    highlightPrimaryInputs && intake.targetJD.trim().length === 0
                  )}
                />
              </div>

              <div>
                <label
                  className="text-sm font-medium text-[var(--text)]"
                  htmlFor="strongest-experiences"
                >
                  {copy.workspace.experiencesLabel}
                </label>
                <textarea
                  id="strongest-experiences"
                  ref={strongestExperiencesRef}
                  value={intake.strongestExperiences}
                  onChange={(event) =>
                    updateIntake("strongestExperiences", event.target.value)
                  }
                  placeholder={copy.workspace.experiencesPlaceholder}
                  rows={6}
                  aria-invalid={
                    highlightPrimaryInputs &&
                    intake.strongestExperiences.trim().length === 0
                  }
                  className={getTextareaClass(
                    highlightPrimaryInputs &&
                      intake.strongestExperiences.trim().length === 0
                  )}
                />
              </div>

              <div className="grid gap-4">
                <div>
                  <label
                    className="text-sm font-medium text-[var(--text)]"
                    htmlFor="weak-areas"
                  >
                    {copy.workspace.weakAreasLabel}
                  </label>
                  <textarea
                    id="weak-areas"
                    ref={weakAreasRef}
                    value={intake.weakAreas}
                    onChange={(event) => updateIntake("weakAreas", event.target.value)}
                    placeholder={copy.workspace.weakAreasPlaceholder}
                    rows={4}
                    aria-invalid={highlightPrimaryInputs && intake.weakAreas.trim().length === 0}
                    className={getTextareaClass(
                      highlightPrimaryInputs && intake.weakAreas.trim().length === 0
                    )}
                  />
                </div>

                <div>
                  <label
                    className="text-sm font-medium text-[var(--text)]"
                    htmlFor="feared-questions"
                  >
                    {copy.workspace.fearedQuestionsLabel}
                  </label>
                  <textarea
                    id="feared-questions"
                    ref={fearedQuestionsRef}
                    value={intake.fearedQuestions}
                    onChange={(event) => updateIntake("fearedQuestions", event.target.value)}
                    placeholder={copy.workspace.fearedQuestionsPlaceholder}
                    rows={4}
                    aria-invalid={
                      highlightPrimaryInputs && intake.fearedQuestions.trim().length === 0
                    }
                    className={getTextareaClass(
                      highlightPrimaryInputs &&
                        intake.fearedQuestions.trim().length === 0
                    )}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-[var(--text)]" htmlFor="portfolio">
                    {copy.workspace.portfolioLabel}
                  </label>
                  <textarea
                    id="portfolio"
                    value={intake.portfolioLinks}
                    onChange={(event) => updateIntake("portfolioLinks", event.target.value)}
                    placeholder={copy.workspace.portfolioPlaceholder}
                    rows={3}
                    className="mt-3 w-full rounded-[24px] border border-[var(--border)] bg-white/80 px-4 py-4 text-sm leading-7 outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-[var(--text)]" htmlFor="research">
                    {copy.workspace.researchLabel}
                  </label>
                  <textarea
                    id="research"
                    value={intake.xiaohongshuResearch}
                    onChange={(event) =>
                      updateIntake("xiaohongshuResearch", event.target.value)
                    }
                    placeholder={copy.workspace.researchPlaceholder}
                    rows={3}
                    className="mt-3 w-full rounded-[24px] border border-[var(--border)] bg-white/80 px-4 py-4 text-sm leading-7 outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-[var(--text)]" htmlFor="extra-notes">
                    {copy.workspace.extraNotesLabel}
                  </label>
                  <textarea
                    id="extra-notes"
                    value={intake.extraNotes}
                    onChange={(event) => updateIntake("extraNotes", event.target.value)}
                    placeholder={copy.workspace.extraNotesPlaceholder}
                    rows={3}
                    className="mt-3 w-full rounded-[24px] border border-[var(--border)] bg-white/80 px-4 py-4 text-sm leading-7 outline-none transition placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-[var(--text)]">
                  {copy.workspace.providerPanelTitle}
                </h3>
                <span className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                  {copy.common.providerEngine}
                </span>
              </div>
              <div className="mt-4 grid gap-3">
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
            </div>

            <div className="mt-6 grid gap-3">
              <div
                className={`rounded-[22px] border px-4 py-3 text-sm leading-6 ${
                  highlightPrimaryInputs
                    ? "border-rose-300 bg-rose-50 text-rose-900"
                    : "border-[var(--border)] bg-white/75 text-[var(--muted)]"
                }`}
              >
                {copy.workspace.minimumInputHint}
              </div>
              <button
                type="button"
                onClick={() => runAnalysis(intake, selectedProviders)}
                disabled={!hasAnyProvider || isSubmitting}
                className="rounded-full bg-[var(--text)] px-5 py-3 text-sm text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isSubmitting ? copy.workspace.submitting : copy.workspace.ask}
              </button>
              {!hasAnyProvider && (
                <p className="text-sm leading-6 text-[var(--muted)]">
                  {copy.workspace.noConfiguredProvider}
                </p>
              )}
            </div>

            {banner && (
              <div
                ref={bannerRef}
                role="status"
                aria-live="polite"
                className="mt-4 rounded-[22px] border border-amber-700/20 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900"
              >
                {banner}
              </div>
            )}
          </aside>

          <section className="flex flex-col gap-6">
            <div className="glass-panel rounded-[28px] p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="section-title text-3xl">{copy.workspace.answerPanelTitle}</h2>
                  <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                    {activeTurn?.title
                      ? `${copy.workspace.currentQuestion}: ${activeTurn.title}`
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
                  onClick={() => runAnalysis(intake, selectedProviders, followUpInput)}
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
