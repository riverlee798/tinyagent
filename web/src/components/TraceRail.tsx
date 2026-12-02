import { motion, AnimatePresence } from 'framer-motion'
import { Brain, Wrench, CheckCircle2, AlertTriangle, Hash } from 'lucide-react'
import type { TraceItem } from '../lib/runPlayground'
import { useLocale } from '../context/LocaleContext'
import './TraceRail.css'

function iconFor(t: TraceItem['type']) {
  switch (t) {
    case 'thought':
      return <Brain size={16} />
    case 'tool_call':
    case 'tool_result':
      return <Wrench size={16} />
    case 'answer':
      return <CheckCircle2 size={16} />
    case 'error':
      return <AlertTriangle size={16} />
    case 'step':
      return <Hash size={16} />
  }
}

export function TraceRail({ items }: { items: TraceItem[] }) {
  const { t } = useLocale()

  function body(item: TraceItem): string {
    switch (item.type) {
      case 'thought':
        return item.text
      case 'tool_call':
        return `${item.name}(${JSON.stringify(item.args)})`
      case 'tool_result':
        return `${item.name} → ${item.result.output}`
      case 'answer':
        return item.text
      case 'error':
        return item.message
      case 'step':
        return t.trace.step(item.n, item.max)
    }
  }

  return (
    <div className="trace-rail" aria-live="polite">
      <div className="trace-rail__head">
        <span className="mono">{t.trace.head}</span>
        <span className="trace-rail__count mono">{t.trace.events(items.length)}</span>
      </div>
      <div className="trace-rail__list">
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.article
              key={item.id}
              className={`trace-item trace-item--${item.type}`}
              initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            >
              <div className="trace-item__icon">{iconFor(item.type)}</div>
              <div className="trace-item__body">
                <div className="trace-item__type mono">{item.type}</div>
                <div className="trace-item__text">{body(item)}</div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
        {items.length === 0 && (
          <div className="trace-empty mono">{t.trace.empty}</div>
        )}
      </div>
    </div>
  )
}
