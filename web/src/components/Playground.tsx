import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Loader2, Sparkles, Link2, FileText } from 'lucide-react'
import { TraceRail } from './TraceRail'
import {
  PRESETS,
  runPlayground,
  formatTraceMarkdown,
  encodeReplay,
  decodeReplay,
  replayToTrace,
  type TraceItem,
  type RunMode,
  type PresetId,
} from '../lib/runPlayground'
import { useLocale } from '../context/LocaleContext'
import './Playground.css'

function presetLabel(id: PresetId, t: ReturnType<typeof useLocale>['t']): string {
  return t.presets[id]
}

function readDeepLink(): {
  prompt: string
  preset: PresetId | null
  autorun: boolean
  replay: ReturnType<typeof decodeReplay>
} {
  const params = new URLSearchParams(window.location.search)
  const replayRaw = params.get('replay')
  const replay = replayRaw ? decodeReplay(replayRaw) : null
  if (replay) {
    const match = PRESETS.find((p) => p.prompt === replay.prompt)
    return { prompt: replay.prompt, preset: match?.id ?? null, autorun: false, replay }
  }
  const presetParam = params.get('preset') as PresetId | null
  const preset = PRESETS.find((p) => p.id === presetParam) ?? null
  const promptParam = params.get('prompt')
  const prompt = promptParam?.trim() || preset?.prompt || PRESETS[0].prompt
  const autorun = params.get('autorun') === '1' || params.get('run') === '1'
  return { prompt, preset: preset?.id ?? null, autorun, replay: null }
}

function buildShareUrl(
  prompt: string,
  preset: PresetId | null,
  items: TraceItem[],
  answer: string | null,
): string {
  const url = new URL(window.location.href)
  url.hash = 'playground'
  url.searchParams.delete('autorun')
  url.searchParams.delete('run')
  if (items.length > 0 || answer) {
    url.searchParams.set('replay', encodeReplay(prompt, items, answer))
    url.searchParams.delete('preset')
    url.searchParams.delete('prompt')
  } else {
    url.searchParams.delete('replay')
    url.searchParams.set('autorun', '1')
    if (preset && PRESETS.some((p) => p.id === preset && p.prompt === prompt)) {
      url.searchParams.set('preset', preset)
      url.searchParams.delete('prompt')
    } else {
      url.searchParams.set('prompt', prompt)
      url.searchParams.delete('preset')
    }
  }
  return url.toString()
}

export function Playground() {
  const { t } = useLocale()
  const deep = useRef(readDeepLink()).current
  const [prompt, setPrompt] = useState(deep.prompt)
  const [activePreset, setActivePreset] = useState<PresetId>(deep.preset ?? PRESETS[0].id)
  const [mode, setMode] = useState<RunMode>('demo')
  const [apiKey, setApiKey] = useState('')
  const [baseUrl, setBaseUrl] = useState('https://api.openai.com/v1')
  const [model, setModel] = useState('gpt-4o-mini')
  const [running, setRunning] = useState(false)
  const [trace, setTrace] = useState<TraceItem[]>(() =>
    deep.replay ? replayToTrace(deep.replay) : [],
  )
  const [answer, setAnswer] = useState<string | null>(deep.replay?.answer ?? null)
  const [error, setError] = useState<string | null>(null)
  const [shareState, setShareState] = useState<'idle' | 'copied'>('idle')
  const [traceCopyState, setTraceCopyState] = useState<'idle' | 'copied'>('idle')
  const didAutorun = useRef(false)

  const onRun = useCallback(async () => {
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
  }, [prompt, running, mode, apiKey, baseUrl, model])

  useEffect(() => {
    if (!deep.autorun || didAutorun.current) return
    didAutorun.current = true
    const tmr = window.setTimeout(() => {
      void onRun()
    }, 450)
    return () => window.clearTimeout(tmr)
  }, [deep.autorun, onRun])

  async function onShare() {
    const link = buildShareUrl(prompt.trim(), activePreset, trace, answer)
    try {
      await navigator.clipboard.writeText(link)
      setShareState('copied')
      window.setTimeout(() => setShareState('idle'), 1600)
    } catch {
      window.prompt('Share link', link)
    }
  }

  async function onExportTrace() {
    const md = formatTraceMarkdown(prompt.trim(), trace, answer)
    try {
      await navigator.clipboard.writeText(md)
      setTraceCopyState('copied')
      window.setTimeout(() => setTraceCopyState('idle'), 1600)
    } catch {
      window.prompt('trace.md', md)
    }
  }

  return (
    <section className="playground" id="playground">
      <div className="playground__intro">
        <p className="mono playground__eyebrow">{t.playground.eyebrow}</p>
        <h2>{t.playground.title}</h2>
        <p>{t.playground.desc}</p>
        {deep.replay && <p className="mono playground__replay-hint">{t.playground.replayHint}</p>}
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
              onChange={(e) => {
                setPrompt(e.target.value)
                const match = PRESETS.find((p) => p.prompt === e.target.value)
                if (match) setActivePreset(match.id)
              }}
              rows={4}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void onRun()
              }}
            />
          </label>

          <div className="run-row">
            <button type="button" className="run-btn" onClick={() => void onRun()} disabled={running}>
              {running ? <Loader2 className="spin" size={18} /> : <Play size={18} />}
              {running ? t.playground.running : t.playground.run}
            </button>
            <button type="button" className="share-btn" onClick={() => void onShare()} disabled={!prompt.trim()}>
              <Link2 size={16} />
              {shareState === 'copied' ? t.playground.shared : t.playground.share}
            </button>
          </div>
          <p className="mono playground__run-hint">{t.playground.runHint}</p>
          <button
            type="button"
            className="share-btn share-btn--wide"
            onClick={() => void onExportTrace()}
            disabled={trace.length === 0 && !answer}
          >
            <FileText size={16} />
            {traceCopyState === 'copied' ? t.playground.exportedTrace : t.playground.exportTrace}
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
