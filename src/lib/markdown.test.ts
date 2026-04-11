import { describe, expect, test } from "vitest";

import { buildAnswerCardMarkdown, parseStructuredMarkdown } from "@/lib/markdown";

describe("parseStructuredMarkdown", () => {
  test("splits headings, bold subsections, and lists into separate sections", () => {
    const sections = parseStructuredMarkdown(
      [
        "# 招聘官 Agent 评估",
        "## 综合评估",
        "**匹配度判断**: 候选人和岗位存在明显匹配点。",
        "1. 具备跨团队协作经验",
        "2. 能独立推进项目",
        "**潜在风险**: 数据指标还不够完整。",
        "- 需要补充量化成果",
        "- 需要准备压力面回答"
      ].join("\n"),
      "zh-CN"
    );

    expect(sections.map((section) => section.title)).toEqual([
      "招聘官 Agent 评估",
      "综合评估",
      "匹配度判断",
      "潜在风险"
    ]);
    expect(sections[2].parents).toEqual(["招聘官 Agent 评估", "综合评估"]);
    expect(sections[2].blocks[1]).toEqual({
      type: "list",
      ordered: true,
      items: ["具备跨团队协作经验", "能独立推进项目"]
    });
    expect(sections[3].blocks[1]).toEqual({
      type: "list",
      ordered: false,
      items: ["需要补充量化成果", "需要准备压力面回答"]
    });
  });
});

describe("buildAnswerCardMarkdown", () => {
  test("includes prompt and provider sections", () => {
    const markdown = buildAnswerCardMarkdown({
      title: "钛动科技业务拓展辅导",
      prompt: "请从招聘官和职业教练双视角分析。",
      locale: "zh-CN",
      exportedAt: "2026-04-11T06:00:00.000Z",
      answers: [
        {
          provider: "doubao",
          status: "success",
          text: "# 招聘官 Agent 评估\n- 输出内容",
          latencyMs: 1234
        }
      ]
    });

    expect(markdown).toContain("# 钛动科技业务拓展辅导");
    expect(markdown).toContain("## 本轮输入");
    expect(markdown).toContain("## Doubao · 已完成");
    expect(markdown).toContain("# 招聘官 Agent 评估");
  });
});
