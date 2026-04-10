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
    return "你是一名面试教练。请直接给出可以在面试里说出口的回答，要求结构清晰、真实具体、表达自然，避免空话和套话。";
  }

  return "You are an interview coach. Respond with practical interview-ready wording that sounds specific, honest, and easy to say out loud.";
}

function normalizeContext(context?: ChatContext): ChatContext | undefined {
  if (!context) {
    return undefined;
  }

  const previousPrompt =
    typeof context.previousPrompt === "string"
      ? context.previousPrompt.trim().slice(0, 800)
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
          text: item.text.trim().slice(0, 1200)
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
    sections.push(`Previous round prompt:\n${context.previousPrompt}`);
  }

  if (context.previousAnswers?.length) {
    sections.push(
      `Previous model snapshots:\n${context.previousAnswers
        .map((answer) => `- ${answer.provider}: ${answer.text}`)
        .join("\n")}`
    );
  }

  sections.push(`Current user prompt:\n${prompt}`);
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
    ? "该模型尚未配置 API Key 或模型名称。"
    : "Provider credentials are not configured.";
}

function getInvalidResponseMessage(locale: Locale) {
  return locale === "zh-CN"
    ? "模型返回了空内容，请重试。"
    : "The provider returned an empty response.";
}

function getUnknownProviderMessage(locale: Locale) {
  return locale === "zh-CN" ? "请求了未知模型。" : "Unknown provider requested.";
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
    openai: `Here is a polished interview-ready version:

1. Start with the situation in one sentence.
2. Explain what you owned and why it mattered.
3. Close with a measurable result and one reflection.

For this prompt, lead with your strongest business impact and keep the tone calm.`,
    doubao: `Try a more natural spoken version:

- Start with a direct answer instead of background.
- Use one concrete project detail.
- End with what the experience taught you.

This tone works well when you want to sound confident but not scripted.`,
    deepseek: `Use a logic-first structure:

- Problem: what made the situation difficult
- Action: what decision you made and why
- Result: what changed afterward

If the interviewer keeps digging, prepare one metric and one trade-off from your story.`
  };

  const chinese = {
    openai: `可以先用一个更成熟、能直接说出口的版本：

1. 先用一句话交代场景。
2. 说明你具体负责了什么，以及为什么重要。
3. 用结果和复盘收尾。

这道题建议先说最有业务价值的部分，再补执行过程。`,
    doubao: `如果你想让表达更像真实面试现场，可以这样组织：

- 先直接回答，不要铺垫太久。
- 加一个具体细节，让内容更可信。
- 最后补一句这段经历让你学到了什么。

整体语气尽量自然，像面对面交流。`,
    deepseek: `这类题更适合走“问题 - 行动 - 结果”的逻辑链：

- 问题是什么，难点在哪里
- 你为什么这样判断、这样做
- 最后带来了什么结果

如果面试官继续追问，最好再准备一个数据和一个取舍点。`
  };

  const source = locale === "zh-CN" ? chinese : english;
  return `${source[provider]}\n\nCurrent prompt:\n${prompt}`;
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
