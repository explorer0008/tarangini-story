import { useEffect, useMemo, useState } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Data, Filing, date, isoDate, money, years } from './data'
import FinancialChat from './FinancialChat'

const describe = (f: Filing) => {
  if (f.form === 'Incorporation') return `Initial capital ${money(Number(f.capital_inr) / 1e5)}. Directors: ${(f.directors as string[]).join(', ')}.`
  if (f.form === 'Accounts') return `FY ${f.financial_year}${f.note ? ' · revised filing' : ''}: revenue ${f.revenue?.toLocaleString('en-IN')} ${f.unit}, profit ${f.profit?.toLocaleString('en-IN')} ${f.unit}.`
  if (f.form === 'Annual return') return `FY ${f.financial_year}: ${f.shareholders} shareholders.`
  if (f.form === 'Share allotment') return `${Number(f.shares).toLocaleString('en-IN')} shares; ${money(Number(f.raised_inr) / 1e5)} raised.`
  if (f.form.startsWith('Loan')) return `${f.lender}; ${money(Number(f.amount_inr) / 1e5)}.`
  if (f.form === 'Director joined' || f.form === 'Director left') return String(f.name)
  return String(f.name ?? '')
}

const findings: [string, string, string, string[], string][] = [
  ['VERIFY', 'FY 2023–24 has an unusual unit and movement', 'The filing reports ₹8.91 lakh, between ₹6.38 crore in the prior year and ₹1,124.6 lakh in the following year. As filed, revenue falls by about 99% and then rises sharply. Crores would change the interpretation, but only the company can confirm the intended unit.', ['S1204', 'S1239', 'S1266'], 'amber'],
  ['VERIFY', 'Loan repayment is filed before loan registration', 'The repayment record is dated 30 Jun 2019 and the registration record 20 Jan 2020. Both mention Sample Bank and ₹1.20 crore. These are filing dates; the records do not establish when funds moved or whether they refer to the same facility.', ['S1102', 'S1190'], 'amber'],
  ['REVISED', 'FY 2021–22 accounts were revised', 'Revenue increased from ₹402.9 lakh to ₹412.9 lakh, while profit changed from ₹31.5 lakh to ₹29.8 lakh. The reason for the revision is not stated. The revised filing is used in the main financial view.', ['S1166', 'S1171'], 'blue'],
  ['PERFORMANCE', 'The company reported a loss in FY 2019–20', 'Revenue declined 7.6% from the previous year, while profit moved from ₹18.2 lakh to a loss of ₹22.6 lakh.', ['S1081', 'S1129'], 'red'],
  ['MISSING', 'No accounts filing is present for FY 2020–21', 'The year is left blank rather than estimated or treated as zero. The movement from FY 2019–20 to FY 2021–22 therefore spans two financial years.', ['S1129', 'S1171'], 'slate'],
  ['FUNDING', 'The records show a share allotment and a loan', 'A share allotment records 15,000 shares and ₹45 lakh raised, equivalent to ₹300 per share. A separate filing records a ₹1.20 crore loan from Sample Bank. The dataset does not state how the funds were used.', ['S1077', 'S1102'], 'blue'],
  ['DUPLICATE', 'The FY 2018–19 accounts appear twice', 'Both records use filing ID S1081 and contain the same financial figures. The date is written in two formats. The financial series counts this filing once.', ['S1081'], 'slate'],
  ['OWNERSHIP', 'Shareholder history is incomplete', 'Annual returns in this dataset are available for FY 2016–17, FY 2017–18 and FY 2022–23. The reported count moves from two to five, but the records do not explain when or how the change occurred.', ['S1015', 'S1043', 'S1205', 'S1077'], 'slate'],
]

function App() {
  const [data, setData] = useState<Data>()
  const [error, setError] = useState('')
  const [asCrores, setAsCrores] = useState(false)
  const [open, setOpen] = useState('')
  const [active, setActive] = useState('overview')

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}data/filings.json`)
      .then(r => { if (!r.ok) throw Error(`HTTP ${r.status}`); return r.json() })
      .then(setData)
      .catch(e => setError(String(e)))
  }, [])

  useEffect(() => {
    if (!open) return
    const last = document.activeElement as HTMLElement | null
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen('')
    document.addEventListener('keydown', esc)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', esc); document.body.style.overflow = ''; last?.focus() }
  }, [open])

  useEffect(() => {
    const ids = ['overview', 'financials', 'findings', 'timeline', 'method']
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(e => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible) setActive(visible.target.id)
    }, { rootMargin: '-20% 0px -65% 0px', threshold: [0, .2, .5] })
    ids.forEach(id => { const el = document.getElementById(id); if (el) observer.observe(el) })
    return () => observer.disconnect()
  }, [data])

  if (error) return <main className="state"><div className="state-card"><span className="eyebrow">DATA CONNECTION</span><h1>We couldn't load the filings.</h1><p>Check that <code>public/data/filings.json</code> exists and try again.</p><pre>{error}</pre></div></main>
  if (!data) return <main className="state"><div className="loader-mark">T</div><p>Preparing the company story…</p></main>

  const rows = years(data.filings, asCrores)
  const latest = rows[rows.length - 1]
  const unique = [...new Map(data.filings.map(f => [f.id, f])).values()]
  const timeline = [...unique].sort((a, b) => isoDate(a.filed).localeCompare(isoDate(b.filed)))
  const Src = ({ ids }: { ids: string[] }) => <span className="sources">{ids.map(id => <button key={id} className="source-link" onClick={() => setOpen(id)}>{id}</button>)}</span>
  const revenueChange = ((latest.revenue! / rows[0].revenue! - 1) * 100)
  const totalAccounts = rows.filter(r => r.filing).length
  const currentFiling = data.filings.find(f => f.id === open)

  return <div className="site-shell">
    <div className="topline"><div className="topline-inner"><a className="brand" href="#top"><span className="brand-mark">F</span> FILESURE <span className="brand-divider">/</span> COMPANY STORY</a><span className="topline-note">A financial story, grounded in filings</span></div></div>
    <header className="hero" id="top">
      <div className="hero-grid" />
      <div className="hero-inner">
        <div className="hero-copy"><div className="eyebrow light"><span className="live-dot" /> COMPANY PROFILE <span className="eyebrow-line" /> INDIA · PRIVATE LIMITED</div>
          <h1>Reading between<br/><em>the filings.</em></h1>
          <p className="hero-lede">A closer look at the financial journey of <strong>{data.company}</strong> — what changed, what stands out, and what deserves a second look.</p>
          <div className="hero-meta"><span><b>09</b> financial years</span><span><b>{unique.length}</b> unique filings</span><span><b>2016–25</b> period covered</span></div>
        </div>
        <div className="hero-aside"><div className="aside-kicker">THE BIG PICTURE</div><div className="hero-number">{money(latest.revenue!)}</div><div className="hero-number-label">Latest reported revenue · FY {latest.fy}</div><div className="hero-rule"/><div className="hero-aside-row"><span>Latest reported profit</span><strong>{money(latest.profit!)}</strong></div><div className="hero-aside-row"><span>Profit margin</span><strong>{latest.margin!.toFixed(1)}%</strong></div><div className="hero-aside-foot">Based on the latest accounts filing <Src ids={['S1266']}/></div></div>
      </div>
      <div className="hero-bottom"><span>THE COMPANY STORY / 01</span><span>SCROLL TO EXPLORE <span className="down-arrow">↓</span></span></div>
    </header>

    <nav className="section-nav" aria-label="Page sections"><div className="nav-inner">{[['overview','Overview'],['financials','Financials'],['findings','Key findings'],['timeline','Timeline'],['method','Methodology']].map(([id, label], i) => <a key={id} className={active === id ? 'active' : ''} href={`#${id}`}><span>0{i + 1}</span>{label}</a>)}</div></nav>

    <main className="content">
      <section className="intro-section section-block" id="overview"><div className="section-heading"><div><span className="eyebrow">01 / COMPANY OVERVIEW</span><h2>A business in <em>motion.</em></h2></div><p className="section-intro">Nine years of reported accounts reveal a business that has grown, faced a setback, and left a few questions in its paper trail.</p></div>
        <div className="metric-grid">
          <article className="metric-card"><span className="metric-label">LATEST REVENUE <Src ids={['S1266']}/></span><strong>{money(latest.revenue!)}</strong><span className="metric-note">FY {latest.fy} · reported</span></article>
          <article className="metric-card"><span className="metric-label">LATEST PROFIT <Src ids={['S1266']}/></span><strong>{money(latest.profit!)}</strong><span className="metric-note">FY {latest.fy} · reported</span></article>
          <article className="metric-card"><span className="metric-label">PROFIT MARGIN <Src ids={['S1266']}/></span><strong>{latest.margin!.toFixed(1)}<small>%</small></strong><span className="metric-note">Profit ÷ revenue</span></article>
          <article className="metric-card"><span className="metric-label">SHAREHOLDERS <Src ids={['S1205']}/></span><strong>05</strong><span className="metric-note">FY 2022–23 annual return</span></article>
        </div>
        <div className="company-strip"><div><span className="strip-label">INCORPORATED</span><strong>11 July 2016</strong><small>Filing S1001</small></div><div><span className="strip-label">DIRECTORS ON RECORD</span><strong>Meera Joshi · Farah Khan</strong><small>Arvind Rao's departure and Farah Khan's appointment recorded in Dec 2020</small></div><div><span className="strip-label">SOURCE DATA</span><strong>{data.filings.length} records</strong><small>Provided filing dataset · fictional company and figures</small></div></div>
      </section>

      <section className="section-block financial-section" id="financials"><div className="section-heading"><div><span className="eyebrow">02 / FINANCIAL PERFORMANCE</span><h2>The numbers, <em>over time.</em></h2></div><p className="section-intro">Revenue and profit, normalised to a common unit so the movement across years can be compared.</p></div>
        <div className="chart-toolbar"><div><span className="chart-title">Annual financials</span><span className="chart-subtitle">All values shown in ₹ lakh</span></div><label className="toggle-control"><input type="checkbox" checked={asCrores} onChange={e => setAsCrores(e.target.checked)}/><span className="toggle-ui"/><span>Read S1239 as crores <i>Assumption</i></span></label></div>
        <div className="chart-grid">{(['revenue','profit'] as const).map(key => <figure className="chart-card" key={key}><figcaption><div><span className="chart-overline">FINANCIAL YEAR</span><h3>{key === 'revenue' ? 'Revenue' : 'Profit / loss'}</h3></div><span className="chart-unit">₹ LAKH</span></figcaption><ResponsiveContainer width="100%" height={260}><BarChart data={rows} margin={{ top: 12, right: 4, left: -18, bottom: 12 }}><CartesianGrid vertical={false} stroke="#e9edf1" strokeDasharray="3 4"/><XAxis dataKey="fy" tick={{ fontSize: 10, fill: '#718096' }} interval={0} angle={-35} textAnchor="end" height={54} axisLine={false} tickLine={false}/><YAxis tick={{ fontSize: 10, fill: '#718096' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}`}/><ReferenceLine y={0} stroke="#9aa7b5"/><Tooltip cursor={{ fill: '#f4f7f8' }} formatter={v => [`${money(Number(v))}`, key === 'revenue' ? 'Revenue' : 'Profit / loss']} labelFormatter={label => `FY ${label}`}/><Bar dataKey={key} radius={[4,4,0,0]} maxBarSize={42} isAnimationActive={false}>{rows.map(r => <Cell key={r.fy} fill={r.filing?.id === 'S1239' ? '#c58b3c' : (r[key] ?? 0) < 0 ? '#bd625d' : '#2f7775'}/>)}</Bar></BarChart></ResponsiveContainer><div className="chart-legend"><span><i className="legend-teal"/> Positive</span><span><i className="legend-red"/> Loss</span><span><i className="legend-amber"/> Unit to verify</span></div></figure>)}</div>
        <div className="table-card"><div className="table-heading"><div><span className="chart-overline">YEAR-BY-YEAR BREAKDOWN</span><h3>Financial record</h3></div><span className="table-note">{totalAccounts} years with accounts · 1 year missing</span></div><div className="table-scroll"><table><thead><tr><th>Financial year</th><th>Revenue</th><th>Profit / loss</th><th>Margin</th><th>Source</th></tr></thead><tbody>{rows.map((r, i) => { const prev = rows[i - 1]?.revenue; return <tr key={r.fy} className={r.filing?.id === 'S1239' ? 'flagged-row' : ''}><td><strong>{r.fy}</strong>{r.filing?.id === 'S1171' && <span className="mini-tag">REVISED</span>}</td>{r.filing ? <><td>{money(r.revenue!)}{prev && <small className={r.revenue! >= prev ? 'positive' : 'negative'}>{r.revenue! >= prev ? '+' : '−'}{Math.abs((r.revenue! / prev - 1) * 100).toLocaleString('en-IN', { maximumFractionDigits: 1 })}% YoY</small>}</td><td className={r.profit! < 0 ? 'negative' : ''}>{money(r.profit!)}</td><td>{r.margin!.toFixed(1)}%</td><td><Src ids={[r.filing.id, ...(r.earlier ? [r.earlier.id] : [])]}/></td></> : <td colSpan={4} className="missing-cell">No accounts filing in the supplied dataset</td>}</tr>})}</tbody></table></div><p className="table-footnote">Growth for FY 2023–24 and FY 2024–25 is affected by the unit reported in S1239. Missing data is not treated as zero.</p></div>
      </section>

      <section className="section-block findings-section" id="findings"><div className="section-heading"><div><span className="eyebrow">03 / WHAT STANDS OUT</span><h2>Questions worth <em>asking.</em></h2></div><p className="section-intro">These are signals in the records, not conclusions. Each one links back to the filing that supports it.</p></div><div className="finding-summary"><div className="finding-count">08</div><div><strong>Observations from the filing history</strong><p>Two items deserve priority verification; the rest add context to the company's story.</p></div><span className="priority-key"><i/> Priority review</span></div>
        <div className="findings-grid">{findings.map(([tag, title, body, ids, tone], i) => <article className={`finding-card tone-${tone}`} key={title}><div className="finding-top"><span className="finding-index">0{i + 1}</span><span className="finding-tag">{tag}</span></div><h3>{title}</h3><p>{body}</p><div className="finding-footer"><span>RELATED FILINGS</span><Src ids={ids}/></div></article>)}</div>
      </section>

      <section className="section-block timeline-section" id="timeline"><div className="section-heading"><div><span className="eyebrow">04 / COMPANY HISTORY</span><h2>The filing <em>timeline.</em></h2></div><p className="section-intro">A chronological view of the records, from incorporation to the latest accounts.</p></div><div className="timeline-note"><span className="note-icon">i</span> Events are ordered by filing date. A filing date may differ from the date an event actually occurred.</div><ol className="timeline">{timeline.map((f, i) => <li key={`${f.id}-${i}`} className="timeline-item"><div className="timeline-date">{date(f.filed)}</div><div className="timeline-marker"><span/></div><article className="timeline-entry"><div className="timeline-entry-head"><strong>{f.form}</strong><Src ids={[f.id]}/></div><p>{describe(f)}</p></article></li>)}</ol></section>

      <section className="section-block method-section" id="method"><div className="section-heading"><div><span className="eyebrow">05 / TRANSPARENCY</span><h2>How to read <em>this story.</em></h2></div><p className="section-intro">The rules behind the numbers, and the limits of what this dataset can tell us.</p></div><div className="method-grid"><article className="method-card"><span className="method-number">01</span><h3>One common scale</h3><p>Accounts are filed in rupees, lakhs or crores. Figures are converted to lakhs before comparison. One crore equals 100 lakh.</p></article><article className="method-card"><span className="method-number">02</span><h3>Revisions take precedence</h3><p>A filing marked “Revised” is used in the main financial series. The earlier filing remains available through its source reference.</p></article><article className="method-card"><span className="method-number">03</span><h3>Gaps stay visible</h3><p>Missing financial years remain missing. No figures are estimated, interpolated or silently replaced.</p></article><article className="method-card"><span className="method-number">04</span><h3>Sources stay accessible</h3><p>Select any filing ID to inspect its original record. The supplied source file is not modified.</p></article></div><div className="caveat"><span className="caveat-mark">!</span><div><strong>Important context</strong><p>The dataset states that the company and every figure are made up. The filings do not provide enough information to infer cash flow, assets, liabilities, business causes or the purpose of funding. The observations here should be treated as prompts for verification, not evidence of wrongdoing.</p></div></div></section>
    </main>
    <footer className="footer"><div className="footer-inner"><div className="footer-brand"><span className="brand-mark">F</span><div><strong>FILESURE</strong><small>A COMPANY'S STORY</small></div></div><p>Built to make company filings easier to understand.<br/>Every insight should lead back to its source.</p><span className="footer-end">END OF REPORT · 2025</span></div></footer>

    <FinancialChat filings={data.filings} />

    {open && <div className="modal-backdrop" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setOpen('') }}><section className="source-modal" role="dialog" aria-modal="true" aria-labelledby="source-title"><div className="modal-head"><div><span className="eyebrow">SOURCE RECORD</span><h2 id="source-title">{currentFiling ? `${currentFiling.id} · ${currentFiling.form}` : 'Filing not found'}</h2></div><button className="modal-close" onClick={() => setOpen('')} aria-label="Close source record">×</button></div>{currentFiling ? <><div className="modal-meta"><span>RECORD {data.filings.indexOf(currentFiling) + 1} OF {data.filings.length}</span><span>FILED {date(currentFiling.filed)}</span></div><pre className="json-view">{JSON.stringify(currentFiling, null, 2)}</pre></> : <p>This filing ID could not be found in the supplied dataset.</p>}<button className="modal-done" onClick={() => setOpen('')}>Close record</button></section></div>}
  </div>
}

export default App
