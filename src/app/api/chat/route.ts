import { NextResponse } from "next/server";

import { getDefaultProviders } from "@/lib/ai/catalog";
import { runChatProviders } from "@/lib/ai/service";
import {
  providerIds,
  type ChatContext,
  type ChatRequestBody,
  type ProviderId
} from "@/lib/ai/types";
import { isLocale } from "@/lib/site-copy";

function isProviderId(value: unknown): value is ProviderId {
  return typeof value === "string" && providerIds.includes(value as ProviderId);
}

function normalizeContext(value: unknown): ChatContext | undefined {
  if (!value || typeof value !== "object") {
    return undefined;
  }

  const candidate = value as Partial<ChatContext>;

  return {
    previousPrompt:
      typeof candidate.previousPrompt === "string"
        ? candidate.previousPrompt
        : undefined,
    previousAnswers: Array.isArray(candidate.previousAnswers)
      ? candidate.previousAnswers.filter(
          (item): item is NonNullable<ChatContext["previousAnswers"]>[number] =>
            Boolean(item) &&
            isProviderId(item.provider) &&
            typeof item.text === "string"
        )
      : undefined
  };
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<ChatRequestBody>;
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";

    if (!prompt) {
      return NextResponse.json(
        { error: "A non-empty prompt is required." },
        { status: 400 }
      );
    }

    const locale = body.locale ?? "";

    if (!isLocale(locale)) {
      return NextResponse.json(
        { error: "Locale must be either zh-CN or en." },
        { status: 400 }
      );
    }

    const requestedProviders = Array.isArray(body.providers)
      ? Array.from(new Set(body.providers.filter(isProviderId)))
      : [];
    const providers = requestedProviders.length > 0 ? requestedProviders : getDefaultProviders();

    if (providers.length === 0) {
      return NextResponse.json(
        { error: "No providers are configured for this environment." },
        { status: 400 }
      );
    }

    const payload: ChatRequestBody = {
      prompt,
      locale,
      providers,
      context: normalizeContext(body.context)
    };

    const answers = await runChatProviders(payload);

    return NextResponse.json(
      {
        requestId: crypto.randomUUID(),
        prompt,
        answers
      },
      {
        headers: {
          "Cache-Control": "no-store"
        }
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unknown server error."
      },
      { status: 500 }
    );
  }
}
