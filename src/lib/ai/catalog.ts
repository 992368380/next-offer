import { providerOrder } from "@/lib/site-copy";
import type { ProviderCatalogItem, ProviderId } from "@/lib/ai/types";

type ProviderDefinition = {
  id: ProviderId;
  label: string;
  website: string;
  envKey: string;
  envModel: string;
  envBaseUrl: string;
  defaultBaseUrl: string;
};

export const providerDefinitions: ProviderDefinition[] = [
  {
    id: "openai",
    label: "ChatGPT",
    website: "https://platform.openai.com/docs/overview",
    envKey: "OPENAI_API_KEY",
    envModel: "OPENAI_MODEL",
    envBaseUrl: "OPENAI_BASE_URL",
    defaultBaseUrl: "https://api.openai.com/v1"
  },
  {
    id: "doubao",
    label: "Doubao",
    website: "https://www.volcengine.com/docs/82379/2123434",
    envKey: "ARK_API_KEY",
    envModel: "ARK_MODEL",
    envBaseUrl: "ARK_BASE_URL",
    defaultBaseUrl: "https://ark.cn-beijing.volces.com/api/v3"
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    website: "https://api-docs.deepseek.com/",
    envKey: "DEEPSEEK_API_KEY",
    envModel: "DEEPSEEK_MODEL",
    envBaseUrl: "DEEPSEEK_BASE_URL",
    defaultBaseUrl: "https://api.deepseek.com"
  }
];

type ProviderRuntime = ProviderDefinition & {
  apiKey?: string;
  model?: string;
  baseUrl: string;
  mode: ProviderCatalogItem["mode"];
  missing: string[];
};

function isDevMockEnabled() {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.ENABLE_DEV_PROVIDER_MOCKS === "true"
  );
}

export function getProviderRuntime(): ProviderRuntime[] {
  const mockEnabled = isDevMockEnabled();

  return providerDefinitions.map((definition) => {
    const apiKey = process.env[definition.envKey]?.trim();
    const model = process.env[definition.envModel]?.trim();
    const missing = [];

    if (!apiKey) {
      missing.push("API key");
    }

    if (!model) {
      missing.push("model");
    }

    return {
      ...definition,
      apiKey,
      model,
      baseUrl:
        process.env[definition.envBaseUrl]?.trim() || definition.defaultBaseUrl,
      mode: missing.length === 0 ? "live" : mockEnabled ? "mock" : "unavailable",
      missing
    };
  });
}

export function getProviderCatalog(): ProviderCatalogItem[] {
  const runtimeMap = new Map(getProviderRuntime().map((runtime) => [runtime.id, runtime]));

  return providerOrder.map((id) => {
    const runtime = runtimeMap.get(id);

    if (!runtime) {
      throw new Error(`Missing runtime configuration for ${id}`);
    }

    return {
      id: runtime.id,
      label: runtime.label,
      website: runtime.website,
      model: runtime.model,
      mode: runtime.mode,
      missing: runtime.missing
    };
  });
}

export function getDefaultProviders() {
  return getProviderCatalog()
    .filter((provider) => provider.mode !== "unavailable")
    .map((provider) => provider.id);
}
