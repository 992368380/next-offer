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
    selected: string;
    retry: string;
    copy: string;
    copied: string;
    print: string;
    back: string;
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
  };
  workspacePage: {
    eyebrow: string;
    title: string;
    description: string;
  };
  workspace: {
    promptLabel: string;
    promptPlaceholder: string;
    ask: string;
    asking: string;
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
    noProvider: string;
    noConfiguredProvider: string;
    exportHint: string;
    answerSummary: string;
    currentQuestion: string;
    loadingTitle: string;
    unavailableTitle: string;
    unavailableBody: string;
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
    brand: "Interview Roundtable",
    localeLabel: "界面语言",
    localeShort: {
      "zh-CN": "中",
      en: "EN"
    },
    common: {
      workspace: "工作台",
      export: "答案卡",
      launch: "进入工作台",
      live: "实时模型",
      mock: "演示模式",
      unavailable: "未配置",
      selected: "已选择",
      retry: "重试",
      copy: "复制 Markdown",
      copied: "已复制",
      print: "打印 / PDF",
      back: "返回工作台"
    },
    providerDescriptions: {
      openai: "擅长结构化表达、总结亮点和打磨更成熟的面试回答。",
      doubao: "中文语感自然，适合润色成更像真实面试现场的表达方式。",
      deepseek: "逻辑链条清晰，适合技术题、追问题和细节推演。"
    },
    home: {
      eyebrow: "多模型面试交互网站",
      title: "把同一道问题同时交给 ChatGPT、豆包和 DeepSeek。",
      description:
        "这是一个面向求职场景的 AI 交互站点。你输入一道题，工作台会并排展示多个模型的回答，方便你快速比较表达风格、逻辑结构和可直接说出口的版本。",
      primaryCta: "开始对比回答",
      secondaryCta: "查看工作台",
      statLabel: "当前 MVP",
      statValue: "匿名体验 / 多模型并排 / 追问上下文 / 可导出答案卡",
      suggestionTitle: "示例问题",
      suggestions: [
        "请用 STAR 方法回答：你推进过最难的一次跨团队项目是什么？",
        "如果面试官问你为什么离开上一份工作，怎样回答会更稳妥？",
        "模拟一轮前端面试，先问我一道关于性能优化的问题。",
        "把我的自我介绍改写成 90 秒内、适合产品经理面试的版本。"
      ],
      modelTitle: "为什么适合做多模型对比",
      flowTitle: "一轮完整使用流程",
      flowSteps: [
        {
          title: "输入问题",
          description: "可以直接提问，也可以一键把首页示例题带入工作台。"
        },
        {
          title: "并排比较",
          description: "每张模型卡片独立加载，不会因为单个模型失败而拖慢整页结果。"
        },
        {
          title: "继续追问并导出",
          description: "基于当前轮次继续补充要求，最后导出为可打印、可复盘的答案卡。"
        }
      ],
      previewTitle: "首版已经包含的体验",
      previewBullets: [
        "桌面端三列对比，移动端切换模型查看",
        "中英双语界面，模型输出保持原始提问语言",
        "统一后端代理，前端不会暴露任何 API Key"
      ]
    },
    workspacePage: {
      eyebrow: "Workspace",
      title: "多模型面试工作台",
      description: "输入一道题，同时观察多个模型在策略、表达和细节上的差异。"
    },
    workspace: {
      promptLabel: "面试题或指令",
      promptPlaceholder:
        "例如：请帮我回答“你最近做过最有成就感的项目是什么？”，要求真实、简洁、有说服力。",
      ask: "同时提问",
      asking: "生成中...",
      selectedCount: "当前发送给",
      providerPanelTitle: "模型选择",
      answerPanelTitle: "对比结果",
      guidanceTitle: "从一道真实面试题开始",
      guidanceBody:
        "你可以先使用示例题，也可以直接粘贴自己的问题。工作台会记住上一轮结果，方便继续追问。",
      followUpLabel: "继续追问",
      followUpPlaceholder:
        "例如：请把回答改得更像真实面试时会说的话，并缩短到 60 秒以内。",
      followUpAction: "基于当前结果继续追问",
      exportAction: "导出面试答案卡",
      emptyPrompt: "请先输入一个问题。",
      noProvider: "请至少选择一个可用模型。",
      noConfiguredProvider: "当前没有可用模型。请配置环境变量，或在本地开启演示模式。",
      exportHint: "导出会带走当前问题和本轮答案，不会额外发起新的总结请求。",
      answerSummary: "每张卡片都会独立展示状态，也可以单独重试。",
      currentQuestion: "当前问题",
      loadingTitle: "正在生成",
      unavailableTitle: "该模型暂不可用",
      unavailableBody: "补充环境变量后即可接入；本地开发时也可以启用演示模式。"
    },
    exportPage: {
      title: "面试答案卡",
      subtitle: "适合打印为 PDF，也适合复制成 Markdown 继续复盘。",
      emptyTitle: "还没有可导出的内容",
      emptyBody: "从工作台发起至少一轮对比后，这里会显示当前问题和模型回答。",
      generatedAt: "导出时间",
      markdownTitle: "Markdown 预览"
    }
  },
  en: {
    brand: "Interview Roundtable",
    localeLabel: "Language",
    localeShort: {
      "zh-CN": "中",
      en: "EN"
    },
    common: {
      workspace: "Workspace",
      export: "Answer Card",
      launch: "Open Workspace",
      live: "Live",
      mock: "Demo",
      unavailable: "Unavailable",
      selected: "Selected",
      retry: "Retry",
      copy: "Copy Markdown",
      copied: "Copied",
      print: "Print / PDF",
      back: "Back to Workspace"
    },
    providerDescriptions: {
      openai: "Strong at structure, synthesis, and polished interview-ready phrasing.",
      doubao: "Great for natural Chinese phrasing and locally familiar communication style.",
      deepseek: "Strong analytical breakdowns for technical interviews and follow-up questions."
    },
    home: {
      eyebrow: "Multi-model interview workspace",
      title: "Send the same interview question to ChatGPT, Doubao, and DeepSeek.",
      description:
        "A multi-model interaction site built for job seekers. Ask once, compare answer styles side by side, and keep the version that sounds strong, natural, and believable.",
      primaryCta: "Start Comparing Answers",
      secondaryCta: "Open the Workspace",
      statLabel: "Current MVP",
      statValue: "Anonymous use / side-by-side models / follow-up context / exportable answer cards",
      suggestionTitle: "Sample interview prompts",
      suggestions: [
        "Answer with STAR: what was the hardest cross-functional project you drove forward?",
        "How should I explain leaving my previous job in a calm and credible way?",
        "Run a frontend mock interview and start with a performance optimization question.",
        "Rewrite my self-introduction into a 90-second version for product manager interviews."
      ],
      modelTitle: "Why this works well as a multi-model experience",
      flowTitle: "How one full round works",
      flowSteps: [
        {
          title: "Ask one question",
          description: "Type your own prompt or bring one of the sample questions into the workspace."
        },
        {
          title: "Compare in parallel",
          description: "Each provider card loads independently, so one failure never blocks the other results."
        },
        {
          title: "Follow up and export",
          description: "Use the current round as context for a follow-up, then export the result as an answer card."
        }
      ],
      previewTitle: "What the first version already includes",
      previewBullets: [
        "Three-column desktop comparison with mobile model switching",
        "Bilingual UI while preserving the original model output language",
        "A unified backend proxy so API keys never reach the browser"
      ]
    },
    workspacePage: {
      eyebrow: "Workspace",
      title: "Multi-model interview desk",
      description: "Ask one interview question and compare strategy, tone, and detail across three models."
    },
    workspace: {
      promptLabel: "Interview question or instruction",
      promptPlaceholder:
        "For example: answer “What project are you most proud of?” in a way that sounds real, concise, and convincing.",
      ask: "Ask All Models",
      asking: "Generating...",
      selectedCount: "Sending to",
      providerPanelTitle: "Model selection",
      answerPanelTitle: "Comparison results",
      guidanceTitle: "Start with a real interview scenario",
      guidanceBody:
        "Use one of the sample prompts or paste your own. The workspace keeps the current round in memory so you can follow up naturally.",
      followUpLabel: "Follow-up prompt",
      followUpPlaceholder:
        "For example: make the answer sound more natural and shorten it to under 60 seconds.",
      followUpAction: "Ask a follow-up based on this round",
      exportAction: "Export Answer Card",
      emptyPrompt: "Enter a question before sending.",
      noProvider: "Select at least one available model.",
      noConfiguredProvider:
        "No provider is available right now. Add env vars or enable local demo mode.",
      exportHint:
        "Export uses the current question and answers only. It does not trigger a separate summary request.",
      answerSummary: "Every card renders its own state and can be retried independently.",
      currentQuestion: "Current question",
      loadingTitle: "Generating",
      unavailableTitle: "This provider is not available yet",
      unavailableBody: "Add env vars to connect it, or turn on demo mode during local development."
    },
    exportPage: {
      title: "Interview Answer Card",
      subtitle: "Designed for print-to-PDF and fast Markdown copy.",
      emptyTitle: "Nothing to export yet",
      emptyBody: "Run at least one comparison from the workspace and the current round will appear here.",
      generatedAt: "Generated at",
      markdownTitle: "Markdown preview"
    }
  }
};

export function getCopy(locale: Locale) {
  return siteCopy[locale];
}
