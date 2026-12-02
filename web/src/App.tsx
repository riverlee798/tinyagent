import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Code2, GitBranch, Languages, Star, Zap } from 'lucide-react'
import { Playground } from './components/Playground'
import './App.css'

const lessons = [
  { n: '00', title: 'Quickstart', zh: '快速上手' },
  { n: '01', title: 'What is an agent', zh: '什么是智能体' },
  { n: '02', title: 'Tool calling', zh: '工具调用' },
  { n: '03', title: 'ReAct loop', zh: 'ReAct 循环' },
  { n: '04', title: 'Memory', zh: '记忆' },
  { n: '05', title: 'Reflection', zh: '反思' },
  { n: '06', title: 'Multi-agent', zh: '多智能体' },
  { n: '07', title: 'Coding agent', zh: '编程智能体' },
  { n: '08', title: 'Browser agent', zh: '浏览器智能体' },
  { n: '09', title: 'Computer use', zh: '计算机使用' },
  { n: '10', title: 'Evals & guardrails', zh: '评测与护栏' },
  { n: '11', title: 'MCP-style tools', zh: 'MCP 式工具' },
  { n: '12', title: 'Streaming', zh: '流式输出' },
]

export default function App() {
  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand-mark" href="#top" aria-label="tinyagent home">
          <span className="brand-mark__glyph" aria-hidden />
          tinyagent
        </a>
        <nav className="topbar__nav">
          <a href="#playground">Playground</a>
          <a href="#lessons">Lessons</a>
          <a href="#code">Code</a>
          <a
            className="topbar__github"
            href="https://github.com/riverlee798/tinyagent"
            target="_blank"
            rel="noreferrer"
          >
            <Star size={16} /> Star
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
              Agents you can read in one sitting.
            </motion.h1>
            <motion.p
              className="hero__sub"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
            >
              A tiny TypeScript + Python runtime, thirteen from-scratch lessons, and a live
              trace playground — no framework fog, no API key required to try.{' '}
              <a
                href="https://riverlee798.github.io/tinyagent/"
                target="_blank"
                rel="noreferrer"
              >
                Hosted demo
              </a>
              .
            </motion.p>
            <motion.div
              className="hero__cta"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
            >
              <a className="btn btn--primary" href="#playground">
                Try the playground <ArrowRight size={16} />
              </a>
              <a
                className="btn btn--ghost"
                href="https://riverlee798.github.io/tinyagent/"
                target="_blank"
                rel="noreferrer"
              >
                Open hosted playground
              </a>
              <a
                className="btn btn--ghost"
                href="https://github.com/riverlee798/tinyagent"
                target="_blank"
                rel="noreferrer"
              >
                <GitBranch size={16} /> View on GitHub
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
                <span className="pulse">● live</span>
              </div>
              <div className="hero-trace__row hero-trace__row--thought">
                <span className="mono">thought</span>
                Break the question. Use a tool. Answer.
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
            <Zap size={18} /> ~575 lines you can finish with coffee
          </div>
          <div>
            <Code2 size={18} /> TypeScript core · Python twin
          </div>
          <div>
            <Languages size={18} /> English + 中文 lessons
          </div>
          <div>
            <BookOpen size={18} /> 13 runnable from-scratch chapters
          </div>
        </section>

        <Playground />

        <section className="lessons" id="lessons">
          <div className="lessons__head">
            <p className="mono section-eyebrow">Curriculum</p>
            <h2>Thirteen lessons. Each one runs with node.</h2>
            <p>Start with quickstart. Graduate through MCP bridges, streaming, and evals.</p>
          </div>
          <ol className="lesson-grid">
            {lessons.map((l) => (
              <li key={l.n}>
                <span className="mono">{l.n}</span>
                <strong>{l.title}</strong>
                <em>{l.zh}</em>
              </li>
            ))}
          </ol>
        </section>

        <section className="code-block" id="code">
          <div className="code-block__copy">
            <p className="mono section-eyebrow">30-second start</p>
            <h2>Install nothing fancy. Read the loop.</h2>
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
        <span>MIT · Built to be read · EN / 中文</span>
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
