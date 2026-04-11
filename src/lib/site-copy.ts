import type { Locale, ProviderId } from "@/lib/ai/types";

export const locales: Locale[] = ["zh-CN", "en"];

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}

export const providerOrder: ProviderId[] = ["openai", "doubao", "deepseek"];

type SiteCopy = {
  brand: string;
  localeLabel: string;
  localeShort: Record<Locale, string>;
  common: {
    workspace: string;
    export: string;
    launch: string;
    live: string;
    mock: string;
    unavailable: string;
    retry: string;
    copy: string;
    copied: string;
    print: string;
    back: string;
    providerEngine: string;
  };
  providerDescriptions: Record<ProviderId, string>;
  home: {
    eyebrow: string;
    title: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    statLabel: string;
    statValue: string;
    suggestionTitle: string;
    suggestions: string[];
    modelTitle: string;
    flowTitle: string;
    flowSteps: { title: string; description: string }[];
    previewTitle: string;
    previewBullets: string[];
    teamTitle: string;
    teamDescription: string;
    deliverablesTitle: string;
    deliverables: string[];
  };
  workspacePage: {
    eyebrow: string;
    title: string;
    description: string;
  };
  workspace: {
    intakeTitle: string;
    intakeDescription: string;
    targetRoleLabel: string;
    targetRolePlaceholder: string;
    targetCompanyLabel: string;
    targetCompanyPlaceholder: string;
    targetIndustryLabel: string;
    targetIndustryPlaceholder: string;
    resumeLabel: string;
    resumePlaceholder: string;
    jdLabel: string;
    jdPlaceholder: string;
    experiencesLabel: string;
    experiencesPlaceholder: string;
    weakAreasLabel: string;
    weakAreasPlaceholder: string;
    fearedQuestionsLabel: string;
    fearedQuestionsPlaceholder: string;
    portfolioLabel: string;
    portfolioPlaceholder: string;
    researchLabel: string;
    researchPlaceholder: string;
    extraNotesLabel: string;
    extraNotesPlaceholder: string;
    ask: string;
    submitting: string;
    selectedCount: string;
    providerPanelTitle: string;
    answerPanelTitle: string;
    guidanceTitle: string;
    guidanceBody: string;
    followUpLabel: string;
    followUpPlaceholder: string;
    followUpAction: string;
    exportAction: string;
    emptyPrompt: string;
    minimumInputHint: string;
    roleHint: string;
    noProvider: string;
    noConfiguredProvider: string;
    exportHint: string;
    answerSummary: string;
    currentQuestion: string;
    loadingTitle: string;
    unavailableTitle: string;
    unavailableBody: string;
    rolesTitle: string;
    rolesDescription: string;
  };
  exportPage: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyBody: string;
    generatedAt: string;
    markdownTitle: string;
  };
};

export const siteCopy: Record<Locale, SiteCopy> = {
  "zh-CN": {
    brand: "AI 面试辅导团队",
    localeLabel: "界面语言",
    localeShort: {
      "zh-CN": "中",
      en: "EN"
    },
    common: {
      workspace: "工作台",
      export: "导出报告",
      launch: "进入工作台",
      live: "已接入",
      mock: "演示模式",
      unavailable: "未配置",
      retry: "重试",
      copy: "复制 Markdown",
      copied: "已复制",
      print: "打印 / PDF",
      back: "返回工作台",
      providerEngine: "底层引擎"
    },
    providerDescriptions: {
      openai: "适合做综合归纳、招聘官视角评估，以及更成熟的简历和答题表达。",
      doubao: "适合做中文润色、口语化叙事，以及更有活人感的面试表达。",
      deepseek: "适合做逻辑拆解、压力追问、细节深挖和问题树梳理。"
    },
    home: {
      eyebrow: "AI Agent 驱动的面试辅导工作台",
      title: "把简历、JD 和真实经历交给一支 AI 面试辅导团队。",
      description:
        "这不是单个聊天助手，而是一套按岗位分工协作的 AI 员工团队。你把简历、目标 JD、项目经历、面试担忧和研究线索提交到工作台里，团队会自动完成 JD 拆解、经历挖掘、简历改写、压力面设计和下一步行动建议。",
      primaryCta: "开始提交材料",
      secondaryCta: "查看团队分工",
      statLabel: "第一版重点",
      statValue: "材料录入 / AI 员工分工 / 招聘官 + 职业教练双视角 / 经历追问 / 导出分析报告",
      suggestionTitle: "你可以先准备这些材料",
      suggestions: [
        "当前简历全文或最近一版",
        "第一优先 JD 和目标岗位名称",
        "最拿得出手的 2-3 段经历或项目",
        "你最怕被问到的 3 个问题"
      ],
      modelTitle: "可切换的底层分析引擎",
      flowTitle: "这套系统如何工作",
      flowSteps: [
        {
          title: "提交求职材料",
          description: "在工作台录入简历、JD、经历亮点、薄弱点、作品集和外部研究线索。"
        },
        {
          title: "AI 员工分工协作",
          description: "总教练统筹，JD 分析官、经历挖掘官、简历主笔和压力面官并行工作。"
        },
        {
          title: "输出可执行结论",
          description: "拿到招聘官视角、职业教练视角、追问清单、压力题库和下一步行动。"
        }
      ],
      previewTitle: "第一版已经能交付的内容",
      previewBullets: [
        "明确每个 AI 员工的岗位分配与职责边界",
        "围绕同一份材料同时做招聘官和职业教练分析",
        "支持连续追问，把每一轮分析迭代成更强版本"
      ],
      teamTitle: "AI 员工团队",
      teamDescription: "每个员工负责不同环节，避免建议散乱、空泛或只停留在表面。",
      deliverablesTitle: "这一轮会产出的内容",
      deliverables: [
        "招聘官视角：匹配度、亮点、风险和重点考核项",
        "职业教练视角：个人定位、故事卡、简历优化和措辞建议",
        "经历挖掘问题：帮你回忆关键细节、指标和决策",
        "压力面问题：最难回答的问题及答题陷阱",
        "下一步行动：先改什么、先准备什么、先补什么"
      ]
    },
    workspacePage: {
      eyebrow: "Workspace",
      title: "AI 面试辅导团队工作台",
      description: "把你的求职材料录进去，让 AI 员工团队开始分工分析。"
    },
    workspace: {
      intakeTitle: "材料录入区",
      intakeDescription: "你提交的内容越真实、越具体，团队给出的结论就越能直接拿来用。",
      targetRoleLabel: "目标岗位",
      targetRolePlaceholder: "例如：产品经理 / 用户增长 / 商业分析 / 前端工程师",
      targetCompanyLabel: "目标公司",
      targetCompanyPlaceholder: "例如：字节跳动 / 小米 / 小红书 / 暂未确定",
      targetIndustryLabel: "目标行业 / 方向",
      targetIndustryPlaceholder: "例如：电商、内容平台、AI 应用、企业服务",
      resumeLabel: "当前简历",
      resumePlaceholder: "粘贴你当前的简历全文，哪怕还不完善也可以。",
      jdLabel: "第一优先 JD",
      jdPlaceholder: "粘贴你要重点匹配的 JD，越完整越好。",
      experiencesLabel: "最想强化的经历 / 项目",
      experiencesPlaceholder: "写 2-3 段你最能打的经历，也可以先写碎片信息。",
      weakAreasLabel: "当前薄弱点 / 不确定点",
      weakAreasPlaceholder: "例如：数据不够清楚、跨团队推进讲不顺、转行经历不好解释。",
      fearedQuestionsLabel: "最怕被问的问题",
      fearedQuestionsPlaceholder: "例如：为什么离职、为什么转岗、为什么这段经历跨度大。",
      portfolioLabel: "作品集 / 项目链接",
      portfolioPlaceholder: "贴作品集、Notion、GitHub、项目链接，或直接写“暂无”。",
      researchLabel: "小红书 / 外部研究线索",
      researchPlaceholder: "贴关键词、帖子链接、截图摘要，后续可以继续补。",
      extraNotesLabel: "额外备注",
      extraNotesPlaceholder: "例如：本轮重点想冲一面、先改简历、先补经历叙事。",
      ask: "让团队开始分析",
      submitting: "团队分析中...",
      selectedCount: "当前启用引擎",
      providerPanelTitle: "底层模型选择",
      answerPanelTitle: "团队分析结果",
      guidanceTitle: "先有真实材料，再谈高质量结论",
      guidanceBody:
        "第一版主链路不是电话实战，而是材料录入、岗位分析、经历挖掘、简历改写和压力面准备。后续你和豆包练习后的转写，也可以继续贴回来复盘。",
      followUpLabel: "继续追问 / 继续补料",
      followUpPlaceholder: "例如：请重点帮我把这段增长经历写得更像 JD 里的语言；或者先追问我这段项目里的指标和冲突。",
      followUpAction: "基于当前结论继续分析",
      exportAction: "导出本轮分析",
      emptyPrompt:
        "我还没收到可分析的材料。至少先填写一项核心材料：目标岗位、当前简历、优先 JD、重点经历、薄弱点或最怕被问的问题。",
      minimumInputHint:
        "至少填写一项核心材料：目标岗位、当前简历、优先 JD、重点经历、薄弱点或最怕被问的问题。",
      roleHint: "建议填写，方便团队更准确对齐 JD 语境；如果暂时没有，也可以先贴简历或 JD 开始分析。",
      noProvider: "请至少选择一个可用引擎。",
      noConfiguredProvider: "当前没有可用模型，请先检查环境变量配置。",
      exportHint: "导出会带走本轮标题和所有引擎输出，方便后续继续整理成正式简历或面试稿。",
      answerSummary: "提交材料后，团队会从招聘官视角和职业教练视角同步给出结论。",
      currentQuestion: "本轮标题",
      loadingTitle: "分析中",
      unavailableTitle: "该引擎暂不可用",
      unavailableBody: "补齐环境变量后可接入；本地开发时也可以先用演示模式。",
      rolesTitle: "本轮 AI 员工岗位分配",
      rolesDescription: "这些员工会基于你提交的材料各自负责一部分，最后由总教练统一汇总。"
    },
    exportPage: {
      title: "面试辅导分析报告",
      subtitle: "适合打印、复盘，或继续整理成简历优化稿与面试准备稿。",
      emptyTitle: "还没有可导出的分析",
      emptyBody: "先在工作台提交一轮材料分析，这里就会展示当前轮次的完整输出。",
      generatedAt: "导出时间",
      markdownTitle: "Markdown 预览"
    }
  },
  en: {
    brand: "AI Interview Coaching Team",
    localeLabel: "Language",
    localeShort: {
      "zh-CN": "中",
      en: "EN"
    },
    common: {
      workspace: "Workspace",
      export: "Export",
      launch: "Open Workspace",
      live: "Connected",
      mock: "Demo",
      unavailable: "Unavailable",
      retry: "Retry",
      copy: "Copy Markdown",
      copied: "Copied",
      print: "Print / PDF",
      back: "Back to Workspace",
      providerEngine: "Engine"
    },
    providerDescriptions: {
      openai: "Best for synthesis, recruiter-style evaluation, and polished rewriting.",
      doubao: "Best for natural Chinese tone, spoken storytelling, and localized phrasing.",
      deepseek: "Best for logical decomposition, pressure questions, and technical depth."
    },
    home: {
      eyebrow: "Interview coaching control room",
      title: "Turn your resume, JD, and real experience into a coordinated AI coaching workflow.",
      description:
        "This is not a single chatbot. It is an AI interview coaching team with clear job assignments. You submit your resume, target JD, strongest experiences, and interview concerns, and the team produces recruiter review, story mining, resume rewriting, pressure questions, and next-step coaching.",
      primaryCta: "Start Submitting Materials",
      secondaryCta: "See Team Roles",
      statLabel: "First version focus",
      statValue: "Material intake / AI team assignments / recruiter + coach views / story mining / exportable reports",
      suggestionTitle: "Prepare these materials first",
      suggestions: [
        "Your current resume text",
        "Your priority JD and role title",
        "Your strongest 2-3 stories or projects",
        "The 3 interview questions you fear most"
      ],
      modelTitle: "Switchable model engines",
      flowTitle: "How the system works",
      flowSteps: [
        {
          title: "Submit your materials",
          description: "Paste your resume, JD, experiences, weak spots, portfolio links, and research clues."
        },
        {
          title: "Assign the AI team",
          description: "The head coach coordinates the JD analyst, experience miner, resume writer, and hiring manager."
        },
        {
          title: "Get execution-ready output",
          description: "Receive recruiter review, coach feedback, follow-up questions, pressure questions, and next actions."
        }
      ],
      previewTitle: "What the first version already does",
      previewBullets: [
        "Shows each AI employee's role and responsibility",
        "Runs recruiter and career-coach analysis from the same material set",
        "Supports follow-up turns so each round gets sharper"
      ],
      teamTitle: "AI Team Roles",
      teamDescription: "Each role owns a specific part of the workflow so the output stays coherent and concrete.",
      deliverablesTitle: "What each round produces",
      deliverables: [
        "Recruiter view: fit, highlights, risks, and what to test harder",
        "Coach view: positioning, stories, resume upgrades, and wording fixes",
        "Experience-mining questions to recover useful evidence",
        "Pressure interview questions with why they are hard",
        "Prioritized next actions for resume, prep, and gap-closing"
      ]
    },
    workspacePage: {
      eyebrow: "Workspace",
      title: "AI interview coaching workspace",
      description: "Submit your materials here and let the AI team start working."
    },
    workspace: {
      intakeTitle: "Material intake",
      intakeDescription: "The more real and specific your inputs are, the more useful the coaching output becomes.",
      targetRoleLabel: "Target role",
      targetRolePlaceholder: "For example: Product Manager / Growth / Business Analyst / Frontend Engineer",
      targetCompanyLabel: "Target company",
      targetCompanyPlaceholder: "For example: ByteDance / Xiaomi / RED / not fixed yet",
      targetIndustryLabel: "Target industry / direction",
      targetIndustryPlaceholder: "For example: ecommerce, content platform, AI apps, SaaS",
      resumeLabel: "Current resume",
      resumePlaceholder: "Paste the full resume text, even if it is still rough.",
      jdLabel: "Priority JD",
      jdPlaceholder: "Paste the job description you want to optimize for first.",
      experiencesLabel: "Strongest experiences / projects",
      experiencesPlaceholder: "List the 2-3 stories you most want to strengthen. Fragments are okay.",
      weakAreasLabel: "Weak spots / uncertainty",
      weakAreasPlaceholder: "For example: unclear metrics, weak cross-team story, hard-to-explain transition.",
      fearedQuestionsLabel: "Most feared interview questions",
      fearedQuestionsPlaceholder: "For example: why you left, why you changed tracks, why this gap exists.",
      portfolioLabel: "Portfolio / project links",
      portfolioPlaceholder: "Paste Notion, GitHub, portfolio, or project links.",
      researchLabel: "Xiaohongshu / external research leads",
      researchPlaceholder: "Paste keywords, links, screenshots, or notes you want the team to incorporate later.",
      extraNotesLabel: "Extra notes",
      extraNotesPlaceholder: "For example: focus on resume first, prep for first-round interview, fix one project story.",
      ask: "Start Team Analysis",
      submitting: "Analyzing...",
      selectedCount: "Active engines",
      providerPanelTitle: "Model engines",
      answerPanelTitle: "Team analysis output",
      guidanceTitle: "Real materials first, strong output second",
      guidanceBody:
        "The first version prioritizes intake, JD analysis, story mining, resume rewriting, and pressure prep. Phone practice with Doubao can be added later as a separate loop.",
      followUpLabel: "Follow-up / add more material",
      followUpPlaceholder:
        "For example: rewrite this growth story using the JD language, or ask me the missing metrics first.",
      followUpAction: "Continue This Analysis",
      exportAction: "Export This Round",
      emptyPrompt:
        "I do not have enough material to analyze yet. Add at least one core input: target role, current resume, priority JD, strongest experience, weak areas, or feared questions.",
      minimumInputHint:
        "Add at least one core input: target role, current resume, priority JD, strongest experience, weak areas, or feared questions.",
      roleHint: "Recommended for better role alignment, but you can still start with just a resume or JD.",
      noProvider: "Select at least one available engine.",
      noConfiguredProvider: "No model engine is configured right now.",
      exportHint: "Export includes the round title and every engine output for later editing or review.",
      answerSummary: "Once you submit materials, the team will produce recruiter and coach perspectives in parallel.",
      currentQuestion: "Round title",
      loadingTitle: "Analyzing",
      unavailableTitle: "This engine is unavailable",
      unavailableBody: "Add environment variables to connect it, or use demo mode locally.",
      rolesTitle: "AI employee assignments",
      rolesDescription: "These AI roles split the work and report back through one coordinated coaching output."
    },
    exportPage: {
      title: "Interview Coaching Report",
      subtitle: "Designed for printing, review, and conversion into resume or interview prep artifacts.",
      emptyTitle: "Nothing to export yet",
      emptyBody: "Run a full material analysis from the workspace first.",
      generatedAt: "Generated at",
      markdownTitle: "Markdown preview"
    }
  }
};

export function getCopy(locale: Locale) {
  return siteCopy[locale];
}
