"use client";

import type { Locale } from "@/lib/ai/types";
import { parseStructuredMarkdown } from "@/lib/markdown";

type StructuredAnswerContentProps = {
  locale: Locale;
  content?: string;
};

function getLevelLabel(locale: Locale, level: 1 | 2 | 3) {
  if (locale === "zh-CN") {
    switch (level) {
      case 1:
        return "标题一";
      case 2:
        return "标题二";
      default:
        return "标题三";
    }
  }

  switch (level) {
    case 1:
      return "H1";
    case 2:
      return "H2";
    default:
      return "H3";
  }
}

function getTopLevelLabel(locale: Locale) {
  return locale === "zh-CN" ? "主章节" : "Top level";
}

function getEmptyLabel(locale: Locale) {
  return locale === "zh-CN" ? "当前还没有可显示的分析内容。" : "No analysis content yet.";
}

export function StructuredAnswerContent({
  locale,
  content
}: StructuredAnswerContentProps) {
  const sections = parseStructuredMarkdown(content, locale);

  if (sections.length === 0) {
    return <p className="text-sm leading-7 text-[var(--muted)]">{getEmptyLabel(locale)}</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {sections.map((section) => (
          <span
            key={`chip-${section.id}`}
            className="rounded-full border border-[var(--border)] bg-[rgba(255,251,245,0.92)] px-3 py-1 text-[11px] uppercase tracking-[0.14em] text-[var(--muted)]"
          >
            {getLevelLabel(locale, section.level)} · {section.title}
          </span>
        ))}
      </div>

      <div className="grid gap-3">
        {sections.map((section) => (
          <article
            key={section.id}
            className="rounded-[22px] border border-[var(--border)] bg-[#fffaf2] p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.16em] text-[var(--accent)]">
                  {getLevelLabel(locale, section.level)}
                </p>
                <h4
                  className={`mt-2 font-semibold text-[var(--text)] ${
                    section.level === 1
                      ? "text-xl"
                      : section.level === 2
                        ? "text-lg"
                        : "text-base"
                  }`}
                >
                  {section.title}
                </h4>
              </div>

              <span className="rounded-full bg-white px-3 py-1 text-[11px] text-[var(--muted)]">
                {section.parents.length > 0
                  ? section.parents.join(" / ")
                  : getTopLevelLabel(locale)}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {section.blocks.map((block, index) => {
                if (block.type === "list") {
                  const ListTag = block.ordered ? "ol" : "ul";

                  return (
                    <ListTag
                      key={`${section.id}-list-${index}`}
                      className={`space-y-2 pl-5 text-sm leading-7 text-[var(--text)] ${
                        block.ordered ? "list-decimal" : "list-disc"
                      }`}
                    >
                      {block.items.map((item) => (
                        <li key={`${section.id}-item-${item}`}>{item}</li>
                      ))}
                    </ListTag>
                  );
                }

                return (
                  <p
                    key={`${section.id}-paragraph-${index}`}
                    className="whitespace-pre-wrap text-sm leading-7 text-[var(--text)]"
                  >
                    {block.text}
                  </p>
                );
              })}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
