export const providerIds = ["openai", "doubao", "deepseek"] as const;

export type ProviderId = (typeof providerIds)[number];

export type Locale = "zh-CN" | "en";

export type ProviderMode = "live" | "mock" | "unavailable";

export type ProviderStatus = "idle" | "loading" | "success" | "error" | "timeout";

export type ChatContext = {
  previousPrompt?: string;
  previousAnswers?: {
    provider: ProviderId;
    text: string;
  }[];
};

export type ChatRequestBody = {
  prompt: string;
  locale: Locale;
  providers: ProviderId[];
  context?: ChatContext;
};

export type ChatAnswer = {
  provider: ProviderId;
  status: Exclude<ProviderStatus, "idle" | "loading">;
  text?: string;
  latencyMs?: number;
  errorCode?: string;
  errorMessage?: string;
};

export type ChatResponseBody = {
  requestId: string;
  prompt: string;
  answers: ChatAnswer[];
};

export type ProviderCatalogItem = {
  id: ProviderId;
  label: string;
  website: string;
  model?: string;
  mode: ProviderMode;
  missing: string[];
};

export type ProviderCardState = {
  provider: ProviderId;
  status: ProviderStatus;
  text?: string;
  latencyMs?: number;
  errorCode?: string;
  errorMessage?: string;
};

export type AnswerCard = {
  title: string;
  prompt: string;
  locale: Locale;
  answers: {
    provider: ProviderId;
    text?: string;
    status: ProviderStatus;
    latencyMs?: number;
    errorMessage?: string;
  }[];
  exportedAt: string;
};
