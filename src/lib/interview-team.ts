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
  positioning: string;
  responsibility: string;
  input: string;
  output: string;
  status: "active" | "supporting" | "planned";
};

export type WorkflowStep = {
  key: string;
  title: string;
  owner: string;
  description: string;
  output: string;
};

export type SystemCapability = {
  key: string;
  title: string;
  description: string;
};

export const primaryMaterialFields = [
  "targetRole",
  "resumeText",
  "targetJD",
  "strongestExperiences",
  "weakAreas",
  "fearedQuestions"
] as const satisfies ReadonlyArray<keyof CoachingIntake>;

function readValue(value: string, locale: Locale) {
  if (value.trim()) {
    return value.trim();
  }

  return locale === "zh-CN" ? "未提供" : "not provided";
}

export function getAgentBlueprint(locale: Locale): TeamRoleCard[] {
  if (locale === "zh-CN") {
    return [
      {
        key: "resume-analyst",
        title: "简历分析官",
        owner: "负责解析简历原始信息",
        positioning: "侦探",
        responsibility:
          "接收并解析简历原始文件，提取技能、经验、教育、项目与风险信号，并与 JD 做第一轮匹配。",
        input: "简历草稿、历史版本、零散经历",
        output: "结构化简历画像、初步匹配度、可优化点、风险提示",
        status: "active"
      },
      {
        key: "jd-parser",
        title: "JD 深度解析员",
        owner: "负责岗位要求拆解",
        positioning: "岗位解码器",
        responsibility:
          "提取硬性要求、软性要求、核心职责、行业黑话、必备条件、加分项和岗位风险点。",
        input: "目标岗位、JD、公司/行业线索",
        output: "理想候选人画像、关键词表、必须项/加分项/风险项清单",
        status: "active"
      },
      {
        key: "experience-coach",
        title: "经历挖掘教练",
        owner: "负责主动追问和回忆引导",
        positioning: "回忆教练",
        responsibility:
          "通过 STAR 追问帮用户回忆项目细节、关键决策、利益相关方、可量化结果与可迁移能力。",
        input: "零散经历描述、项目片段、口头补充",
        output: "经历素材卡、STAR 故事雏形、待补充问题清单",
        status: "active"
      },
      {
        key: "recruiter-agent",
        title: "招聘官 Agent",
        owner: "负责严苛评估与压力提问",
        positioning: "严苛面试官",
        responsibility:
          "评估候选人与岗位的匹配度、Gap、红旗信号和重点考核项，并生成压力面问题。",
        input: "JD、简历画像、经历素材",
        output: "匹配度报告、风险清单、10 个面试问题和 3 个压力面问题",
        status: "active"
      },
      {
        key: "career-coach",
        title: "职业教练 Agent",
        owner: "负责个人品牌与职业故事",
        positioning: "战略师",
        responsibility:
          "提炼个人品牌、重塑劣势、优化职业叙事、补技能关键词，并把经历改写得更贴目标岗位。",
        input: "JD、经历素材库、招聘官评估",
        output: "品牌声明、标志性故事、关键词建议、优化后的简历段落",
        status: "active"
      },
      {
        key: "xiaohongshu-intel",
        title: "小红书情报员",
        owner: "负责补足外部求职情报",
        positioning: "情报员",
        responsibility:
          "整理岗位相关的面经、避坑帖、评论区高频观点和行业黑话，补充更有活人感的表达。",
        input: "目标岗位关键词、公司名称、研究链接/截图",
        output: "热门观点摘要、高频问法、真实偏好与接地气建议",
        status: "supporting"
      },
      {
        key: "strict-interviewer",
        title: "严苛面试官模拟器",
        owner: "负责模拟追问与质疑",
        positioning: "陪练",
        responsibility:
          "针对亮点与疑点设计追问，模拟挑剔业务主管或资深 HR 的压力场景。",
        input: "目标岗位、简历、招聘官问题库",
        output: "追问脚本、标准答题思路、现场纠偏建议",
        status: "supporting"
      },
      {
        key: "doubao-trainer",
        title: "豆包通话陪练员",
        owner: "负责语音练习闭环",
        positioning: "电话陪练",
        responsibility:
          "集成豆包语音实战练习，实时总结观点、记录犹豫点、生成标准答案参考与流畅度评分。",
        input: "岗位、简历、问题库、通话音频/转写",
        output: "通话复盘、表达流畅度评分、优化后的回答话术",
        status: "planned"
      },
      {
        key: "story-optimizer",
        title: "叙事优化师",
        owner: "负责量化与措辞升级",
        positioning: "表达教练",
        responsibility:
          "识别可以量化的点，提供数据化表达方案，并把平淡动词升级成更有冲击力的行动动词。",
        input: "经历素材、回答草稿、简历段落",
        output: "量化建议、动词升级清单、优化后的故事和 bullet",
        status: "active"
      },
      {
        key: "risk-gap-analyst",
        title: "风险提示与差距分析师",
        owner: "负责岗位适配风险评估",
        positioning: "差距雷达",
        responsibility:
          "综合所有分析结果，识别真实能力缺口、表达缺口和可能被问到的致命问题，并给出补足建议。",
        input: "JD 分析、简历画像、经历素材、外部情报",
        output: "Gap 清单、短期补强建议、致命问题预警与应对策略",
        status: "active"
      },
      {
        key: "orchestrator",
        title: "集成调度与进度管理",
        owner: "负责整体流程与档案管理",
        positioning: "总指挥",
        responsibility:
          "协调各 Agent 的工作顺序、共享上下文、维护求职档案与迭代历史，并输出最终行动计划。",
        input: "所有 Agent 的分析结果与用户历史",
        output: "整体优化报告、投递 SOP、下一步任务与迭代记录",
        status: "active"
      }
    ];
  }

  return [
    {
      key: "resume-analyst",
      title: "Resume Analyst Agent",
      owner: "Owns resume parsing",
      positioning: "Detective",
      responsibility:
        "Parses the uploaded resume, extracts structured skills and experience, and flags early match opportunities and risks.",
      input: "Resume drafts, old versions, raw experience notes",
      output: "Structured resume profile, optimization flags, early risk signals",
      status: "active"
    },
    {
      key: "jd-parser",
      title: "JD Deep Parser Agent",
      owner: "Owns requirement deconstruction",
      positioning: "Role decoder",
      responsibility:
        "Breaks the JD into hard requirements, soft requirements, business goals, hidden signals, and likely risk points.",
      input: "Target role, JD, company or industry context",
      output: "Ideal candidate profile, keyword map, must-have and bonus checklist",
      status: "active"
    },
    {
      key: "experience-coach",
      title: "Experience Mining Coach Agent",
      owner: "Owns recall guidance",
      positioning: "Recall coach",
      responsibility:
        "Uses STAR-style questioning to recover forgotten project details, decisions, stakeholder context, and transferable skills.",
      input: "Fragmented stories, project notes, rough recollections",
      output: "Story cards, STAR drafts, follow-up questions",
      status: "active"
    },
    {
      key: "recruiter-agent",
      title: "Recruiter Agent",
      owner: "Owns hard-nosed assessment",
      positioning: "Strict interviewer",
      responsibility:
        "Evaluates fit, gaps, risks, and red flags against the JD, then prepares pressure-test questions.",
      input: "JD, resume profile, experience evidence",
      output: "Fit report, gap map, pressure questions, focus areas for interview",
      status: "active"
    },
    {
      key: "career-coach",
      title: "Career Coach Agent",
      owner: "Owns positioning and career narrative",
      positioning: "Strategist",
      responsibility:
        "Refines the personal brand, signature stories, weakness reframing, and role-matched language for the resume.",
      input: "JD, story library, recruiter review",
      output: "Brand statement, signature stories, rewritten bullets, keyword upgrades",
      status: "active"
    },
    {
      key: "xiaohongshu-intel",
      title: "Xiaohongshu Intelligence Agent",
      owner: "Owns external market texture",
      positioning: "Field intel",
      responsibility:
        "Synthesizes real-world interview posts, comments, and practical advice to add human texture and market reality.",
      input: "Role keywords, company names, external links and screenshots",
      output: "High-signal themes, common phrasing, interviewer preferences",
      status: "supporting"
    },
    {
      key: "strict-interviewer",
      title: "Strict Interviewer Simulator Agent",
      owner: "Owns challenge drills",
      positioning: "Sparring partner",
      responsibility:
        "Simulates skeptical managers and HR interviewers who challenge claims, depth, and ownership.",
      input: "Target role, resume, recruiter question bank",
      output: "Follow-up scripts, challenge scenarios, stronger answer logic",
      status: "supporting"
    },
    {
      key: "doubao-trainer",
      title: "Doubao Call Trainer Agent",
      owner: "Owns phone-practice loop",
      positioning: "Call trainer",
      responsibility:
        "Runs voice practice with Doubao, summarizes the user's points live, and scores fluency and response quality.",
      input: "Role, resume, question bank, call transcript",
      output: "Call retro, fluency score, optimized spoken answers",
      status: "planned"
    },
    {
      key: "story-optimizer",
      title: "Storytelling Optimizer Agent",
      owner: "Owns quantification and language upgrade",
      positioning: "Narrative coach",
      responsibility:
        "Finds what can be quantified, upgrades weak verbs, and sharpens the impact of each story or bullet.",
      input: "Story drafts, resume bullets, answer scripts",
      output: "Quantification options, stronger action verbs, upgraded wording",
      status: "active"
    },
    {
      key: "risk-gap-analyst",
      title: "Risk & Gap Analyst Agent",
      owner: "Owns job-fit risk assessment",
      positioning: "Gap radar",
      responsibility:
        "Combines all findings to identify real skill gaps, weak wording gaps, and likely fatal interview questions.",
      input: "JD breakdown, resume profile, stories, external evidence",
      output: "Gap report, mitigation plan, red-flag defense strategy",
      status: "active"
    },
    {
      key: "orchestrator",
      title: "Orchestrator Agent",
      owner: "Owns flow and progress",
      positioning: "Chief of staff",
      responsibility:
        "Coordinates the agents, manages history and memory, and produces one coherent next-step plan.",
      input: "All agent outputs and user history",
      output: "Master coaching report, SOP, iteration plan, progress record",
      status: "active"
    }
  ];
}

export function getTeamRoles(locale: Locale): TeamRoleCard[] {
  const currentRoundKeys = new Set([
    "resume-analyst",
    "jd-parser",
    "experience-coach",
    "recruiter-agent",
    "career-coach",
    "orchestrator"
  ]);

  return getAgentBlueprint(locale).filter((agent) => currentRoundKeys.has(agent.key));
}

export function getWorkflowSteps(locale: Locale): WorkflowStep[] {
  if (locale === "zh-CN") {
    return [
      {
        key: "intake",
        title: "用户提交简历与 JD",
        owner: "简历分析官 + JD 深度解析员",
        description:
          "先解析简历，再拆解 JD，把技能、经历、风险、关键词和理想候选人画像对齐到同一张底图。",
        output: "结构化简历画像 + JD 拆解表"
      },
      {
        key: "mining",
        title: "经历挖掘与故事补全",
        owner: "经历挖掘教练",
        description:
          "围绕 STAR 持续追问，补齐背景、目标、行动、结果、指标、取舍和冲突处理。",
        output: "经历素材库 + STAR 故事卡"
      },
      {
        key: "analysis",
        title: "外部情报与压力视角并行",
        owner: "小红书情报员 + 招聘官 Agent + 风险分析师",
        description:
          "从外部求职语境、招聘官视角和风险预警三条线同时校验岗位匹配度和真实 gap。",
        output: "匹配度报告 + 高频问题 + 风险与 Gap 清单"
      },
      {
        key: "optimization",
        title: "叙事优化与面试准备",
        owner: "职业教练 Agent + 叙事优化师 + 严苛面试官模拟器",
        description:
          "重写简历、提炼品牌、量化成果、升级动词，并产出模拟面试题库与标准答题思路。",
        output: "优化简历 + 面试题库 + 回答框架"
      },
      {
        key: "orchestration",
        title: "统一调度与迭代",
        owner: "Orchestrator Agent",
        description:
          "记录用户的投递历史、每轮修改点和下一步动作，持续形成可复用的求职档案。",
        output: "最终报告 + 行动计划 + 迭代记录"
      }
    ];
  }

  return [
    {
      key: "intake",
      title: "Resume and JD intake",
      owner: "Resume Analyst + JD Deep Parser",
      description:
        "Parse the resume first, break down the JD second, and align skills, evidence, keywords, and risks into one shared baseline.",
      output: "Structured resume profile + JD map"
    },
    {
      key: "mining",
      title: "Experience mining and story recovery",
      owner: "Experience Mining Coach",
      description:
        "Use STAR-based recall prompts to recover context, goals, actions, metrics, tradeoffs, and conflict handling.",
      output: "Experience library + STAR story cards"
    },
    {
      key: "analysis",
      title: "External intel and recruiter pressure test",
      owner: "Xiaohongshu Intel + Recruiter Agent + Risk & Gap Analyst",
      description:
        "Check the candidate from market reality, recruiter skepticism, and gap-risk angles at the same time.",
      output: "Fit report + high-frequency questions + gap map"
    },
    {
      key: "optimization",
      title: "Narrative upgrade and interview prep",
      owner: "Career Coach + Storytelling Optimizer + Strict Interviewer Simulator",
      description:
        "Rewrite the resume, sharpen the personal brand, quantify results, upgrade verbs, and prepare challenge questions.",
      output: "Tailored resume + interview bank + answer logic"
    },
    {
      key: "orchestration",
      title: "Unified orchestration and iteration",
      owner: "Orchestrator Agent",
      description:
        "Track submission history, iteration points, and next tasks so each round builds on the last one.",
      output: "Master report + action plan + iteration log"
    }
  ];
}

export function getSystemCapabilities(locale: Locale): SystemCapability[] {
  if (locale === "zh-CN") {
    return [
      {
        key: "memory",
        title: "多轮对话记忆",
        description: "每个 Agent 需要记住用户的历史回答、简历版本、投递目标和练习记录。"
      },
      {
        key: "shared-context",
        title: "上下文共享",
        description: "各 Agent 之间共享 JD 拆解、经历素材、风险提示和改写结果，避免重复劳动。"
      },
      {
        key: "iteration",
        title: "渐进式优化",
        description: "简历、故事和回答都支持多轮迭代，每次记录修改点和新的证据。"
      },
      {
        key: "adaptive-style",
        title: "个性化适应",
        description: "根据用户的反馈、表达习惯和目标岗位，动态调整提问方式和指导风格。"
      },
      {
        key: "visualization",
        title: "结果可视化",
        description: "输出匹配度雷达图、能力矩阵、Gap 看板和优化进度，让用户知道下一步先做什么。"
      }
    ];
  }

  return [
    {
      key: "memory",
      title: "Multi-turn memory",
      description: "Each agent keeps track of past answers, resume versions, targets, and practice history."
    },
    {
      key: "shared-context",
      title: "Shared context",
      description: "JD breakdowns, story cards, risks, and rewrites are shared across agents instead of recreated."
    },
    {
      key: "iteration",
      title: "Progressive optimization",
      description: "Resumes, stories, and answers improve across rounds with explicit change tracking."
    },
    {
      key: "adaptive-style",
      title: "Adaptive coaching style",
      description: "The coaching tone and questioning style shift with the user's background and target role."
    },
    {
      key: "visualization",
      title: "Visualized results",
      description: "Fit radar, capability matrix, gap map, and progress views show what to do next."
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
你不是单个助手，而是一套“AI 面试辅导团队”操作系统。请按以下 Agent 分工协同工作，并且只基于用户真实提供的材料输出建议，不能编造项目、数字、工具、职责或业务结果。

当前 Agent 架构：
1. 简历分析官：负责解析简历、提取技能、经历、教育与风险信号
2. JD 深度解析员：负责拆解硬要求、软要求、核心职责、必备项、加分项和岗位风险
3. 经历挖掘教练：通过 STAR 追问，帮用户回忆并结构化经历
4. 招聘官 Agent：从挑剔业务主管视角评估匹配度、Gap、风险和压力面问题
5. 职业教练 Agent：提炼个人品牌、职业故事、重塑劣势并优化简历表达
6. 小红书情报员：整理真实岗位讨论、热门面经、高频评论和活人感表达
7. 严苛面试官模拟器：设计追问、挑战场景和回答校验点
8. 叙事优化师：负责量化、动词升级、故事表达优化
9. 风险提示与差距分析师：识别真实能力差距、表达差距与致命问题
10. 集成调度与进度管理 Agent：汇总结果、记录迭代历史、安排下一步动作
11. 豆包通话陪练员：这是二期能力，本轮只需要你给出后续接入建议，不要假装已经完成语音实战

工作原则：
- 只能使用用户提供的材料与上下文，不要编造事实
- 对信息不足的地方明确写“待补充信息”
- 把“真实匹配但表达弱”和“真实 gap”区分开
- 输出要具体、专业、有招聘官视角，也要有职业教练视角
- 每一条判断都尽量对应到 JD、用户经历或外部线索

用户输入：
- 目标岗位：${readValue(intake.targetRole, locale)}
- 目标公司：${readValue(intake.targetCompany, locale)}
- 目标行业 / 方向：${readValue(intake.targetIndustry, locale)}

【当前简历】
${readValue(intake.resumeText, locale)}

【第一优先 JD】
${readValue(intake.targetJD, locale)}

【最想强化的经历 / 项目】
${readValue(intake.strongestExperiences, locale)}

【当前薄弱点 / 不确定点】
${readValue(intake.weakAreas, locale)}

【最怕被问的问题】
${readValue(intake.fearedQuestions, locale)}

【作品集 / 项目链接】
${readValue(intake.portfolioLinks, locale)}

【小红书 / 外部研究线索】
${readValue(intake.xiaohongshuResearch, locale)}

【额外备注】
${readValue(intake.extraNotes, locale)}

【本轮补充要求】
${followUpNote?.trim() || "请先完成一轮完整分析，并指出下一步最该追问什么。"}

请严格按以下结构输出：

# Agent 团队分工
逐个写出当前轮次哪些 Agent 在工作、各自负责什么、输入是什么、输出是什么。

# 简历分析官输出
- 当前简历的关键信息提取
- 可优化点
- 风险信号

# JD 深度解析员输出
- 硬性要求
- 软性要求
- 核心职责
- 必备项、加分项、岗位风险点
- 理想候选人画像

# 经历挖掘教练输出
- 当前最值得深挖的经历
- 8 个下一轮追问问题
- 可以迁移的能力与待补证据

# 招聘官 Agent 评估
- 关键资格分析
- 硬技能匹配
- 软技能匹配
- 经验匹配度
- 加分项
- 综合评估与风险提示
- 亮点总结
- 潜在风险 / Red Flags

# 严苛面试官模拟器
- 10 个面试问题
- 其中 3 个最难压力面问题
- 每题为什么难、在考什么、最容易踩的坑

# 职业教练 Agent 输出
- 一句话个人品牌声明
- 2 到 3 个标志性职业故事
- 如何把劣势重塑为优势
- 如何构建“无经验 / 可迁移能力”叙事

# 小红书情报员
- 用户当前已给线索下能提炼出的真实求职语境
- 如果线索不足，需要补哪些关键词、帖子或评论截图
- 哪些表达要更有活人感

# 叙事优化师
- 最值得量化的 3 个经历点
- 每个点至少 3 种量化方式
- 需要替换的弱动词与更强 action verbs
- 优化后的简历 / 故事表述示例

# 风险提示与差距分析师
- 真实 gap
- 表达 gap
- 可短期补足的能力或材料
- 可能被问到的致命问题与应对策略

# Orchestrator 行动计划
- 本轮最优先要做的 5 件事
- 下一轮建议先补什么材料
- 豆包通话陪练员二期该如何接入到这条链路
`.trim();
  }

  return `
You are not a single assistant. You are an AI interview coaching team operating as a coordinated agent system. Only use the user's real material. Do not invent facts, scale, metrics, tools, ownership, or outcomes.

Current agent architecture:
1. Resume Analyst
2. JD Deep Parser
3. Experience Mining Coach
4. Recruiter Agent
5. Career Coach Agent
6. Xiaohongshu Intelligence Agent
7. Strict Interviewer Simulator
8. Storytelling Optimizer
9. Risk & Gap Analyst
10. Orchestrator Agent
11. Doubao Call Trainer is phase two only. Do not pretend voice practice has already happened.

Rules:
- Mark missing facts as "missing information"
- Separate "real fit but weak wording" from "real gap"
- Tie conclusions back to the JD, the user's real experience, or the supplied external clues
- Keep the result concrete, hiring-relevant, and reusable

User input:
- Target role: ${readValue(intake.targetRole, locale)}
- Target company: ${readValue(intake.targetCompany, locale)}
- Target industry: ${readValue(intake.targetIndustry, locale)}

[Current Resume]
${readValue(intake.resumeText, locale)}

[Priority JD]
${readValue(intake.targetJD, locale)}

[Strongest experiences or projects]
${readValue(intake.strongestExperiences, locale)}

[Weak areas or uncertainty]
${readValue(intake.weakAreas, locale)}

[Feared interview questions]
${readValue(intake.fearedQuestions, locale)}

[Portfolio / project links]
${readValue(intake.portfolioLinks, locale)}

[External research leads]
${readValue(intake.xiaohongshuResearch, locale)}

[Extra notes]
${readValue(intake.extraNotes, locale)}

[Current follow-up request]
${followUpNote?.trim() || "Complete a full first-pass analysis and identify the best next questions."}

Respond using this structure:

# Agent Team Assignment
# Resume Analyst Output
# JD Deep Parser Output
# Experience Mining Coach Output
# Recruiter Agent Assessment
# Strict Interviewer Simulator
# Career Coach Agent Output
# Xiaohongshu Intelligence Agent
# Storytelling Optimizer
# Risk And Gap Analyst
# Orchestrator Action Plan
`.trim();
}
