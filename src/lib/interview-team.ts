import type { Locale } from "@/lib/ai/types";

export type CoachingIntake = {
  targetRole: string;
  targetCompany: string;
  targetIndustry: string;
  resumeText: string;
  targetJD: string;
  strongestExperiences: string;
  weakAreas: string;
  fearedQuestions: string;
  portfolioLinks: string;
  xiaohongshuResearch: string;
  extraNotes: string;
};

export type TeamRoleCard = {
  key: string;
  title: string;
  owner: string;
  responsibility: string;
};

export const primaryMaterialFields = [
  "targetRole",
  "resumeText",
  "targetJD",
  "strongestExperiences",
  "weakAreas",
  "fearedQuestions"
] as const satisfies ReadonlyArray<keyof CoachingIntake>;

function readValue(value: string) {
  return value.trim() || "未提供";
}

export function getTeamRoles(locale: Locale): TeamRoleCard[] {
  if (locale === "zh-CN") {
    return [
      {
        key: "orchestrator",
        title: "总教练 / 指挥官",
        owner: "负责统筹本轮优先级",
        responsibility:
          "决定先拆 JD、先挖经历还是先准备面试，并把各岗位结论汇总成一版最终建议。"
      },
      {
        key: "jd-analyst",
        title: "JD 分析官",
        owner: "负责岗位拆解",
        responsibility:
          "提炼 must-have、nice-to-have、业务目标、行业术语、关键风险和高频考点。"
      },
      {
        key: "experience-miner",
        title: "经历挖掘官",
        owner: "负责追问真实经历",
        responsibility:
          "把模糊项目拆成可复用故事卡，补齐目标、动作、数据、取舍、冲突和复盘。"
      },
      {
        key: "resume-writer",
        title: "简历主笔",
        owner: "负责简历改写",
        responsibility:
          "按 JD 语言重写简历、补关键词、强化行动动词，并给出量化与作品集建议。"
      },
      {
        key: "hiring-manager",
        title: "招聘官 / 压力面官",
        owner: "负责挑错和施压",
        responsibility:
          "从苛刻招聘经理视角找风险点、红旗信号，以及最难回答的压力面问题。"
      },
      {
        key: "retro-lead",
        title: "实战复盘官",
        owner: "负责面后优化",
        responsibility:
          "把每轮练习转成复盘，沉淀标准答案、答题框架、下一轮训练动作和补强建议。"
      }
    ];
  }

  return [
    {
      key: "orchestrator",
      title: "Head Coach / Orchestrator",
      owner: "Owns the round plan",
      responsibility:
        "Decides whether the next move is JD deconstruction, experience mining, resume editing, or interview prep and merges all outputs into one final recommendation."
    },
    {
      key: "jd-analyst",
      title: "JD Analyst",
      owner: "Owns requirement breakdown",
      responsibility:
        "Extracts must-haves, nice-to-haves, business goals, industry terms, likely risks, and interview traps from the job description."
    },
    {
      key: "experience-miner",
      title: "Experience Miner",
      owner: "Owns recall and story extraction",
      responsibility:
        "Turns vague projects into reusable story cards with goals, actions, metrics, tradeoffs, conflict handling, and reflection."
    },
    {
      key: "resume-writer",
      title: "Resume Writer",
      owner: "Owns resume rewriting",
      responsibility:
        "Rewrites resume bullets with stronger keywords, quantified outcomes, sharper action verbs, and more role-matched language."
    },
    {
      key: "hiring-manager",
      title: "Hiring Manager / Pressure Interviewer",
      owner: "Owns risk review",
      responsibility:
        "Flags red signals, tests credibility, and writes the hardest follow-up questions a skeptical business lead would ask."
    },
    {
      key: "retro-lead",
      title: "Practice Retro Lead",
      owner: "Owns post-practice improvement",
      responsibility:
        "Converts each mock round into misses, better answer logic, next drills, and concrete improvements for the next interview."
    }
  ];
}

export function buildCaseTitle(intake: CoachingIntake, locale: Locale) {
  const role = intake.targetRole.trim();
  const company = intake.targetCompany.trim();
  const industry = intake.targetIndustry.trim();

  if (locale === "zh-CN") {
    if (role && company) {
      return `${company} / ${role} 面试辅导`;
    }

    if (role && industry) {
      return `${industry} / ${role} 求职分析`;
    }

    if (role) {
      return `${role} 面试辅导`;
    }

    if (company && industry) {
      return `${company} / ${industry} 求职分析`;
    }

    if (company) {
      return `${company} 求职分析`;
    }

    return "面试辅导工作台";
  }

  if (role && company) {
    return `${company} / ${role} coaching round`;
  }

  if (role && industry) {
    return `${industry} / ${role} coaching round`;
  }

  if (role) {
    return `${role} coaching round`;
  }

  if (company && industry) {
    return `${company} / ${industry} coaching round`;
  }

  if (company) {
    return `${company} coaching round`;
  }

  return "Interview coaching workspace";
}

export function hasPrimaryMaterials(intake: CoachingIntake) {
  return primaryMaterialFields.some((field) => intake[field].trim().length > 0);
}

export function buildCoachingPrompt(
  intake: CoachingIntake,
  locale: Locale,
  followUpNote?: string
) {
  if (locale === "zh-CN") {
    return `
你现在不是单个助手，而是一支“AI 面试辅导团队”。请按以下角色协同工作，并输出一份结构化、具体、不能编造事实的辅导报告。

团队角色：
1. 总教练 / 指挥官：决定本轮优先级，并汇总最终建议
2. JD 分析官：拆解岗位职责、must-have、nice-to-have、风险点和行业术语
3. 经历挖掘官：识别需要继续追问的经历细节、证据和缺口
4. 简历主笔：提出简历、作品集、关键词、量化和行动动词优化建议
5. 招聘官 / 压力面官：从苛刻业务主管视角找 red flags，并设计压力面问题
6. 实战复盘官：给出下一轮训练建议和后续动作

工作原则：
- 只能基于用户提供的材料判断，不要编造事实、数字、项目规模、工具栈或职责
- 如果信息不足，请明确标记“待补充信息”
- 输出要具体、像真实招聘与求职辅导，不要空话
- 如果简历和 JD 有真实匹配但表达不贴合，请指出“有匹配但表述弱”
- 如果确实存在 gap，请指出“真实 gap”

用户提交材料：
- 目标岗位：${readValue(intake.targetRole)}
- 目标公司：${readValue(intake.targetCompany)}
- 目标行业 / 方向：${readValue(intake.targetIndustry)}

【当前简历】
${readValue(intake.resumeText)}

【第一优先 JD】
${readValue(intake.targetJD)}

【最想强化的经历 / 项目】
${readValue(intake.strongestExperiences)}

【当前薄弱点 / 不确定点】
${readValue(intake.weakAreas)}

【最怕被问的问题】
${readValue(intake.fearedQuestions)}

【作品集 / 项目链接】
${readValue(intake.portfolioLinks)}

【小红书 / 外部研究线索】
${readValue(intake.xiaohongshuResearch)}

【额外备注】
${readValue(intake.extraNotes)}

【本轮补充要求】
${followUpNote?.trim() || "请先完成第一轮完整分析"}

请严格按以下结构输出：

# 团队分工
用 6 个要点写出每个 AI 员工当前负责什么、职责边界是什么。

# 总体匹配判断
- 候选人与该岗位的总体匹配度
- 最有竞争力的 3 个点
- 当前最需要补强的 3 个点

# 第一部分：招聘官视角深度评估
请覆盖：
- 关键资格分析
- 硬技能匹配
- 软技能匹配
- 经验匹配度
- 加分项
- 综合评估与风险提示
- 亮点总结
- 潜在风险 / Red Flags
- 面试时最需要重点考核什么

# 压力面问题设计
请给出：
- 3 个最难回答的压力面问题
- 每题为什么难
- 面试官真正想验证什么
- 候选人最容易踩的坑

# 第二部分：职业教练视角
请覆盖：
- 一句话个人品牌声明
- 2 到 3 个标志性职业故事
- 如何把可能的劣势重塑为优势
- 如何补“无经验叙事”或“可迁移能力叙事”
- 哪些技能关键词需要补强或调整

# 简历与作品集优化建议
请覆盖：
- 结构问题
- 表达问题
- 逻辑问题
- 行业术语与 JD 不贴合的地方
- 需要替换成更强行动动词的句子类型
- 至少 5 条可直接执行的修改建议

# 经历挖掘与补充提问
请给出下一轮最值得追问的 8 个问题，帮助候选人回忆更有价值的经历细节。

# 量化建议
针对当前材料里最值得强化的 3 个经历点，每个点给出至少 3 种量化方式，并给出改写示例。

# 下一步行动清单
给出一个按优先级排序的行动列表，说明候选人下一步应该先改简历、先补经历、先准备哪些题，还是先优化作品集。
`.trim();
  }

  return `
You are not a single assistant. You are an AI interview coaching team working together through these roles:

1. Head Coach / Orchestrator
2. JD Analyst
3. Experience Miner
4. Resume Writer
5. Hiring Manager / Pressure Interviewer
6. Practice Retro Lead

Rules:
- Use only the user's provided material
- Never invent facts, metrics, tools, ownership, or business impact
- If information is missing, mark it as "missing information"
- Keep the output concrete, practical, and hiring-relevant
- Distinguish between "real match but weak wording" and "real gap"

User materials:
- Target role: ${intake.targetRole || "missing"}
- Target company: ${intake.targetCompany || "not specified"}
- Target industry: ${intake.targetIndustry || "not specified"}

[Current Resume]
${intake.resumeText || "not provided"}

[Priority JD]
${intake.targetJD || "not provided"}

[Strongest experiences or projects]
${intake.strongestExperiences || "not provided"}

[Weak areas or uncertainty]
${intake.weakAreas || "not provided"}

[Feared interview questions]
${intake.fearedQuestions || "not provided"}

[Portfolio / project links]
${intake.portfolioLinks || "not provided"}

[External research leads]
${intake.xiaohongshuResearch || "not provided"}

[Extra notes]
${intake.extraNotes || "not provided"}

[Current follow-up request]
${followUpNote?.trim() || "Complete a full first-pass analysis"}

Please respond using this structure:

# Team Assignment
# Overall Fit Verdict
# Recruiter View
# Pressure Questions
# Career Coach View
# Resume And Portfolio Improvements
# Experience-Mining Follow-Up Questions
# Quantification Suggestions
# Next Actions
`.trim();
}
