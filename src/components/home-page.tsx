"use client";

import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { useAppShell } from "@/components/app-shell-provider";
import {
  getAgentBlueprint,
  getSystemCapabilities,
  getWorkflowSteps
} from "@/lib/interview-team";
import { getCopy, providerOrder } from "@/lib/site-copy";
import type { ProviderCatalogItem } from "@/lib/ai/types";

type HomePageProps = {
  providers: ProviderCatalogItem[];
};

function getStatusLabel(locale: "zh-CN" | "en", status: "active" | "supporting" | "planned") {
  if (locale === "zh-CN") {
    switch (status) {
      case "active":
        return "当前主链路";
      case "supporting":
        return "支撑模块";
      default:
        return "二期能力";
    }
  }

  switch (status) {
    case "active":
      return "Primary flow";
    case "supporting":
      return "Supporting";
    default:
      return "Phase two";
  }
}

function getStatusClass(status: "active" | "supporting" | "planned") {
  switch (status) {
    case "active":
      return "border-emerald-200 bg-emerald-50 text-emerald-800";
    case "supporting":
      return "border-amber-200 bg-amber-50 text-amber-900";
    default:
      return "border-slate-200 bg-slate-100 text-slate-700";
  }
}

export function HomePage({ providers }: HomePageProps) {
  const { locale } = useAppShell();
  const copy = getCopy(locale);
  const agents = getAgentBlueprint(locale);
  const workflowSteps = getWorkflowSteps(locale);
  const capabilities = getSystemCapabilities(locale);

  const labels =
    locale === "zh-CN"
      ? {
          architectureEyebrow: "Agent 团队架构",
          architectureTitle: "谁负责什么、拿什么输入、产出什么结果，一眼看清。",
          architectureBody:
            "我们把求职辅导拆成一支可协作的 AI 团队，而不是把所有事都丢给一个统一助手。这样每个环节都有明确负责人，也更适合持续迭代简历和面试回答。",
          sopEyebrow: "每次投递的标准 SOP",
          sopTitle: "从材料录入到最终报告，整条链路有固定分工和交付物。",
          sopBody:
            "你每次投递时都可以按这条路径复用，让简历优化、问题库、模拟面和复盘始终连在一起。",
          capabilityEyebrow: "技术实现要点",
          capabilityTitle: "这不是静态文案页，而是一套有记忆、有共享上下文的 Agent 系统。",
          capabilityBody:
            "第一版先把页面心智和分析链路搭稳，后续再把结果可视化、豆包电话陪练和完整档案管理接上去。",
          inputEyebrow: "当前版本重点",
          inputTitle: "现在先把主链路做深，再逐步接入更重的练习模块。",
          providerTitle: "底层模型接入",
          providerBody:
            "不同模型负责不同风格的表达和分析深度，但对外统一挂在这套 Agent 工作流下。"
        }
      : {
          architectureEyebrow: "Agent architecture",
          architectureTitle: "See who owns what, what they consume, and what they produce.",
          architectureBody:
            "This product is a coordinated AI team, not a single assistant. Each part of the interview workflow has a named owner and reusable output.",
          sopEyebrow: "Standard SOP",
          sopTitle: "Every submission follows a repeatable path from intake to final report.",
          sopBody:
            "That keeps resume editing, experience mining, pressure questions, and retros connected across rounds.",
          capabilityEyebrow: "System design",
          capabilityTitle: "The goal is an agent system with memory, shared context, and visible progress.",
          capabilityBody:
            "This first version anchors the architecture and analysis loop, then expands into richer visualization and voice practice.",
          inputEyebrow: "Current focus",
          inputTitle: "Go deep on the core workflow first, then layer on heavier practice modules.",
          providerTitle: "Model engines",
          providerBody:
            "Different models bring different strengths, but the user experience stays organized around one team workflow."
        };

  return (
    <div className="page-frame">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-4 pb-16 pt-4 sm:px-6 lg:px-8">
        <section className="grid gap-6 lg:grid-cols-[1.12fr_0.88fr]">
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
                href="#agent-architecture"
                className="rounded-full border border-[var(--border)] bg-white/70 px-5 py-3 text-sm text-[var(--text)] transition hover:bg-white"
              >
                {copy.home.secondaryCta}
              </Link>
            </div>
          </div>

          <aside className="glass-panel rounded-[32px] overflow-hidden">
            <div className="bg-[radial-gradient(circle_at_top_right,_rgba(196,90,49,0.2),_transparent_52%)] px-6 py-8 sm:px-8">
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
                {copy.home.statLabel}
              </p>
              <p className="section-title mt-3 text-3xl leading-tight">
                {copy.home.statValue}
              </p>

              <div className="mt-8 grid gap-3">
                {copy.home.previewBullets.map((item, index) => (
                  <div
                    key={item}
                    className="rounded-3xl border border-[var(--border)] bg-white/75 px-4 py-4 text-sm leading-6 text-[var(--text)]"
                  >
                    <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-semibold text-[var(--accent)]">
                      {index + 1}
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </section>

        <section id="agent-architecture" className="glass-panel rounded-[30px] p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
                {labels.architectureEyebrow}
              </p>
              <h2 className="section-title mt-3 text-4xl">{labels.architectureTitle}</h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">
                {labels.architectureBody}
              </p>
            </div>

            <div className="flex flex-wrap gap-2 self-start">
              {(["active", "supporting", "planned"] as const).map((status) => (
                <span
                  key={status}
                  className={`rounded-full border px-3 py-1 text-xs uppercase tracking-[0.16em] ${getStatusClass(
                    status
                  )}`}
                >
                  {getStatusLabel(locale, status)}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {agents.map((agent) => (
              <article
                key={agent.key}
                className="group rounded-[30px] border border-[var(--border)] bg-white/80 p-5 shadow-[0_18px_40px_rgba(20,27,36,0.06)] transition hover:-translate-y-1 hover:shadow-[0_24px_50px_rgba(20,27,36,0.1)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                      {agent.positioning}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold text-[var(--text)]">
                      {agent.title}
                    </h3>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] ${getStatusClass(
                      agent.status
                    )}`}
                  >
                    {getStatusLabel(locale, agent.status)}
                  </span>
                </div>

                <p className="mt-4 text-sm leading-6 text-[var(--muted)]">{agent.owner}</p>
                <p className="mt-3 text-sm leading-7 text-[var(--text)]">
                  {agent.responsibility}
                </p>

                <div className="mt-5 grid gap-3 rounded-[22px] border border-[var(--border)] bg-[rgba(255,251,245,0.82)] p-4 text-sm leading-6">
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                      {locale === "zh-CN" ? "输入" : "Input"}
                    </p>
                    <p className="mt-1 text-[var(--text)]">{agent.input}</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                      {locale === "zh-CN" ? "输出" : "Output"}
                    </p>
                    <p className="mt-1 text-[var(--text)]">{agent.output}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="glass-panel rounded-[30px] p-6 sm:p-8">
            <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
              {labels.sopEyebrow}
            </p>
            <h2 className="section-title mt-3 text-4xl">{labels.sopTitle}</h2>
            <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--muted)]">
              {labels.sopBody}
            </p>

            <div className="mt-8 grid gap-4">
              {workflowSteps.map((step, index) => (
                <article
                  key={step.key}
                  className="rounded-[28px] border border-[var(--border)] bg-white/78 p-5"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--text)] text-sm font-semibold text-white">
                      {index + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xl font-semibold text-[var(--text)]">
                          {step.title}
                        </h3>
                        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
                          {step.owner}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                        {step.description}
                      </p>
                      <div className="mt-4 rounded-[18px] border border-dashed border-[var(--border)] px-4 py-3 text-sm text-[var(--text)]">
                        <strong>{locale === "zh-CN" ? "本步产出：" : "Deliverable:"}</strong>{" "}
                        {step.output}
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="glass-panel rounded-[30px] p-6 sm:p-8">
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
                {labels.capabilityEyebrow}
              </p>
              <h2 className="section-title mt-3 text-4xl">{labels.capabilityTitle}</h2>
              <p className="mt-4 text-base leading-7 text-[var(--muted)]">
                {labels.capabilityBody}
              </p>

              <div className="mt-8 grid gap-3">
                {capabilities.map((capability) => (
                  <article
                    key={capability.key}
                    className="rounded-[24px] border border-[var(--border)] bg-white/80 p-4"
                  >
                    <h3 className="text-lg font-semibold text-[var(--text)]">
                      {capability.title}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                      {capability.description}
                    </p>
                  </article>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-[30px] p-6 sm:p-8">
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
                {labels.inputEyebrow}
              </p>
              <h2 className="section-title mt-3 text-3xl">{labels.inputTitle}</h2>

              <div className="mt-6 grid gap-3">
                {copy.home.suggestions.map((item) => (
                  <div
                    key={item}
                    className="rounded-[22px] border border-[var(--border)] bg-white/80 px-4 py-4 text-sm leading-6 text-[var(--text)]"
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
                    className="rounded-[22px] border border-[var(--border)] bg-[rgba(255,251,245,0.82)] px-4 py-4 text-sm leading-6 text-[var(--muted)]"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="glass-panel rounded-[30px] p-6 sm:p-8">
          <div className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
                {labels.providerTitle}
              </p>
              <h2 className="section-title mt-3 text-4xl">{copy.home.modelTitle}</h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">
                {labels.providerBody}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              {providerOrder.map((providerId) => {
                const provider = providers.find((item) => item.id === providerId);

                if (!provider) {
                  return null;
                }

                return (
                  <article
                    key={provider.id}
                    className="rounded-[26px] border border-[var(--border)] bg-white/80 p-5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="text-lg font-semibold text-[var(--text)]">
                        {provider.label}
                      </h3>
                      <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs uppercase tracking-[0.16em] text-[var(--accent)]">
                        {provider.mode === "live"
                          ? copy.common.live
                          : provider.mode === "mock"
                            ? copy.common.mock
                            : copy.common.unavailable}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                      {copy.providerDescriptions[provider.id]}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
