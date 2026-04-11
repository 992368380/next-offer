import "server-only";

import { getProviderRuntime } from "@/lib/ai/catalog";
import type {
  ChatAnswer,
  ChatContext,
  ChatRequestBody,
  Locale,
  ProviderId
} from "@/lib/ai/types";

const REQUEST_TIMEOUT_MS = 45000;

function buildChatEndpoint(baseUrl: string) {
  return `${baseUrl.replace(/\/$/, "")}/chat/completions`;
}

function buildSystemPrompt(locale: Locale) {
  if (locale === "zh-CN") {
    return "你是一支 AI 面试辅导团队，由总教练、JD 分析官、经历挖掘官、简历主笔、招聘官和复盘官组成。请基于用户提供的真实材料，输出结构化、具体、可执行、不能编造事实的建议。";
  }

  return "You are an AI interview coaching team made of a head coach, JD analyst, experience miner, resume writer, hiring manager, and retro lead. Produce structured, specific, practical coaching output without inventing facts.";
}

function normalizeContext(context?: ChatContext): ChatContext | undefined {
  if (!context) {
    return undefined;
  }

  const previousPrompt =
    typeof context.previousPrompt === "string"
      ? context.previousPrompt.trim().slice(0, 1200)
      : undefined;

  const previousAnswers = Array.isArray(context.previousAnswers)
    ? context.previousAnswers
        .filter(
          (item): item is NonNullable<ChatContext["previousAnswers"]>[number] =>
            Boolean(item) &&
            typeof item.text === "string" &&
            item.text.trim().length > 0
        )
        .slice(0, 3)
        .map((item) => ({
          provider: item.provider,
          text: item.text.trim().slice(0, 1600)
        }))
    : undefined;

  if (!previousPrompt && (!previousAnswers || previousAnswers.length === 0)) {
    return undefined;
  }

  return {
    previousPrompt,
    previousAnswers
  };
}

function buildUserPrompt(prompt: string, context?: ChatContext) {
  if (!context?.previousPrompt && !context?.previousAnswers?.length) {
    return prompt;
  }

  const sections = [];

  if (context.previousPrompt) {
    sections.push(`Previous round summary:\n${context.previousPrompt}`);
  }

  if (context.previousAnswers?.length) {
    sections.push(
      `Previous engine outputs:\n${context.previousAnswers
        .map((answer) => `- ${answer.provider}: ${answer.text}`)
        .join("\n")}`
    );
  }

  sections.push(`Current request:\n${prompt}`);
  return sections.join("\n\n");
}

function extractContentText(content: unknown) {
  if (typeof content === "string") {
    return content;
  }

  if (!Array.isArray(content)) {
    return "";
  }

  return content
    .map((item) => {
      if (typeof item === "string") {
        return item;
      }

      if (
        item &&
        typeof item === "object" &&
        "text" in item &&
        typeof item.text === "string"
      ) {
        return item.text;
      }

      return "";
    })
    .filter(Boolean)
    .join("\n");
}

function getTimeoutMessage(locale: Locale) {
  return locale === "zh-CN"
    ? "模型响应超时，请稍后重试。"
    : "The provider timed out before returning a response.";
}

function getUnknownErrorMessage(locale: Locale) {
  return locale === "zh-CN" ? "模型返回了未知错误。" : "Unknown provider error.";
}

function getNotConfiguredMessage(locale: Locale) {
  return locale === "zh-CN"
    ? "该引擎尚未配置 API Key 或模型名称。"
    : "Provider credentials are not configured.";
}

function getInvalidResponseMessage(locale: Locale) {
  return locale === "zh-CN"
    ? "模型返回了空内容，请重试。"
    : "The provider returned an empty response.";
}

function getUnknownProviderMessage(locale: Locale) {
  return locale === "zh-CN" ? "请求了未知引擎。" : "Unknown provider requested.";
}

function mapProviderError(
  provider: ProviderId,
  locale: Locale,
  error: unknown,
  startedAt: number
): ChatAnswer {
  const latencyMs = Date.now() - startedAt;

  if (error instanceof DOMException && error.name === "TimeoutError") {
    return {
      provider,
      status: "timeout",
      latencyMs,
      errorCode: "request_timeout",
      errorMessage: getTimeoutMessage(locale)
    };
  }

  if (error instanceof Error) {
    return {
      provider,
      status: "error",
      latencyMs,
      errorCode: "network_error",
      errorMessage: error.message
    };
  }

  return {
    provider,
    status: "error",
    latencyMs,
    errorCode: "unknown_error",
    errorMessage: getUnknownErrorMessage(locale)
  };
}

function buildMockText(provider: ProviderId, locale: Locale, prompt: string) {
  const english = {
    openai: `# Team Assignment
- Head coach: prioritize JD-resume fit and final synthesis
- JD analyst: list must-haves, risks, and interview traps
- Experience miner: identify evidence gaps and missing metrics
- Resume writer: rewrite the strongest bullets with sharper wording
- Hiring manager: pressure-test weak claims
- Retro lead: turn this into the next training loop

# Overall Fit Verdict
- Current fit: promising but still needs sharper evidence
- Strongest signals: ownership, structured thinking, and cross-team execution
- Main gaps: quantified outcomes, tighter JD wording, and stronger proof of depth

# Next Actions
- Rewrite the top third of the resume first
- Recover metrics for the strongest story
- Prepare 3 pressure answers before the next round

Current request:
${prompt}`,
    doubao: `# Team Assignment
- Head coach: decide whether to fix resume wording first or recover missing story details
- JD analyst: translate the role into concrete expectations and keywords
- Experience miner: ask for the metrics, tradeoffs, and conflicts behind your project
- Resume writer: rewrite your wording so it sounds more like a hiring conversation
- Pressure interviewer: challenge weak claims and soft spots
- Retro lead: turn this round into a tighter next loop

# Current Take
- Prioritize role fit and evidence before polishing style
- The biggest missing pieces are proof, scope, and why the result should count as yours
- If an interview happened today, the hardest follow-up would likely be around depth and ownership

# Next Actions
- Turn the strongest 2 stories into structured story cards
- Map JD keywords back to your resume
- Prepare standard answers for your 3 hardest questions

Current request:
${prompt}`,
    deepseek: `# Team Assignment
- Orchestrator: set priority order
- JD analyst: extract must-have requirements
- Experience miner: isolate missing evidence
- Resume writer: improve wording and metrics
- Hiring manager: create hard follow-up questions
- Retro lead: define the next drill

# Risk Review
- Weakest point: insufficient proof for business impact
- Most likely challenge: whether the candidate truly led the work
- Best improvement path: quantify outcomes and clarify decisions

# Interview Traps
- "Why should I believe this result was because of you?"
- "What tradeoff did you make and what did it cost?"
- "What exactly would your manager say you owned?"

Current request:
${prompt}`
  };

  const chinese = {
    openai: `# 团队分工
- 总教练：先判断这一轮该优先补经历还是先改简历
- JD 分析官：提炼 must-have、风险点和高频追问
- 经历挖掘官：找出缺失的数据、决策和冲突细节
- 简历主笔：把最强经历改成更贴 JD 的表达
- 招聘官：从用人经理视角质疑真实性和深度
- 复盘官：把这一轮分析变成下一轮行动清单

# 总体判断
- 这一轮优先级：先把匹配度最高的经历写清楚，再补指标和结果归因
- 当前最强信号：有项目推进感、能协同、表达有结构
- 当前最大问题：量化不足、职责边界不够清楚、缺少高压追问准备

# 下一步行动
- 先改简历开头和最强的 2 段经历
- 先补每段经历里的结果数据和你的关键判断
- 提前准备 3 个最怕的问题的防守版本

本轮材料：
${prompt}`,
    doubao: `# 团队分工
- 总教练：统筹这一轮分析重点
- JD 分析官：负责把岗位要求翻译成人话
- 经历挖掘官：负责追问你到底做了什么
- 简历主笔：负责把内容改得更像招聘官会认可的表达
- 压力面官：负责挑毛病和设计压力问题
- 复盘官：负责整理下一轮训练动作

# 当前结论
- 你现在最需要的不是空泛润色，而是把经历讲具体
- 先补“为什么是你推动的、结果怎么证明、代价是什么”
- 如果马上去面试，最容易被追问的是结果归因和项目深度

# 建议动作
- 先把 JD 关键词和你的经历一一对应
- 把最强项目写成背景-目标-动作-结果-复盘
- 先准备最怕的 3 个问题，不要临场现编

本轮材料：
${prompt}`,
    deepseek: `# 团队分工
- 总教练：确认优先顺序
- JD 分析官：拆岗位要求和关键风险
- 经历挖掘官：锁定待补证据
- 简历主笔：修正表达与量化
- 招聘官：做真实性和深度质疑
- 复盘官：定义下一轮动作

# 风险判断
- 最弱项：证据链不完整
- 最大追问点：你是否真的主导关键决策
- 最优补强路径：补指标、补权责、补跨团队推进细节

# 压力问题示例
- 为什么结果应该算在你头上，而不是团队整体运气？
- 如果重来一次，你会推翻哪个决策？
- 当时最大的反对意见是什么，你是怎么压过去的？

本轮材料：
${prompt}`
  };

  const source = locale === "zh-CN" ? chinese : english;
  return source[provider];
}

async function callMockProvider(
  provider: ProviderId,
  locale: Locale,
  prompt: string
): Promise<ChatAnswer> {
  const startedAt = Date.now();
  await new Promise((resolve) => setTimeout(resolve, 120));

  return {
    provider,
    status: "success",
    latencyMs: Date.now() - startedAt,
    text: buildMockText(provider, locale, prompt)
  };
}

async function callLiveProvider(
  runtime: ReturnType<typeof getProviderRuntime>[number],
  request: ChatRequestBody
): Promise<ChatAnswer> {
  const startedAt = Date.now();

  if (!runtime.apiKey || !runtime.model) {
    return {
      provider: runtime.id,
      status: "error",
      latencyMs: 0,
      errorCode: "not_configured",
      errorMessage: getNotConfiguredMessage(request.locale)
    };
  }

  const response = await fetch(buildChatEndpoint(runtime.baseUrl), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${runtime.apiKey}`
    },
    body: JSON.stringify({
      model: runtime.model,
      stream: false,
      messages: [
        {
          role: "system",
          content: buildSystemPrompt(request.locale)
        },
        {
          role: "user",
          content: buildUserPrompt(request.prompt, normalizeContext(request.context))
        }
      ]
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS)
  });

  const rawBody = await response.text();
  const data = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : {};
  const latencyMs = Date.now() - startedAt;

  if (!response.ok) {
    const providerMessage =
      typeof data.error === "object" &&
      data.error &&
      "message" in data.error &&
      typeof data.error.message === "string"
        ? data.error.message
        : request.locale === "zh-CN"
          ? `模型请求失败，状态码 ${response.status}。`
          : `Provider request failed with status ${response.status}.`;

    return {
      provider: runtime.id,
      status: response.status === 408 || response.status === 504 ? "timeout" : "error",
      latencyMs,
      errorCode:
        response.status === 429
          ? "rate_limited"
          : response.status >= 500
            ? "provider_unavailable"
            : "provider_error",
      errorMessage: providerMessage
    };
  }

  const firstChoice = Array.isArray(data.choices) ? data.choices[0] : undefined;
  const rawContent =
    firstChoice &&
    typeof firstChoice === "object" &&
    "message" in firstChoice &&
    firstChoice.message &&
    typeof firstChoice.message === "object" &&
    "content" in firstChoice.message
      ? firstChoice.message.content
      : undefined;

  const text = extractContentText(rawContent).trim();

  if (!text) {
    return {
      provider: runtime.id,
      status: "error",
      latencyMs,
      errorCode: "invalid_response",
      errorMessage: getInvalidResponseMessage(request.locale)
    };
  }

  return {
    provider: runtime.id,
    status: "success",
    latencyMs,
    text
  };
}

export async function runChatProviders(request: ChatRequestBody): Promise<ChatAnswer[]> {
  const runtimeMap = new Map(getProviderRuntime().map((runtime) => [runtime.id, runtime]));

  return Promise.all(
    request.providers.map(async (provider) => {
      const runtime = runtimeMap.get(provider);

      if (!runtime) {
        return {
          provider,
          status: "error",
          errorCode: "unknown_provider",
          errorMessage: getUnknownProviderMessage(request.locale)
        } satisfies ChatAnswer;
      }

      const startedAt = Date.now();

      try {
        if (runtime.mode === "mock") {
          return callMockProvider(provider, request.locale, request.prompt);
        }

        if (runtime.mode === "unavailable") {
          return {
            provider,
            status: "error",
            latencyMs: 0,
            errorCode: "not_configured",
            errorMessage: getNotConfiguredMessage(request.locale)
          } satisfies ChatAnswer;
        }

        return await callLiveProvider(runtime, request);
      } catch (error) {
        return mapProviderError(provider, request.locale, error, startedAt);
      }
    })
  );
}
