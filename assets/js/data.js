/* ============================================================
   data.js — Editable site content
   ------------------------------------------------------------
   This file is the single source of truth for all page content.
   Edit values here to make the site your own.
   ============================================================ */

window.SITE_DATA = {
  profile: {
    name: "张子扬",
    nickname: "子扬",
    accountName: "ziyange",
    role: "AI 智能体研发工程师 · Agent 工程师",
    education: "莆田学院 · 智能科学与技术（人工智能）",
    location: "成都 · 四川",
    status: "在成都",
    intro:
      "我擅长把模糊的业务需求拆成可执行的 AI 工作流：先理解真实场景里的角色、数据和约束，再用 Agent 编排、RAG、工具调用与系统集成把流程跑起来。相比只做模型调用，我更关注交付闭环，能在产品、工程和客户现场之间快速切换，把想法落成能被业务使用的版本。"
  },

  experiences: [
    {
      company: "成都天工智序软件科技有限公司",
      companyUrl: "",
      role: "初创团队成员 · AI 智能体研发工程师",
      period: "2026.03 — 2026.06",
      location: "成都",
      bullets: [
        "「天工云调 · Nexsky」旅游计调智能体核心研发，基于 LangGraph 构建多 Agent 协作系统。",
        "上游对接客户端的实时询价与报价，下游衔接酒店 / 交通 / 地接等资源方的供给与履约。",
        "打通易途 ERP 与飞书机器人，让计调日常的「对话即操作」成为可行的工作方式。",
        "4 个月内完成首个商业版本从 0 到 1 的研发与初步交付。"
      ],
      tags: ["LangGraph", "多 Agent", "FDE", "飞书机器人", "ERP 集成"]
    },
    {
      company: "成都千井科技有限公司",
      companyUrl: "",
      role: "AI 应用开发工程师",
      period: "2025.03 — 2026.01",
      location: "成都",
      bullets: [
        "调研并引入业界前沿 AI 工具与玩法，为公司业务持续赋能。",
        "独立完成公司官网 + 后台管理界面的全栈开发（MySQL / Redis / Java / Vue）。",
        "搭建爬虫 + 数据清洗 + 格式化流水线，支撑内部数据需求。",
        "训练并落地翡翠识别模型，服务于核心业务场景。"
      ],
      tags: ["全栈开发", "数据清洗", "计算机视觉", "GEO"]
    },
    {
      company: "广州信安数据有限公司",
      companyUrl: "",
      role: "AI 训练开发实习生",
      period: "2024.08 — 2025.01",
      location: "广州",
      bullets: [
        "深度参与国内首个数据治理「数字人」——「数灵童」的产品研发。",
        "负责爬虫采集、Python 数据整理、Shell 上传、MinerU（PDF → Markdown）等自动化流程。",
        "设计训练数据集与标签体系，编写评估脚本并基于可视化结果推动算法迭代。",
        "完成 labelLLM 等 AI 标注工具的服务器部署与团队培训。"
      ],
      tags: ["数据治理", "数据标注", "模型评估", "RPA / 自动化"]
    }
  ],

  projects: [
    {
      num: "01",
      title: "天工云调 · Nexsky",
      summary: "面向旅游计调场景的多 Agent 协作智能体平台。",
      description:
        "「天工云调」是一款面向旅游计调业务的 AI 智能体协作平台。我们用 LangGraph 构建多 Agent 拓扑：调度 Agent 理解并拆解客户需求，报价 Agent 与资源 Agent 协同完成比价、生成方案与下单。同时打通易途 ERP 与飞书机器人，让原本散落在十几个表格和群聊里的工作，被一条「对话流」重新组织起来。",
      stack: ["LangGraph", "LangChain", "Python", "FastAPI", "飞书开放平台", "易途 ERP"],
      bullets: [
        "主导 Agent 拓扑设计：调度 / 报价 / 资源三类 Agent 协同工作。",
        "接入飞书机器人，实现 IM 内的下单、查询、审批全流程。",
        "打通易途 ERP，订单 / 库存 / 账单数据双向同步。",
        "0→1 完成首个商业版本研发，并进入初期客户验证。"
      ],
      links: {}
    },
    {
      num: "02",
      title: "菲姐缘web官网",
      summary: "为 GEO（生成引擎优化）而生的全栈官网。",
      description:
        "在公司业务需求驱动下构建的完整网站应用，前台 + 后端管理界面全栈开发。除了业务功能，更前瞻性地为 GEO（生成引擎优化）做准备——让 AI 在联网搜索时能更好地「读懂」我们的产品。",
      stack: ["Java", "Vue.js", "MySQL", "Redis", "Trae", "豆包", "通义千问"],
      bullets: [
        "AI 辅助独立完成全栈开发（MySQL + Redis + Java + Vue）。",
        "通过豆包 / 千问分析产品定位与页面结构。",
        "Trae AI 编辑器贯穿需求设计、代码编写、bug 修复全流程。",
        "在 AI 辅助的过程中不断学习、补齐前端短板。"
      ],
      links: {}
    },
    {
      num: "03",
      title: "数灵童",
      summary: "国内首个数据治理「数字人」产品。",
      description:
        "数灵童以「数字人」形态重塑数据资产管理平台的交互方式。它把数据盘点、智能搜索、找数、分析、决策与资产运营整合到统一对话界面，显著降低使用门槛、缓解陡峭的学习曲线，让业务人员也能轻松完成复杂的数据治理任务。",
      stack: ["Python", "Java", "Linux", "爬虫", "MinerU", "LabelLLM"],
      bullets: [
        "搭建爬虫 + 自动化采集 + Python 整理分类流水线。",
        "Shell 上传 + MinerU 将 PDF 批量转为 Markdown，统一数据格式。",
        "部署 labelLLM 等 AI 标注工具，推动团队落地使用。",
        "在多次踩坑后沉淀出「文件备份 + 每日上传」的工程规范。"
      ],
      links: {}
    },
    {
      num: "04",
      title: "教案大模型（基于 Spring AI）",
      summary: "面向教师的垂直领域 AI 教学辅助工具，毕设项目。",
      description:
        "毕设项目，从调研到流程设计、资料整理、代码实现与论文撰写全程负责。集成 SSE 流式输出、Agent、FunctionCall、Embedding、Vector DB、RAG、Graph RAG、历史消息管理以及图片生成/理解等核心能力，为教师提供个性化教学方案设计与辅助。",
      stack: ["Spring AI", "Java", "Vue", "RAG", "Graph RAG", "FunctionCall"],
      bullets: [
        "集成 SSE 流式输出、Agent、FunctionCall、Embedding、Vector DB。",
        "实现 RAG 与 Graph RAG 双路检索增强生成。",
        "包含历史消息管理与图片生成 / 理解模块。",
        "完整闭环：调研 → 流程设计 → 编码 → 论文。"
      ],
      links: {}
    }
  ],

  skills: {
    "AI & Agent":      ["LangGraph", "LangChain", "Spring AI", "RAG", "Graph RAG", "FunctionCall", "Embedding", "Vector DB"],
    "AI 开发工具":     ["Claude Code", "OpenAI Codex", "Antigravity", "Trae", "Cursor", "豆包", "通义千问"],
    "Languages":       ["Python", "Java", "TypeScript", "JavaScript"],
    "Frameworks":      ["Vue", "Spring Boot", "FastAPI", "Node.js"],
    "数据 & 基础设施": ["MySQL", "Redis", "Docker", "Git", "Linux", "MinerU", "LabelLLM"],
    "实践 & 思维":     ["FDE / 客户痛点拆解", "GEO（生成引擎优化）", "数据治理", "RPA / 自动化", "Prompt Engineering", "产品思维"]
  },

  links: [
    { label: "邮箱 · 1927170154@qq.com", href: "mailto:1927170154@qq.com",                   icon: "mail" },
    { label: "微信 · z1927170154",        href: "#",                                            icon: "wechat" },
    { label: "GitHub",                    href: "https://github.com/ziyange",                    icon: "github" },
    { label: "查看 PDF 简历",             href: "resume.html",                                    icon: "document" }
  ]
};
