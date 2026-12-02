import type { Locale } from '../lib/locale'

const en = {
  nav: {
    playground: 'Playground',
    lessons: 'Lessons',
    code: 'Code',
    star: 'Star',
  },
  hero: {
    title: 'Agents you can read in one sitting.',
    subBefore: 'A tiny TypeScript + Python runtime, thirteen from-scratch lessons, and a live trace playground — no framework fog, no API key required to try. ',
    hostedDemo: 'Hosted demo',
    subAfter: '.',
    tryPlayground: 'Try the playground',
    openHosted: 'Open hosted playground',
    viewGithub: 'View on GitHub',
    traceLive: 'live',
    traceThought: 'Break the question. Use a tool. Answer.',
  },
  strip: {
    linesPrefix: '~575',
    lines: 'lines you can finish with coffee',
    stack: 'TypeScript core · Python twin',
    langs: 'English + 中文 lessons',
    chapters: '13 runnable from-scratch chapters',
  },
  playground: {
    eyebrow: 'Interactive playground',
    title: 'Watch the ReAct loop think out loud.',
    desc: 'Demo mode needs zero keys. Hit run and watch thoughts, tool calls, and the final answer stream into the trace.',
    modeDemo: 'Demo',
    modeLive: 'Live API',
    modeAria: 'Runner mode',
    apiKey: 'API key',
    baseUrl: 'Base URL',
    model: 'Model',
    prompt: 'prompt',
    run: 'Run agent',
    running: 'Running loop…',
    finalAnswer: 'final_answer',
    liveSecurityNote:
      'Your API key stays in this browser and is sent only to the Base URL you enter.',
    share: 'Copy share link',
    shared: 'Link copied',
    exportTrace: 'Copy trace.md',
    exportedTrace: 'Trace copied',
  },
  presets: {
    add: 'Add numbers',
    time: 'UTC time',
    agent: 'What is an agent?',
    multiply: 'Multiply',
    zhMath: '中文乘法',
  },
  trace: {
    head: 'live trace',
    events: (n: number) => `${n} events`,
    empty: 'waiting for the loop to spin…',
    step: (n: number, max: number) => `step ${n} / ${max}`,
  },
  lessons: {
    eyebrow: 'Curriculum',
    title: 'Thirteen lessons. Each one runs with node.',
    desc: 'Start with quickstart. Graduate through MCP bridges, streaming, and evals.',
    items: [
      { n: '00', en: 'Quickstart', zh: '快速上手' },
      { n: '01', en: 'What is an agent', zh: '什么是智能体' },
      { n: '02', en: 'Tool calling', zh: '工具调用' },
      { n: '03', en: 'ReAct loop', zh: 'ReAct 循环' },
      { n: '04', en: 'Memory', zh: '记忆' },
      { n: '05', en: 'Reflection', zh: '反思' },
      { n: '06', en: 'Multi-agent', zh: '多智能体' },
      { n: '07', en: 'Coding agent', zh: '编程智能体' },
      { n: '08', en: 'Browser agent', zh: '浏览器智能体' },
      { n: '09', en: 'Computer use', zh: '计算机使用' },
      { n: '10', en: 'Evals & guardrails', zh: '评测与护栏' },
      { n: '11', en: 'MCP-style tools', zh: 'MCP 式工具' },
      { n: '12', en: 'Streaming', zh: '流式输出' },
    ],
  },
  code: {
    eyebrow: '30-second start',
    title: 'Install nothing fancy. Read the loop.',
  },
  footer: {
    tagline: 'MIT · Built to be read',
  },
}

export type Messages = typeof en

const zh: Messages = {
  nav: {
    playground: '演练场',
    lessons: '课程',
    code: '代码',
    star: 'Star',
  },
  hero: {
    title: '一个下午就能读通的智能体。',
    subBefore: '轻量 TypeScript + Python 运行时、十三个从零开始的课程，以及可实时查看的 trace 演练场——没有框架迷雾，试用无需 API Key。',
    hostedDemo: '在线演示',
    subAfter: '。',
    tryPlayground: '打开演练场',
    openHosted: '打开在线演练场',
    viewGithub: '在 GitHub 查看',
    traceLive: '实时',
    traceThought: '拆解问题，调用工具，给出答案。',
  },
  strip: {
    linesPrefix: '~575',
    lines: '行代码，一杯咖啡就能读完',
    stack: 'TypeScript 核心 · Python 孪生版',
    langs: '英文 + 中文课程',
    chapters: '13 个可运行的从零章节',
  },
  playground: {
    eyebrow: '交互式演练场',
    title: '亲眼看到 ReAct 循环如何思考。',
    desc: '演示模式无需密钥。点击运行，观察思考、工具调用与最终答案流入 trace。',
    modeDemo: '演示',
    modeLive: 'Live API',
    modeAria: '运行模式',
    apiKey: 'API key',
    baseUrl: 'Base URL',
    model: 'Model',
    prompt: 'prompt',
    run: '运行智能体',
    running: '循环运行中…',
    finalAnswer: 'final_answer',
    liveSecurityNote: 'API Key 仅保留在浏览器中，且只会发往您填写的 Base URL。',
    share: '复制分享链接',
    shared: '已复制',
    exportTrace: '复制 trace.md',
    exportedTrace: 'Trace 已复制',
  },
  presets: {
    add: '加法',
    time: 'UTC 时间',
    agent: '什么是智能体？',
    multiply: '乘法',
    zhMath: '中文乘法',
  },
  trace: {
    head: 'live trace',
    events: (n: number) => `${n} 条事件`,
    empty: '等待循环启动…',
    step: (n: number, max: number) => `step ${n} / ${max}`,
  },
  lessons: {
    eyebrow: '课程大纲',
    title: '十三课。每一课都能用 node 运行。',
    desc: '从快速上手开始，一直到 MCP 桥接、流式输出与评测。',
    items: [
      { n: '00', en: 'Quickstart', zh: '快速上手' },
      { n: '01', en: 'What is an agent', zh: '什么是智能体' },
      { n: '02', en: 'Tool calling', zh: '工具调用' },
      { n: '03', en: 'ReAct loop', zh: 'ReAct 循环' },
      { n: '04', en: 'Memory', zh: '记忆' },
      { n: '05', en: 'Reflection', zh: '反思' },
      { n: '06', en: 'Multi-agent', zh: '多智能体' },
      { n: '07', en: 'Coding agent', zh: '编程智能体' },
      { n: '08', en: 'Browser agent', zh: '浏览器智能体' },
      { n: '09', en: 'Computer use', zh: '计算机使用' },
      { n: '10', en: 'Evals & guardrails', zh: '评测与护栏' },
      { n: '11', en: 'MCP-style tools', zh: 'MCP 式工具' },
      { n: '12', en: 'Streaming', zh: '流式输出' },
    ],
  },
  code: {
    eyebrow: '30 秒起步',
    title: '无需花哨安装。读懂循环即可。',
  },
  footer: {
    tagline: 'MIT · 为可读而建',
  },
}

const catalogs: Record<Locale, Messages> = { en, zh }

export function messagesFor(locale: Locale): Messages {
  return catalogs[locale]
}