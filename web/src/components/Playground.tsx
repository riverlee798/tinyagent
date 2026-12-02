import { useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Loader2, Sparkles } from 'lucide-react'
import { TraceRail } from './TraceRail'
import { PRESETS, runPlayground, type TraceItem, type RunMode } from '../lib/runPlayground'
import './Playground.css'

export function Playground() {
  const [prompt, setPrompt] = useState(PRESETS[0].prompt)
  const [mode, setMode] = useState<RunMode>('demo')
  const [apiKey, setApiKey] = useState('')
  const [baseUrl, setBaseUrl] = useState('https://api.openai.com/v1')
  const [model, setModel] = useState('gpt-4o-mini')
  const [running, setRunning] = useState(false)
  const [trace, setTrace] = useState<TraceItem[]>([])
  const [answer, setAnswer] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function onRun() {
    if (!prompt.trim() || running) return
    setRunning(true)
    setTrace([])
    setAnswer(null)
    setError(null)
    try {
      const result = await runPlayground({
        prompt: prompt.trim(),
        mode,
        live: { apiKey, baseUrl, model },
        onEvent: (item) => setTrace((prev) => [...prev, item]),
      })
      setAnswer(result)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setRunning(false)
    }
  }

  return (
    <section className="playground" id="playground">
      <div className="playground__intro">
        <p className="mono playground__eyebrow">Interactive playground</p>
        <h2>Watch the ReAct loop think out loud.</h2>
        <p>
          Demo mode needs zero keys. Hit run and watch thoughts, tool calls, and the final
          answer stream into the trace.
        </p>
      </div>

      <div className="playground__grid">
        <div className="playground__controls">
          <div className="mode-toggle" role="tablist" aria-label="Runner mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'demo'}
              className={mode === 'demo' ? 'is-active' : ''}
              onClick={() => setMode('demo')}
            >
              <Sparkles size={14} /> Demo
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'live'}
              className={mode === 'live' ? 'is-active' : ''}
              onClick={() => setMode('live')}
            >
              Live API
            </button>
          </div>

          {mode === 'live' && (
            <div className="live-fields">
              <label>
                <span className="mono">API key</span>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-…"
                  autoComplete="off"
                />
              </label>
              <label>
                <span className="mono">Base URL</span>
                <input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} />
              </label>
              <label>
                <span className="mono">Model</span>
                <input value={model} onChange={(e) => setModel(e.target.value)} />
              </label>
            </div>
          )}

          <div className="presets">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                className={prompt === p.prompt ? 'is-active' : ''}
                onClick={() => setPrompt(p.prompt)}
              >
                {p.label}
              </button>
            ))}
          </div>

          <label className="prompt-label">
            <span className="mono">prompt</span>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void onRun()
              }}
            />
          </label>

          <button type="button" className="run-btn" onClick={() => void onRun()} disabled={running}>
            {running ? <Loader2 className="spin" size={18} /> : <Play size={18} />}
            {running ? 'Running loop…' : 'Run agent'}
          </button>

          {answer && (
            <motion.div
              className="final-answer"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="mono">final_answer</div>
              <p>{answer}</p>
            </motion.div>
          )}
          {error && <div className="run-error mono">{error}</div>}
        </div>

        <TraceRail items={trace} />
      </div>
    </section>
  )
}
