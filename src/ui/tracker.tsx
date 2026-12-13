// The real tracker of a plan (wird, hifz, review, tadabbur): today's portion by surah, from where she stopped,
// with done / done late / partly / not done / lapse; past days she didn't update are asked about, never skipped.
import { useState } from 'react'
import { addDays, diffDays } from '../lib/dates'
import { changePace, type Mushaf } from '../lib/quran'
import { advice, dayStrip, pendingDays, portion, stats, type DayStatus } from '../lib/tracker'
import type { Row } from '../lib/tables'
import { Btn, Modal, fmtDate, useApp } from './core'
import { TodaySteps } from './qplan'

const ST_ICON: Record<string, string> = { done: '✅', late: '⏰', part: '◐', missed: '✖', lapse: '🌧️', none: '·', rest: '–', before: '' }

/** «سورة النبأ ١–١٠ · سورة النازعات ١–٥» */
export function bySurah(m: Mushaf, seq: number[], a: number, b: number) {
  const out: { s: number; from: number; to: number; whole: boolean }[] = []
  for (let i = a; i < b; i++) {
    const k = m.keyOf(seq[i]), last = out[out.length - 1]
    if (last && last.s === k.surah && k.ayah === last.to + 1) last.to = k.ayah
    else out.push({ s: k.surah, from: k.ayah, to: k.ayah, whole: false })
  }
  for (const x of out) x.whole = x.from === 1 && x.to === m.surah(x.s).ayah_count
  return out
}

export function PlanTracker({ plan, s, date, compact = false }: { plan: Row; s: any; date: string; compact?: boolean }) {
  const { t, store, today, lang, toast } = useApp()
  const m: Mushaf = s.m
  const [partOpen, setPartOpen] = useState(false)
  const [pastFor, setPastFor] = useState<string | null>(null)
  const log: Record<string, DayStatus> = plan.daylog || {}
  const p = portion(m, s.seq, plan, s.progress, date)
  const todayRows = s.progress.filter((r: Row) => r.tracker && r.log_date === date && !r.deleted_at && !r.review_page)
  const st = log[date]
  const pend = date === today ? pendingDays(plan, today) : []
  const verb = plan.track === 'hifz' ? 'tk_v_hifz' : plan.track === 'review' ? 'tk_v_review' : plan.track === 'tadabbur' ? 'tk_v_tadabbur' : 'tk_v_wird'

  const setDay = (d: string, v: DayStatus | null, extra: Record<string, any> = {}) => {
    const next = { ...log }; if (v) next[d] = v; else delete next[d]
    return store.save('quran_plans', { id: plan.id, daylog: next, ...extra })
  }
  const complete = (d: string, kind: 'done' | 'late', upto?: number) => {
    const pp = portion(m, s.seq, plan, s.progress, d)
    const end = upto ?? pp.to
    if (end > pp.from) store.save('quran_progress', { plan_id: plan.id, log_date: d, from_index: pp.from, to_index: end, tracker: true, status: kind, at: new Date().toISOString(), listener: plan.means?.listener || 'l_alone', methods: plan.steps?.date === d ? plan.steps.done : [] })
    setDay(d, upto != null && upto < pp.to ? 'part' : kind)
    toast(kind === 'late' ? '⏰ ' + t('tk_saved_late') : '✅ ' + t('tk_saved'))
  }
  const undo = () => { for (const r of todayRows) store.remove('quran_progress', r.id); setDay(date, null) }
  const startLapse = () => { setDay(date, 'lapse', { lapse_from: date }); toast('🌧️ ' + t('tk_lapse_toast')) }
  const endLapse = () => store.save('quran_plans', { id: plan.id, lapse_from: null, lapses: [...(plan.lapses || []), { from: plan.lapse_from, to: addDays(date, -1) }] })
  const resize = (factor: number) => {
    const unit = { type: 'ayah' as const, n: Math.max(1, Math.round(Math.max(1, p.size) * factor)) }
    const cfg = { direction: plan.direction, range: plan.range, practice_days: plan.practice_days, start_date: plan.start_date, segments: plan.segments }
    store.save('quran_plans', { id: plan.id, segments: changePace(m, s.seq, cfg as any, s.progress, today, { unit }).config.segments })
    toast('✓ ' + t('tk_resized', { n: unit.n }))
  }

  if (p.finished) return <div className="tracker done-all"><p>🏆 {t('plan_finished')}</p></div>

  // a lapse is a pause without guilt: the portion waits
  if (plan.lapse_from) return <div className="tracker lapse">
    <p>🌧️ <b>{t('tk_in_lapse', { n: Math.max(1, diffDays(plan.lapse_from, today) + 1) })}</b></p>
    <p className="small muted">{t('tk_lapse_body')}</p>
    <p className="small">📍 {t('tk_waiting')}: <b>{portionText(m, s.seq, p.from, p.to, t)}</b></p>
    <Btn kind="primary" onClick={endLapse}>🌱 {t('tk_back')}</Btn>
  </div>

  const ds = st && st !== 'missed' && st !== 'lapse' ? todayRows : []
  return <div className="tracker">
    {pend.length > 0 && <div className="tk-pending"><small>📝 {t('tk_pending')}</small>
      <div className="chips">{pend.map(d => <button key={d} className="chip" onClick={() => setPastFor(d)}>{fmtDate(d, lang, { weekday: 'short', day: 'numeric' })}</button>)}</div></div>}

    {ds.length ? <div className="tk-today ok">
      <p>{ST_ICON[st!]} <b>{t('tk_did_' + st)}</b></p>
      {ds.map((r: Row) => <p key={r.id} className="small">{portionText(m, s.seq, r.from_index, r.to_index, t)}</p>)}
      <button className="link small" onClick={undo}>↩ {t('tk_undo')}</button>
    </div> : <div className={`tk-today ${st === 'missed' ? 'missed' : ''}`}>
      <small className="muted">{t(p.restDay ? 'tk_rest_day' : 'tk_today_' + (plan.track || 'wird'))}</small>
      <div className="tk-portion">{bySurah(m, s.seq, p.from, p.to).map(x => <div key={x.s + '-' + x.from} className="tk-surah">
        <b>{t('surah')} {m.surah(x.s).name_ar}</b>
        <span>{x.whole ? t('tk_whole') : x.from === x.to ? `${t('ayah')} ${x.from}` : t('tk_ayahs', { a: x.from, b: x.to })}</span>
      </div>)}</div>
      <small className="muted">{t('tk_size', { n: p.size })} · {t(verb)}</small>
      {!compact && <TodaySteps plan={plan} s={s} date={date} />}
      {st === 'missed' && <p className="small warn">✖ {t('tk_marked_missed')} <button className="link small" onClick={() => setDay(date, null)}>↩</button></p>}
      <div className="tr-btns">
        <button className="ok" onClick={() => complete(date, date < today ? 'late' : 'done')}>✅ {t('tk_done')}</button>
        <button onClick={() => complete(date, 'late')}>⏰ {t('tk_late')}</button>
        <button onClick={() => setPartOpen(true)}>◐ {t('tk_part')}</button>
        {st !== 'missed' && <button className="no" onClick={() => setDay(date, 'missed')}>✖ {t('tk_missed')}</button>}
        <button className="lapse" onClick={startLapse}>🌧️ {t('tk_lapse')}</button>
      </div>
    </div>}

    {!compact && <Strip plan={plan} />}
    {!compact && <Advice plan={plan} onResize={resize} />}
    {partOpen && <PartPicker m={m} seq={s.seq} from={p.from} to={p.to} onClose={() => setPartOpen(false)} onPick={k => { complete(date, date < today ? 'late' : 'done', k); setPartOpen(false) }} />}
    {pastFor && <Modal title={fmtDate(pastFor, lang, { weekday: 'long', day: 'numeric', month: 'long' })} onClose={() => setPastFor(null)}><div className="form">
      <p className="small">{t('tk_past_q')}</p>
      <p className="small muted">{portionText(m, s.seq, portion(m, s.seq, plan, s.progress, pastFor).from, portion(m, s.seq, plan, s.progress, pastFor).to, t)}</p>
      <div className="tr-btns">
        <button className="ok" onClick={() => { complete(pastFor, 'done'); setPastFor(null) }}>✅ {t('tk_done_that_day')}</button>
        <button onClick={() => { setDay(pastFor, 'missed'); setPastFor(null) }}>✖ {t('tk_missed')}</button>
        <button className="lapse" onClick={() => { setDay(pastFor, 'lapse'); setPastFor(null) }}>🌧️ {t('tk_lapse')}</button>
      </div>
    </div></Modal>}
  </div>
}

function portionText(m: Mushaf, seq: number[], a: number, b: number, t: (k: string, v?: any) => string) {
  return bySurah(m, seq, a, b).map(x => `${m.surah(x.s).name_ar} ${x.whole ? '' : x.from === x.to ? x.from : x.from + '–' + x.to}`.trim()).join(' · ') || t('tk_nothing')
}

function PartPicker({ m, seq, from, to, onPick, onClose }: { m: Mushaf; seq: number[]; from: number; to: number; onPick: (end: number) => void; onClose: () => void }) {
  const { t } = useApp()
  const [k, setK] = useState(Math.max(from, Math.floor((from + to) / 2)))
  return <Modal title={'◐ ' + t('tk_part')} onClose={onClose}><div className="form">
    <p className="small">{t('tk_part_q')}</p>
    <select value={k} onChange={e => setK(Number(e.target.value))}>{Array.from({ length: to - from }, (_, i) => from + i).map(i => { const x = m.keyOf(seq[i]); return <option key={i} value={i}>{m.surah(x.surah).name_ar} {x.ayah}</option> })}</select>
    <p className="muted small">{t('tk_part_hint')}</p>
    <div className="row end"><Btn onClick={onClose}>{t('cancel')}</Btn><Btn kind="primary" onClick={() => onPick(k + 1)}>{t('save')}</Btn></div>
  </div></Modal>
}

function Strip({ plan }: { plan: Row }) {
  const { t, today, lang } = useApp()
  const strip = dayStrip(plan, today, 14)
  const st = stats(plan, today)
  return <div className="tk-strip">
    <div className="tk-dots">{strip.map(x => <span key={x.date} className={`dot d-${x.st}`} title={fmtDate(x.date, lang, { weekday: 'short', day: 'numeric' }) + ' · ' + t('tks_' + x.st)}>{x.st === 'done' || x.st === 'late' || x.st === 'part' || x.st === 'missed' || x.st === 'lapse' ? ST_ICON[x.st] : ''}</span>)}</div>
    <p className="small muted">🔥 {t('tk_streak', { n: st.streak })} · ✅ {st.done + st.late} · ✖ {st.missed}{st.none ? ' · ' + t('tk_not_updated', { n: st.none }) : ''} <small>({t('tk_30')})</small></p>
  </div>
}
function Advice({ plan, onResize }: { plan: Row; onResize: (f: number) => void }) {
  const { t, today } = useApp()
  const a = advice(plan, today)
  if (!a) return null
  return <div className={`tk-advice a-${a}`}>
    <p className="small">{a === 'lighter' ? '🤍 ' + t('tk_adv_lighter') : a === 'more' ? '🌟 ' + t('tk_adv_more') : '👏 ' + t('tk_adv_steady')}</p>
    {a === 'lighter' && <Btn onClick={() => onResize(0.5)}>{t('tk_halve')}</Btn>}
    {a === 'more' && <Btn onClick={() => onResize(1.5)}>{t('tk_increase')}</Btn>}
  </div>
}
