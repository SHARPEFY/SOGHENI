// «متابعتي» — planner + tracker dashboard: the week as a planner spread, rings, charts and heatmaps,
// all drawn in SVG from the user's own records (nothing estimated), with gentle draw-in animations.
import { useMemo, useState } from 'react'
import { completionRate, sumStats, trackerStats } from '../lib/agenda'
import { addDays, monthKey, weekDays } from '../lib/dates'
import { FEELINGS } from '../content/library'
import { Card, fmtMoney, useApp, useRows } from './core'
import { useMoney } from './money'

const FARD = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']
const C = { bordeaux: '#8C1D40', mauve: '#B784A7', fuchsia: '#F15BB5', rose: '#F4C6D6', beige: '#E9CBA7', moka: '#A0614A', caramel: '#C98F6B', prune: '#4A1D3F', clair: '#FFB3D9' }
const PIE = [C.bordeaux, C.fuchsia, C.caramel, C.mauve, C.moka, C.beige, C.clair, C.prune]
const pct = (a: number, b: number) => (b > 0 ? Math.min(1, a / b) : null)

export function Insights() {
  const { t, lang, nav, today, go, profile } = useApp()
  const [span, setSpan] = useState<7 | 30 | 90>(7)
  const end = nav.date > today ? today : nav.date
  const days = useMemo(() => Array.from({ length: span }, (_, i) => addDays(end, i - span + 1)), [end, span])
  const items = useRows('items'); const events = useRows('item_events')
  const prayers = useRows('prayer_logs'); const moods = useRows('moods'); const health = useRows('health_logs')
  const qprog = useRows('quran_progress')
  const goal = profile.water_goal || 8
  const loc = lang === 'ar' ? 'ar-DZ-u-nu-latn' : lang === 'en' ? 'en-GB' : 'fr-FR'
  const dlabel = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d + 'T12:00:00').toLocaleDateString(loc, o)

  const per = useMemo(() => trackerStats(days, items, events), [items, events, days])
  const tot = sumStats(per)
  const pr = (d: string, k: string) => prayers.find(p => p.log_date === d && p.prayer_key === k && !p.deleted_at)?.status
  const prayedDays = days.map(d => FARD.filter(k => ['done', 'late'].includes(pr(d, k) || '')).length)
  const prayerRate = pct(prayedDays.reduce((a, b) => a + b, 0), days.length * 5)
  const water = days.map(d => Number(health.find(h => h.log_date === d && h.kind === 'water')?.value || 0))
  const waterRate = pct(water.reduce((a, b) => a + b, 0), days.length * goal)
  const sleep = days.map(d => { const v = health.find(h => h.log_date === d && h.kind === 'sleep')?.value; return v == null ? null : Number(v) })
  const energy = days.map(d => { const m = moods.find(x => x.log_date === d); return m?.energy ? Number(m.energy) : null })
  const ayahs = days.map(d => qprog.filter(q => q.log_date === d).reduce((a, q) => a + Math.max(0, Number(q.to_index || 0) - Number(q.from_index || 0)), 0))
  const fasts = prayers.filter(p => p.prayer_key === 'fast' && p.status === 'done' && !p.deleted_at)

  // streak: consecutive days (ending today or yesterday) with the 5 prayers done
  const streak = useMemo(() => { let n = 0, d = today; if (FARD.filter(k => ['done', 'late'].includes(pr(d, k) || '')).length < 5) d = addDays(d, -1)
    while (n < 400 && FARD.filter(k => ['done', 'late'].includes(pr(d, k) || '')).length === 5) { n++; d = addDays(d, -1) } return n }, [prayers, today])
  const waterStreak = useMemo(() => { let n = 0, d = today; const v = (x: string) => Number(health.find(h => h.log_date === x && h.kind === 'water')?.value || 0)
    if (v(d) < goal) d = addDays(d, -1); while (n < 400 && v(d) >= goal) { n++; d = addDays(d, -1) } return n }, [health, today, goal])

  const habitRate = useMemo(() => { const ds = Array.from({ length: 91 }, (_, i) => addDays(end, i - 90)); const ps = trackerStats(ds, items, events, i => !!i.recurrence); const o: Record<string, number | null> = {}; ds.forEach(d => { o[d] = completionRate(ps[d]) }); return o }, [items, events, end])
  const small = span === 7
  const labels = days.map(d => small ? dlabel(d, { weekday: 'narrow' }) : String(Number(d.slice(8))))
  return <div className="insights">
    <div className="ins-head">
      <div><p className="gh-date">{dlabel(days[0], { day: 'numeric', month: 'short' })} – {dlabel(end, { day: 'numeric', month: 'short', year: 'numeric' })}</p><h1 className="gh-title">{t('in_title')}</h1></div>
      <div className="seg-g" role="group">{([7, 30, 90] as const).map(n => <button key={n} className={span === n ? 'on' : ''} aria-pressed={span === n} onClick={() => setSpan(n)}>{t('in_span_' + n)}</button>)}</div>
    </div>

    <div className="glass g-card ins-rings">
      <RingStat key={'p' + span} v={prayerRate} color={C.bordeaux} label={t('in_prayers')} />
      <RingStat key={'t' + span} v={completionRate(tot)} color={C.fuchsia} label={t('in_tasks')} />
      <RingStat key={'w' + span} v={waterRate} color={C.caramel} label={t('in_water')} />
    </div>
    <div className="g-grid">
      <Streak n={streak} icon="🕌" label={t('in_streak_prayers')} />
      <Streak n={waterStreak} icon="💧" label={t('in_streak_water')} />
    </div>

    <WeekSpread />

    <Card title={t('in_prayer_map')} icon="🕌">
      <PrayerHeat days={days.slice(-Math.min(span, 31))} pr={pr} t={t} />
      <Legend items={[[C.bordeaux, t('ps_done')], [C.caramel, t('ps_late')], [C.rose, t('ps_missed')], ['rgba(183,132,167,.18)', t('in_not_logged')]]} />
    </Card>

    <Card title={t('in_habits_cal')} icon="🔥">
      <CalHeat end={end} rate={habitRate} />
      <Legend items={[['rgba(183,132,167,.18)', '0%'], ['#F4C6D6', '25%'], [C.mauve, '50%'], [C.fuchsia, '75%'], [C.bordeaux, '100%']]} />
    </Card>

    <Card title={t('in_water_chart')} icon="💧">
      <Bars values={water} labels={labels} goal={goal} color={C.caramel} key={'wb' + span} />
    </Card>

    <Card title={t('in_energy_sleep')} icon="⚡">
      <Lines key={'ln' + span} labels={labels} series={[{ v: energy, max: 5, color: C.fuchsia, name: t('energy') }, { v: sleep, max: 10, color: C.prune, name: t('sleep_hours') }]} />
    </Card>

    <Card title={t('in_quran_chart')} icon="📖">
      <Bars values={ayahs} labels={labels} color={C.bordeaux} key={'qb' + span} unit={t('in_ayahs')} />
    </Card>

    <SpendDonut />

    <Card title={t('in_fasting')} icon="🌙">
      <div className="row around">
        <div className="stat"><b>{fasts.filter(f => days.includes(f.log_date)).length}</b><small>{t('in_fast_period')}</small></div>
        <div className="stat"><b>{fasts.filter(f => f.log_date.slice(0, 4) === today.slice(0, 4)).length}</b><small>{t('in_fast_year')}</small></div>
      </div>
    </Card>
    <p className="center"><button className="link small" onClick={() => go({ view: 'tracker' })}>{t('in_details')} ↓</button></p>
  </div>
}

function RingStat({ v, color, label }: { v: number | null; color: string; label: string }) {
  const r = 34, c = 2 * Math.PI * r
  return <div className="ring-stat">
    <svg width="86" height="86" viewBox="0 0 86 86" role="img" aria-label={`${label} ${v == null ? '—' : Math.round(v * 100) + '%'}`}>
      <circle cx="43" cy="43" r={r} fill="none" stroke="rgba(183,132,167,.25)" strokeWidth="9" />
      <circle className="draw-ring" cx="43" cy="43" r={r} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${c * (v ?? 0)} ${c}`} transform="rotate(-90 43 43)" style={{ ['--c' as any]: c }} />
      <text x="43" y="48" textAnchor="middle" fontSize="17" fontWeight="800" fill="currentColor">{v == null ? '—' : Math.round(v * 100) + '%'}</text>
    </svg>
    <small>{label}</small>
  </div>
}

function Streak({ n, icon, label }: { n: number; icon: string; label: string }) {
  const { t } = useApp()
  return <div className="glass g-tile streak"><span className="st-ic" aria-hidden="true">{icon}</span><b>{n} <small>{t('in_days_u')}</small></b><small>{label}</small></div>
}

function Legend({ items }: { items: [string, string][] }) {
  return <div className="legend">{items.map(([c, l]) => <span key={l}><i style={{ background: c }} />{l}</span>)}</div>
}

/** The current week as a paper-planner spread: one column per day. */
function WeekSpread() {
  const { t, nav, today, go, lang, profile } = useApp()
  const days = weekDays(nav.date, profile.week_start ?? 6)
  const items = useRows('items'); const events = useRows('item_events')
  const prayers = useRows('prayer_logs'); const moods = useRows('moods'); const health = useRows('health_logs')
  const per = useMemo(() => trackerStats(days, items, events), [items, events, days.join()])
  const loc = lang === 'ar' ? 'ar-DZ-u-nu-latn' : lang === 'en' ? 'en-GB' : 'fr-FR'
  return <div className="glass g-card spread">
    <p className="g-card-t">{t('in_week_planner')}</p>
    <div className="sp-cols">{days.map(d => {
      const s = per[d], r = completionRate(s)
      const ps = FARD.map(k => prayers.find(p => p.log_date === d && p.prayer_key === k && !p.deleted_at)?.status || '')
      const w = Number(health.find(h => h.log_date === d && h.kind === 'water')?.value || 0)
      const m = moods.find(x => x.log_date === d); const fe = FEELINGS.find(f => (m?.feelings || [])[0] === f.k)?.e
      const fast = prayers.some(p => p.log_date === d && p.prayer_key === 'fast' && p.status === 'done' && !p.deleted_at)
      return <button key={d} className={`sp-col ${d === today ? 'today' : ''} ${d === nav.date ? 'sel' : ''}`} onClick={() => go({ view: 'day', domain: undefined, date: d })}>
        <small>{new Date(d + 'T12:00:00').toLocaleDateString(loc, { weekday: 'short' })}</small>
        <b>{Number(d.slice(8))}</b>
        <span className="sp-pr">{ps.map((st, i) => <i key={i} className={st} />)}</span>
        <span className="sp-bar"><i style={{ height: Math.round((r ?? 0) * 100) + '%' }} /></span>
        <small className="sp-n">{s.done}/{s.planned - s.excused - s.rest - s.cancelled || 0}</small>
        <span className="sp-w">{w ? '💧' + w : '·'}</span>
        <span className="sp-m">{fe || (fast ? '' : '·')}{fast ? '🌙' : ''}</span>
      </button>
    })}</div>
  </div>
}

function PrayerHeat({ days, pr, t }: { days: string[]; pr: (d: string, k: string) => string | undefined; t: (k: string) => string }) {
  const { lang } = useApp(), rtl = lang === 'ar'
  const L = 50, cell = Math.min(18, 250 / days.length), gap = cell > 10 ? 3 : 1.5, W = L + days.length * cell
  const col = (s?: string) => s === 'done' ? C.bordeaux : s === 'late' ? C.caramel : s === 'missed' ? C.rose : s === 'excused' ? C.beige : 'rgba(183,132,167,.18)'
  const cx = (c: number) => rtl ? (days.length - 1 - c) * cell : L + c * cell
  return <svg viewBox={`0 0 ${W} ${FARD.length * (cell + 2) + 4}`} width="100%" className="heat" role="img" aria-label={t('in_prayer_map')} style={{ direction: 'ltr' }}>
    {FARD.map((k, r) => <g key={k}>
      <text x={rtl ? W - 2 : 0} textAnchor={rtl ? 'end' : 'start'} y={r * (cell + 2) + cell * 0.72} fontSize="10" fill="currentColor" opacity=".75">{t('pr_' + k)}</text>
      {days.map((d, c) => <rect key={d} className="pop-in" style={{ animationDelay: (c * 15 + r * 30) + 'ms' }} x={cx(c)} y={r * (cell + 2)} width={cell - gap} height={cell - gap} rx={Math.min(4, cell / 4)} fill={col(pr(d, k))}><title>{d}</title></rect>)}
    </g>)}
  </svg>
}

function CalHeat({ end, rate }: { end: string; rate: Record<string, number | null> }) {
  const rtl = useApp().lang === 'ar'
  const days = Object.keys(rate).sort()
  const first = new Date(days[0] + 'T12:00:00').getDay()
  const col = (v: number | null) => v == null ? 'rgba(183,132,167,.18)' : v >= 0.99 ? C.bordeaux : v >= 0.75 ? C.fuchsia : v >= 0.5 ? C.mauve : v > 0 ? '#F4C6D6' : 'rgba(183,132,167,.18)'
  const cells = days.map((d, i) => ({ d, x: Math.floor((i + first) / 7), y: (i + first) % 7 }))
  const cols = Math.max(...cells.map(c => c.x)) + 1
  return <svg viewBox={`0 0 ${cols * 16} ${7 * 16}`} width="100%" className="heat" role="img" aria-label="habits" style={{ direction: 'ltr' }}>
    {cells.map(c => <rect key={c.d} className="pop-in" style={{ animationDelay: c.x * 25 + 'ms' }} x={(rtl ? cols - 1 - c.x : c.x) * 16} y={c.y * 16} width="13" height="13" rx="3.5" fill={col(rate[c.d])} stroke={c.d === end ? C.prune : 'none'} strokeWidth="1.5"><title>{c.d}: {rate[c.d] == null ? '—' : Math.round((rate[c.d] as number) * 100) + '%'}</title></rect>)}
  </svg>
}

function Bars({ values, labels, goal, color, unit }: { values: number[]; labels: string[]; goal?: number; color: string; unit?: string }) {
  const rtl = useApp().lang === 'ar'
  const max = Math.max(goal || 0, ...values, 1), H = 120, n = values.length, bw = 300 / n
  const total = values.reduce((a, b) => a + b, 0)
  return <div>
    <svg viewBox={`0 0 300 ${H + 18}`} width="100%" className="chart" role="img" aria-label={`${total}`} style={{ direction: 'ltr' }}>
      {[0.25, 0.5, 0.75, 1].map(f => <line key={f} x1="0" x2="300" y1={H - f * H} y2={H - f * H} stroke="currentColor" opacity=".08" />)}
      {values.map((v, i) => <rect key={i} className="grow" style={{ animationDelay: i * (n > 40 ? 6 : 30) + 'ms' }} x={(rtl ? n - 1 - i : i) * bw + bw * 0.18} width={bw * 0.64} y={H - (v / max) * H} height={Math.max(v ? 2 : 0, (v / max) * H)} rx={Math.min(5, bw * 0.3)} fill={goal && v >= goal ? C.bordeaux : color}><title>{v}</title></rect>)}
      {goal ? <><line x1="0" x2="300" y1={H - (goal / max) * H} y2={H - (goal / max) * H} stroke={C.bordeaux} strokeDasharray="4 4" strokeWidth="1.5" /><text x={rtl ? 298 : 2} textAnchor={rtl ? 'end' : 'start'} y={H - (goal / max) * H - 4} fontSize="9" fill={C.bordeaux}>{goal}</text></> : null}
      {n <= 31 && labels.map((l, i) => (n <= 7 || i % 5 === 0) && <text key={i} x={(rtl ? n - 1 - i : i) * bw + bw / 2} y={H + 13} fontSize="9" textAnchor="middle" fill="currentColor" opacity=".6">{l}</text>)}
    </svg>
    <p className="small muted center">Σ {total}{unit ? ' ' + unit : ''} · ⌀ {(total / Math.max(1, n)).toFixed(1)}</p>
  </div>
}

function Lines({ labels, series }: { labels: string[]; series: { v: (number | null)[]; max: number; color: string; name: string }[] }) {
  const { t, lang } = useApp(), rtl = lang === 'ar'
  const H = 110, n = labels.length, x = (i: number) => (n === 1 ? 150 : ((rtl ? n - 1 - i : i) / (n - 1)) * 290 + 5)
  const any = series.some(s => s.v.some(v => v != null))
  return <div>
    <svg viewBox={`0 0 300 ${H + 18}`} width="100%" className="chart" role="img" aria-label={series.map(s => s.name).join(', ')} style={{ direction: 'ltr' }}>
      {[0.25, 0.5, 0.75, 1].map(f => <line key={f} x1="0" x2="300" y1={H - f * H + 4} y2={H - f * H + 4} stroke="currentColor" opacity=".08" />)}
      {series.map(s => {
        const pts = s.v.map((v, i) => v == null ? null : [x(i), H - (Math.min(v, s.max) / s.max) * (H - 8) + 4] as [number, number]).filter(Boolean) as [number, number][]
        if (!pts.length) return null
        const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')
        const area = d + ` L${pts[pts.length - 1][0]} ${H + 4} L${pts[0][0]} ${H + 4}Z`
        return <g key={s.name}>
          <path d={area} fill={s.color} opacity=".12" className="fade-in" />
          <path d={d} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" pathLength={1} className="draw-line" />
          {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="3" fill={s.color} className="pop-in" style={{ animationDelay: 600 + i * 20 + 'ms' }} />)}
        </g>
      })}
      {n <= 31 && labels.map((l, i) => (n <= 7 || i % 5 === 0) && <text key={i} x={x(i)} y={H + 16} fontSize="9" textAnchor="middle" fill="currentColor" opacity=".6">{l}</text>)}
    </svg>
    {!any && <p className="small muted center">{t('in_no_data')}</p>}
    <div className="legend">{series.map(s => <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>)}</div>
  </div>
}

function SpendDonut() {
  const { t, today, lang, go } = useApp()
  const { txs, base } = useMoney()
  const mk = monthKey(today)
  const out = txs.filter(x => String(x.tx_date || '').startsWith(mk) && x.direction === 'out' && (x.currency || base) === base)
  const by: Record<string, number> = {}
  out.forEach(x => { const k = x.category || 'other'; by[k] = (by[k] || 0) + Number(x.amount || 0) })
  const rows = Object.entries(by).sort((a, b) => b[1] - a[1])
  const total = rows.reduce((a, r) => a + r[1], 0)
  const r = 46, c = 2 * Math.PI * r
  let acc = 0
  return <Card title={t('in_spending')} icon="💰">
    {total > 0 ? <div className="donut-wrap">
      <svg width="130" height="130" viewBox="0 0 130 130" role="img" aria-label={t('in_spending')}>
        {rows.map(([k, v], i) => { const len = (v / total) * c; const el = <circle key={k} cx="65" cy="65" r={r} fill="none" stroke={PIE[i % PIE.length]} strokeWidth="18" strokeDasharray={`${Math.max(0, len - 2)} ${c}`} strokeDashoffset={-acc} transform="rotate(-90 65 65)" className="draw-ring" style={{ ['--c' as any]: c }} />; acc += len; return el })}
        <text x="65" y="62" textAnchor="middle" fontSize="11" fill="currentColor" opacity=".7">{t('in_this_month')}</text>
        <text x="65" y="80" textAnchor="middle" fontSize="13" fontWeight="800" fill="currentColor">{fmtMoney(total, base, lang)}</text>
      </svg>
      <ul className="donut-leg">{rows.slice(0, 7).map(([k, v], i) => <li key={k}><i style={{ background: PIE[i % PIE.length] }} />{t('cat_' + k)}<b>{Math.round((v / total) * 100)}%</b></li>)}</ul>
    </div> : <p className="muted small">{t('in_no_spending')} <button className="link" onClick={() => go({ domain: 'budget' })}>{t('gl_money')} ›</button></p>}
  </Card>
}
