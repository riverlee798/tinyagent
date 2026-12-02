import { useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Loader2, Sparkles } from 'lucide-react'
import { TraceRail } from './TraceRail'
import { PRESETS, runPlayground, type TraceItem, type RunMode, type PresetId } from '../lib/runPlayground'
import { useLocale } from '../context/LocaleContext'
import './Playground.css'

function presetLabel(id: PresetId, t: ReturnType<typeof useLocale>['t']): string {
  return t.presets[id]
}

export function Playground() {
  const { t } = useLocale()
  const [prompt, setPrompt] = useState(PRESETS[0].prompt)
  const [activePreset, setActivePreset] = useState<PresetId>(PRESETS[0].id)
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
        <p className="mono playground__eyebrow">{t.playground.eyebrow}</p>
        <h2>{t.playground.title}</h2>
        <p>{t.playground.desc}</p>
      </div>

      <div className="playground__grid">
        <div className="playground__controls">
          <div className="mode-toggle" role="tablist" aria-label={t.playground.modeAria}>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'demo'}
              className={mode === 'demo' ? 'is-active' : ''}
              onClick={() => setMode('demo')}
            >
              <Sparkles size={14} /> {t.playground.modeDemo}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'live'}
              className={mode === 'live' ? 'is-active' : ''}
              onClick={() => setMode('live')}
            >
              {t.playground.modeLive}
            </button>
          </div>

          {mode === 'live' && (
            <div className="live-fields">
              <label>
                <span className="mono">{t.playground.apiKey}</span>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="sk-…"
                  autoComplete="off"
                />
              </label>
              <label>
                <span className="mono">{t.playground.baseUrl}</span>
                <input value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} />
              </label>
              <label>
                <span className="mono">{t.playground.model}</span>
                <input value={model} onChange={(e) => setModel(e.target.value)} />
              </label>
              <p className="live-security-note mono" role="note">
                {t.playground.liveSecurityNote}
              </p>
            </div>
          )}

          <div className="presets">
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={activePreset === p.id ? 'is-active' : ''}
                onClick={() => {
                  setActivePreset(p.id)
                  setPrompt(p.prompt)
                }}
              >
                {presetLabel(p.id, t)}
              </button>
            ))}
          </div>

          <label className="prompt-label">
            <span className="mono">{t.playground.prompt}</span>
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
            {running ? t.playground.running : t.playground.run}
          </button>

          {answer && (
            <motion.div
              className="final-answer"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="mono">{t.playground.finalAnswer}</div>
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
