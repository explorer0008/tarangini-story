import { FormEvent, useEffect, useRef, useState } from 'react'
import type { Filing } from './data'

type Message = { role: 'user' | 'assistant'; content: string }
const starters = [
  'Summarise the company’s financial journey.',
  'What are the biggest data-quality concerns?',
  'Explain the FY 2023–24 revenue anomaly.',
]

export default function FinancialChat({ filings }: { filings: Filing[] }) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hi! I’m the Filesure AI Analyst. Ask me about the company’s financial performance, filings, or data-quality findings. I’ll cite filing IDs where possible.' },
  ])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => { if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, open, busy])

  async function send(text: string) {
    const question = text.trim()
    if (!question || busy) return
    const next = [...messages, { role: 'user' as const, content: question }]
    setMessages(next)
    setInput('')
    setError('')
    setBusy(true)
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.slice(-12), filings }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'The analyst could not respond. Please try again.')
      setMessages(current => [...current, { role: 'assistant', content: result.answer }])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  function submit(e: FormEvent) { e.preventDefault(); void send(input) }

  return <>
    {open && <section className="ai-panel" aria-label="Filesure AI Analyst">
      <header className="ai-head">
        <div className="ai-avatar">F</div>
        <div className="ai-head-copy"><strong>Filesure AI Analyst</strong><span><i /> Grounded in company filings</span></div>
        <button className="ai-close" onClick={() => setOpen(false)} aria-label="Close analyst">×</button>
      </header>
      <div className="ai-context"><span className="ai-context-icon">✳</span><span>Ask questions about Tarangini Packaging. Answers are based on the supplied records, not outside company data.</span></div>
      <div className="ai-messages">
        {messages.map((m, i) => <div key={i} className={`ai-message-row ${m.role}`}>
          {m.role === 'assistant' && <span className="ai-mini-avatar">F</span>}
          <div className="ai-bubble">{m.content}</div>
        </div>)}
        {busy && <div className="ai-message-row assistant"><span className="ai-mini-avatar">F</span><div className="ai-bubble ai-thinking"><i/><i/><i/></div></div>}
        {error && <p className="ai-error">{error}</p>}
        <div ref={endRef}/>
      </div>
      {messages.length === 1 && <div className="ai-starters">{starters.map(s => <button key={s} onClick={() => void send(s)}>{s}<span>↗</span></button>)}</div>}
      <form className="ai-compose" onSubmit={submit}>
        <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(input) } }} placeholder="Ask about revenue, profit, filings…" rows={1} disabled={busy}/>
        <button type="submit" disabled={busy || !input.trim()} aria-label="Send message">↑</button>
      </form>
      <p className="ai-disclaimer">AI can make mistakes. Verify important details against the source filing IDs.</p>
    </section>}
    <button className={`ai-launcher ${open ? 'is-open' : ''}`} onClick={() => setOpen(v => !v)} aria-label={open ? 'Close AI Analyst' : 'Open AI Analyst'}>
      <span className="ai-launcher-mark">{open ? '×' : '✳'}</span><span>{open ? 'Close analyst' : 'Ask AI Analyst'}</span>
    </button>
  </>
}
