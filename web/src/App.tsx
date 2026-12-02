import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Code2, GitBranch, Languages, Star, Zap } from 'lucide-react'
import { Playground } from './components/Playground'
import { useLocale } from './context/LocaleContext'
import './App.css'

export default function App() {
  const { locale, toggleLocale, toggleLabel, t } = useLocale()

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand-mark" href="#top" aria-label="tinyagent home">
          <span className="brand-mark__glyph" aria-hidden />
          tinyagent
        </a>
        <nav className="topbar__nav">
          <a href="#playground">{t.nav.playground}</a>
          <a href="#lessons">{t.nav.lessons}</a>
          <a href="#code">{t.nav.code}</a>
          <button
            type="button"
            className="topbar__lang"
            onClick={toggleLocale}
            aria-label={locale === 'en' ? 'Switch to 中文' : 'Switch to English'}
          >
            <Languages size={15} aria-hidden />
            {toggleLabel}
          </button>
          <a
            className="topbar__github"
            href="https://github.com/riverlee798/tinyagent"
            target="_blank"
            rel="noreferrer"
          >
            <Star size={16} /> {t.nav.star}
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero__copy">
            <motion.p
              className="hero__brand"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              tinyagent
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
            >
              {t.hero.title}
            </motion.h1>
            <motion.p
              className="hero__sub"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
            >
              {t.hero.subBefore}{' '}
              <a
                href="https://riverlee798.github.io/tinyagent/"
                target="_blank"
                rel="noreferrer"
              >
                {t.hero.hostedDemo}
              </a>
              {t.hero.subAfter}
            </motion.p>
            <motion.div
              className="hero__cta"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
            >
              <a className="btn btn--primary" href="#playground">
                {t.hero.tryPlayground} <ArrowRight size={16} />
              </a>
              <a
                className="btn btn--ghost"
                href="https://riverlee798.github.io/tinyagent/"
                target="_blank"
                rel="noreferrer"
              >
                {t.hero.openHosted}
              </a>
              <a
                className="btn btn--ghost"
                href="https://github.com/riverlee798/tinyagent"
                target="_blank"
                rel="noreferrer"
              >
                <GitBranch size={16} /> {t.hero.viewGithub}
              </a>
            </motion.div>
          </div>

          <motion.div
            className="hero__visual"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, delay: 0.18 }}
            aria-hidden
          >
            <div className="hero-trace">
              <div className="hero-trace__bar mono">
                <span>agent.run</span>
                <span className="pulse">● {t.hero.traceLive}</span>
              </div>
              <div className="hero-trace__row hero-trace__row--thought">
                <span className="mono">thought</span>
                {t.hero.traceThought}
              </div>
              <div className="hero-trace__row hero-trace__row--tool">
                <span className="mono">tool_call</span>
                calculator(&quot;47 + 15&quot;)
              </div>
              <div className="hero-trace__row hero-trace__row--result">
                <span className="mono">tool_result</span>
                62
              </div>
              <div className="hero-trace__row hero-trace__row--answer">
                <span className="mono">final_answer</span>
                47 + 15 = 62
              </div>
            </div>
          </motion.div>
        </section>

        <section className="strip">
          <div>
            <Zap size={18} /> {t.strip.linesPrefix} {t.strip.lines}
          </div>
          <div>
            <Code2 size={18} /> {t.strip.stack}
          </div>
          <div>
            <Languages size={18} /> {t.strip.langs}
          </div>
          <div>
            <BookOpen size={18} /> {t.strip.chapters}
          </div>
        </section>

        <Playground />

        <section className="lessons" id="lessons">
          <div className="lessons__head">
            <p className="mono section-eyebrow">{t.lessons.eyebrow}</p>
            <h2>{t.lessons.title}</h2>
            <p>{t.lessons.desc}</p>
          </div>
          <ol className="lesson-grid">
            {t.lessons.items.map((l) => (
              <li key={l.n}>
                <span className="mono">{l.n}</span>
                <strong>{locale === 'zh' ? l.zh : l.en}</strong>
                <em>{locale === 'zh' ? l.en : l.zh}</em>
              </li>
            ))}
          </ol>
        </section>

        <section className="code-block" id="code">
          <div className="code-block__copy">
            <p className="mono section-eyebrow">{t.code.eyebrow}</p>
            <h2>{t.code.title}</h2>
            <pre className="mono install">
              <code>{`git clone https://github.com/riverlee798/tinyagent
cd tinyagent/core && npm i && npm run build
node ../examples/basic.mjs`}</code>
            </pre>
          </div>
          <pre className="mono snippet">
            <code>{`import { TinyAgent, DemoProvider } from '@tinyagent/core'

const agent = new TinyAgent(new DemoProvider())
agent.on(console.log)
console.log(await agent.run('What is 12 + 8?'))`}</code>
          </pre>
        </section>
      </main>

      <footer className="footer">
        <span>
          {t.footer.tagline} · EN / 中文
        </span>
        <a href="https://riverlee798.github.io/tinyagent/" target="_blank" rel="noreferrer">
          riverlee798.github.io/tinyagent
        </a>
        <a href="https://github.com/riverlee798/tinyagent" target="_blank" rel="noreferrer">
          github.com/riverlee798/tinyagent
        </a>
      </footer>
    </div>
  )
}
