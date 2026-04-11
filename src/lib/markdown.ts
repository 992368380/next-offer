import type { AnswerCard, Locale, ProviderId, ProviderStatus } from "@/lib/ai/types";

export type StructuredMarkdownBlock =
  | {
      type: "paragraph";
      text: string;
    }
  | {
      type: "list";
      ordered: boolean;
      items: string[];
    };

export type StructuredMarkdownSection = {
  id: string;
  level: 1 | 2 | 3;
  title: string;
  parents: string[];
  blocks: StructuredMarkdownBlock[];
};

const providerLabels: Record<ProviderId, { "zh-CN": string; en: string }> = {
  openai: {
    "zh-CN": "ChatGPT",
    en: "ChatGPT"
  },
  doubao: {
    "zh-CN": "Doubao",
    en: "Doubao"
  },
  deepseek: {
    "zh-CN": "DeepSeek",
    en: "DeepSeek"
  }
};

function getFallbackTitle(locale: Locale) {
  return locale === "zh-CN" ? "概览" : "Overview";
}

function normalizeStructuredMarkdown(source: string) {
  return source
    .replace(/\r\n?/g, "\n")
    .replace(/([^\n])\s+(#{1,3}\s+)/g, "$1\n\n$2")
    .replace(/([^\n])\s+(\d+\.\s+(?:\*\*|[A-Za-z0-9\u4e00-\u9fff]))/g, "$1\n$2")
    .replace(/([^\n])\s+([-*]\s+(?:\*\*|[A-Za-z0-9\u4e00-\u9fff]))/g, "$1\n$2")
    .replace(/([^\n])\s+(\*\*[^*\n]{2,80}\*\*[:：])/g, "$1\n$2")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function getStatusLabel(locale: Locale, status: ProviderStatus) {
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

function startSection(
  sections: StructuredMarkdownSection[],
  title: string,
  level: 1 | 2 | 3,
  parents: string[]
) {
  const nextSection: StructuredMarkdownSection = {
    id: `section-${sections.length + 1}`,
    level,
    title: title.trim(),
    parents,
    blocks: []
  };

  sections.push(nextSection);
  return nextSection;
}

export function parseStructuredMarkdown(
  source: string | undefined,
  locale: Locale
): StructuredMarkdownSection[] {
  const normalized = normalizeStructuredMarkdown(source ?? "");

  if (!normalized) {
    return [];
  }

  const sections: StructuredMarkdownSection[] = [];
  const headingTrail: Array<string | undefined> = [];
  const lines = normalized.split("\n");
  const fallbackTitle = getFallbackTitle(locale);

  let currentSection: StructuredMarkdownSection | null = null;
  let paragraphBuffer: string[] = [];
  let listBuffer: { ordered: boolean; items: string[] } | null = null;

  function ensureSection() {
    if (!currentSection) {
      currentSection = startSection(sections, fallbackTitle, 1, []);
    }

    return currentSection;
  }

  function flushParagraph() {
    if (paragraphBuffer.length === 0) {
      return;
    }

    ensureSection().blocks.push({
      type: "paragraph",
      text: paragraphBuffer.join("\n")
    });
    paragraphBuffer = [];
  }

  function flushList() {
    if (!listBuffer || listBuffer.items.length === 0) {
      listBuffer = null;
      return;
    }

    ensureSection().blocks.push({
      type: "list",
      ordered: listBuffer.ordered,
      items: listBuffer.items
    });
    listBuffer = null;
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);

    if (headingMatch) {
      flushParagraph();
      flushList();

      const level = headingMatch[1].length as 1 | 2 | 3;
      const title = headingMatch[2].trim();
      headingTrail[level - 1] = title;
      headingTrail.length = level;
      currentSection = startSection(
        sections,
        title || fallbackTitle,
        level,
        headingTrail.slice(0, level - 1).filter(Boolean) as string[]
      );
      continue;
    }

    const boldHeadingMatch = line.match(/^\*\*(.+?)\*\*[:：]\s*(.*)$/);

    if (boldHeadingMatch) {
      flushParagraph();
      flushList();

      const title = boldHeadingMatch[1].trim();
      const rest = boldHeadingMatch[2].trim();
      const level = currentSection ? (Math.min(currentSection.level + 1, 3) as 1 | 2 | 3) : 2;
      const parents = currentSection
        ? [...currentSection.parents, currentSection.title]
        : [];

      currentSection = startSection(sections, title || fallbackTitle, level, parents);

      if (rest) {
        paragraphBuffer.push(rest);
      }

      continue;
    }

    const listMatch = line.match(/^([-*]|\d+\.)\s+(.+)$/);

    if (listMatch) {
      flushParagraph();

      const ordered = /\d+\./.test(listMatch[1]);

      if (!listBuffer || listBuffer.ordered !== ordered) {
        flushList();
        listBuffer = {
          ordered,
          items: []
        };
      }

      listBuffer.items.push(listMatch[2].trim());
      ensureSection();
      continue;
    }

    flushList();
    ensureSection();
    paragraphBuffer.push(line);
  }

  flushParagraph();
  flushList();

  return sections;
}

export function buildAnswerCardMarkdown(card: AnswerCard) {
  const localeKey = card.locale === "zh-CN" ? "zh-CN" : "en";
  const answerSections = card.answers.flatMap((answer) => {
    const providerLabel = providerLabels[answer.provider][localeKey];
    const statusLabel = getStatusLabel(card.locale, answer.status);
    const body = answer.text || answer.errorMessage || "-";
    const latencyLine = answer.latencyMs ? `- ${answer.latencyMs} ms` : "-";

    return [
      `## ${providerLabel} · ${statusLabel}`,
      "",
      latencyLine,
      "",
      body
    ];
  });

  const promptTitle = card.locale === "zh-CN" ? "本轮输入" : "Prompt";

  return [
    `# ${card.title}`,
    "",
    `## ${promptTitle}`,
    "",
    card.prompt,
    "",
    ...answerSections
  ].join("\n");
}
