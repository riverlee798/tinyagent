/**
 * Browser playground runner — wraps @tinyagent/core with a richer demo LLM
 * so visitors get multi-step traces without an API key.
 */

import {
  TinyAgent,
  DemoProvider,
  OpenAICompatibleProvider,
  createDefaultRegistry,
  type AgentEvent,
  type LLMProvider,
  type AgentMessage,
} from '@tinyagent/core'

export type TraceItem = AgentEvent & { id: string; at: number }

export type RunMode = 'demo' | 'live'

export interface LiveConfig {
  apiKey: string
  baseUrl: string
  model: string
}

/** Smarter offline demo: handles a few preset intents with full ReAct traces. */
class PlaygroundDemoProvider implements LLMProvider {
  private inner = new DemoProvider()

  async complete(messages: AgentMessage[]): Promise<string> {
    await new Promise((r) => setTimeout(r, 380))
    const lastUser = [...messages].reverse().find((m) => m.role === 'user')?.content ?? ''
    const toolMsgs = messages.filter((m) => m.role === 'tool').length
    const lower = lastUser.toLowerCase()

    if (/time|时钟|几点|utc/i.test(lower)) {
      if (toolMsgs === 0) {
        return [
          `<thought>User asked for the current time. I'll call time_now.</thought>`,
          `<tool_call>{"name":"time_now","arguments":{}}</tool_call>`,
        ].join('\n')
      }
      const obs = [...messages].reverse().find((m) => m.role === 'tool')?.content ?? ''
      return `<final_answer>The current UTC time is ${obs}. (Demo mode — connect a live model for open-ended questions.)</final_answer>`
    }

    if (/what is an agent|什么是.?agent|什么是智能体|解释.?agent|解释智能体|智能体/i.test(lower)) {
      if (toolMsgs === 0) {
        return [
          `<thought>I'll sketch a crisp definition using the think tool first.</thought>`,
          `<tool_call>{"name":"think","arguments":{"note":"Agent = LLM + tools + loop until done. Not just a chatbot."}}</tool_call>`,
        ].join('\n')
      }
      return `<final_answer>An **agent** is a loop: the model reasons, may call tools, observes results, and repeats until it can answer. tinyagent makes that loop ~one readable file — not a framework maze.</final_answer>`
    }

    return this.inner.complete(messages)
  }
}

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

export async function runPlayground(opts: {
  prompt: string
  mode: RunMode
  live?: LiveConfig
  onEvent: (item: TraceItem) => void
}): Promise<string> {
  let llm: LLMProvider
  if (opts.mode === 'live') {
    const key = opts.live?.apiKey?.trim()
    if (!key) throw new Error('Live mode requires an API key.')
    const baseUrl = (opts.live?.baseUrl || 'https://api.openai.com/v1').trim()
    const base = new URL(baseUrl)
    if (!['http:', 'https:'].includes(base.protocol)) {
      throw new Error('Base URL must use http:// or https://')
    }
    llm = new OpenAICompatibleProvider({
      apiKey: key,
      baseUrl: baseUrl.replace(/\/$/, ''),
      model: opts.live?.model || 'gpt-4o-mini',
    })
  } else {
    llm = new PlaygroundDemoProvider()
  }

  const agent = new TinyAgent(llm, {
    tools: createDefaultRegistry(),
    config: { maxSteps: 8 },
  })

  agent.on((event) => {
    opts.onEvent({ ...event, id: uid(), at: Date.now() })
  })

  // Small stagger so the live trace feels intentional in the browser.
  const answer = await agent.run(opts.prompt)
  await new Promise((r) => setTimeout(r, 120))
  return answer
}

/** Compact payload for shareable recorded-trace permalinks (no re-run). */
export type ReplayPayload = {
  v: 1
  prompt: string
  answer: string | null
  events: AgentEvent[]
}

function toBase64Url(bytes: Uint8Array): string {
  let bin = ''
  for (const b of bytes) bin += String.fromCharCode(b)
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(s: string): Uint8Array {
  const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4))
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + pad
  const bin = atob(b64)
  const out = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i)
  return out
}

/** Encode a finished run into a URL-safe `replay` query value. */
export function encodeReplay(prompt: string, items: TraceItem[], answer: string | null): string {
  const events: AgentEvent[] = items.map(({ id: _id, at: _at, ...ev }) => ev)
  const json = JSON.stringify({ v: 1, prompt, answer, events } satisfies ReplayPayload)
  return toBase64Url(new TextEncoder().encode(json))
}

/** Decode a `replay` query value. Returns null if malformed. */
export function decodeReplay(raw: string): ReplayPayload | null {
  try {
    const json = new TextDecoder().decode(fromBase64Url(raw))
    const data = JSON.parse(json) as ReplayPayload
    if (data?.v !== 1 || typeof data.prompt !== 'string' || !Array.isArray(data.events)) return null
    return data
  } catch {
    return null
  }
}

/** Hydrate TraceItems from a replay payload (stable ids for React keys). */
export function replayToTrace(payload: ReplayPayload): TraceItem[] {
  return payload.events.map((ev, i) => ({
    ...ev,
    id: `replay-${i}`,
    at: i,
  }))
}

/** Turn a live trace into Markdown people can paste into issues / X / Discord. */
export function formatTraceMarkdown(prompt: string, items: TraceItem[], answer: string | null): string {
  const lines = [
    '## tinyagent trace',
    '',
    `**Prompt:** ${prompt}`,
    '',
  ]
  for (const item of items) {
    switch (item.type) {
      case 'step':
        lines.push(`- \`step\` ${item.n}/${item.max}`)
        break
      case 'thought':
        lines.push(`- \`thought\` ${item.text}`)
        break
      case 'tool_call':
        lines.push(`- \`tool_call\` \`${item.name}(${JSON.stringify(item.args)})\``)
        break
      case 'tool_result':
        lines.push(`- \`tool_result\` ${item.name} → ${item.result.output}`)
        break
      case 'answer':
        lines.push(`- \`final_answer\` ${item.text}`)
        break
      case 'error':
        lines.push(`- \`error\` ${item.message}`)
        break
    }
  }
  if (answer && !items.some((i) => i.type === 'answer')) {
    lines.push(`- \`final_answer\` ${answer}`)
  }
  lines.push('', '— via [tinyagent](https://github.com/riverlee798/tinyagent)')
  return lines.join('\n')
}

export type PresetId = 'add' | 'time' | 'agent' | 'multiply' | 'zhMath' | 'zhAgent'

export const PRESETS: ReadonlyArray<{ id: PresetId; prompt: string }> = [
  { id: 'add', prompt: 'What is 47 + 15?' },
  { id: 'time', prompt: 'What time is it in UTC right now?' },
  { id: 'agent', prompt: 'What is an agent, in one paragraph?' },
  { id: 'multiply', prompt: 'Multiply 12 times 8 for me.' },
  { id: 'zhMath', prompt: '请计算 6 乘 7' },
  { id: 'zhAgent', prompt: '用一段话解释什么是智能体' },
]
