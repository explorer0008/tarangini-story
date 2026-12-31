export type Filing = { id: string; form: string; filed: string; financial_year: string | null; unit?: 'rupees'|'lakhs'|'crores'; revenue?: number; profit?: number; note?: string; [k: string]: unknown }
export type Data = { note: string; company: string; filings: Filing[] }
const TO_LAKH = { rupees: 1e-5, lakhs: 1, crores: 100 }
export const isoDate = (s: string) => s.includes('/') ? s.split('/').reverse().join('-') : s
export const date = (s: string) => new Date(isoDate(s)).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
export const money = (lakh: number) => {
  const a = Math.abs(lakh), sign = lakh < 0 ? '−' : ''
  return a >= 100 ? `${sign}₹${(a / 100).toFixed(2)} cr` : `${sign}₹${a.toFixed(2)} L`
}
export type Year = { fy: string; filing?: Filing; earlier?: Filing; revenue: number|null; profit: number|null; margin: number|null }

/** One row per financial year. "Revised" wins, repeats of one ID count once, gaps stay null. */
export function years(filings: Filing[], readAsCrores: boolean): Year[] {
  const accounts = filings.filter(f => f.form === 'Accounts')
  const starts = accounts.map(f => Number(f.financial_year!.slice(0, 4)))
  const out: Year[] = []
  for (let y = Math.min(...starts); y <= Math.max(...starts); y++) {
    const fy = `${y}-${String(y + 1).slice(2)}`
    const all = accounts.filter(f => f.financial_year === fy)
    const filing = all.find(f => f.note === 'Revised') ?? all[0]
    if (!filing) { out.push({ fy, revenue: null, profit: null, margin: null }); continue }
    const k = TO_LAKH[readAsCrores && filing.id === 'S1239' ? 'crores' : filing.unit!]
    out.push({ fy, filing, earlier: all.find(f => f.id !== filing.id), revenue: filing.revenue! * k, profit: filing.profit! * k, margin: filing.profit! / filing.revenue! * 100 })
  }
  return out
}
