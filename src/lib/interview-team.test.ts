import { describe, expect, test } from "vitest";

import {
  buildCaseTitle,
  buildCoachingPrompt,
  getAgentBlueprint,
  getSystemCapabilities,
  getWorkflowSteps,
  hasPrimaryMaterials,
  type CoachingIntake
} from "@/lib/interview-team";

const intake: CoachingIntake = {
  targetRole: "增长产品经理",
  targetCompany: "小红书",
  targetIndustry: "内容平台",
  resumeText: "有 3 年增长和产品经历，做过留存和转化项目。",
  targetJD: "负责增长策略、用户留存、跨团队协同和数据分析。",
  strongestExperiences: "主导新用户激活和留存项目，拉通产品、运营和研发。",
  weakAreas: "指标细节记得不完整。",
  fearedQuestions: "为什么离职；为什么这个结果算你的贡献。",
  portfolioLinks: "https://example.com/portfolio",
  xiaohongshuResearch: "关注增长产品经理和内容平台相关帖子。",
  extraNotes: "先冲一面。"
};

describe("interview-team helpers", () => {
  test("builds a readable case title", () => {
    expect(buildCaseTitle(intake, "zh-CN")).toBe("小红书 / 增长产品经理 面试辅导");
  });

  test("detects whether enough materials exist", () => {
    expect(hasPrimaryMaterials(intake)).toBe(true);
    expect(
      hasPrimaryMaterials({
        ...intake,
        targetRole: "",
        resumeText: "",
        targetJD: "",
        strongestExperiences: "",
        weakAreas: "",
        fearedQuestions: ""
      })
    ).toBe(false);
  });

  test("returns the expanded agent blueprint and workflow", () => {
    const agents = getAgentBlueprint("zh-CN");
    const workflow = getWorkflowSteps("zh-CN");
    const capabilities = getSystemCapabilities("zh-CN");

    expect(agents.some((agent) => agent.title === "简历分析官")).toBe(true);
    expect(agents.some((agent) => agent.title === "豆包通话陪练员")).toBe(true);
    expect(workflow[0]?.title).toBe("用户提交简历与 JD");
    expect(capabilities.some((item) => item.title === "多轮对话记忆")).toBe(true);
  });

  test("builds the upgraded Chinese coaching prompt", () => {
    const prompt = buildCoachingPrompt(intake, "zh-CN");

    expect(prompt).toContain("AI 面试辅导团队");
    expect(prompt).toContain("# Agent 团队分工");
    expect(prompt).toContain("# 简历分析官输出");
    expect(prompt).toContain("# 风险提示与差距分析师");
    expect(prompt).toContain("增长产品经理");
    expect(prompt).toContain("小红书");
  });
});
