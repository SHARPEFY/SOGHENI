// «روتيناتي»: routines with a face and a purpose — name, colour, why, when (after a prayer or an hour), which days,
// ordered steps with minutes, a guided step-by-step mode with a timer, a log per day, streaks, and a link to a goal.
// Routines due today also appear on the Today page.
import { useEffect, useState } from 'react'
import { addDays, weekday } from '../lib/dates'
import type { Row } from '../lib/tables'
import { Btn, Card, Chips, Field, Modal, useApp, useRows } from './core'
import { useRecs, useSaveRec } from './records'
import { SLOTS } from './qplan'

export interface Step { icon: string; title: string; min: number }
const COLORS = ['#b08fc7', '#8fb39a', '#e0a96d', '#7fa7d8', '#d98fa6', '#9a8f7f']
const WD = ['6', '0', '1', '2', '3', '4', '5'] as const

export const ROUTINE_TEMPLATES: { k: string; icon: string; color: string; slot: string; steps: [string, string, number][] }[] = [
  { k: 'morning', icon: '🌅', color: COLORS[2], slot: 'fajr', steps: [['💧', 'rt_s_water', 1], ['📿', 'rt_s_adhkar_m', 10], ['📗', 'rt_s_wird', 10], ['🧘‍♀️', 'rt_s_stretch', 5], ['🥣', 'rt_s_breakfast', 15], ['🗒️', 'rt_s_plan_day', 5]] },
  { k: 'evening', icon: '🌙', color: COLORS[0], slot: 'isha', steps: [['📿', 'rt_s_adhkar_e', 10], ['🧴', 'rt_s_skin_night', 10], ['👗', 'rt_s_prep_tomorrow', 10], ['📖', 'rt_s_read', 15], ['🤲', 'rt_s_adhkar_sleep', 5], ['📵', 'rt_s_no_screen', 1]] },
  { k: 'skin', icon: '🧴', color: COLORS[4], slot: 'night', steps: [['🫧', 'rt_s_cleanse', 2], ['💦', 'rt_s_toner', 1], ['✨', 'rt_s_serum', 1], ['🧴', 'rt_s_moisturize', 2], ['☀️', 'rt_s_spf', 1]] },
  { k: 'fajr', icon: '🕌', color: COLORS[3], slot: 'fajr', steps: [['🕌', 'rt_s_sunnah_fajr', 5], ['📿', 'rt_s_adhkar_m', 10], ['📗', 'rt_s_hifz', 15], ['🚶‍♀️', 'rt_s_walk', 15]] },
  { k: 'focus', icon: '🎯', color: COLORS[1], slot: 'dhuhr', steps: [['📵', 'rt_s_phone_away', 1], ['🗒️', 'rt_s_one_task', 2], ['⏳', 'rt_s_deep', 25], ['☕', 'rt_s_break', 5]] },
  { k: 'self', icon: '🌸', color: COLORS[4], slot: 'asr', steps: [['🛁', 'rt_s_bath', 20], ['💆‍♀️', 'rt_s_hair', 15], ['💅', 'rt_s_nails', 15], ['🍵', 'rt_s_tea', 10], ['✍️', 'rt_s_journal', 10]] },
]

const isDue = (r: Row, d: string) => !(r.days || []).length || (r.days as number[]).includes(weekday(d))
const doneSteps = (r: Row, d: string): number[] => r.logs?.[d]?.done || []
export function routineStreak(r: Row, today: string) {
  let n = 0
  for (let d = today, i = 0; i < 400; i++, d = addDays(d, -1)) {
    if (!isDue(r, d)) continue
    if (r.logs?.[d]?.finished) n++
    else if (d === today) continue
    else break
  }
  return n
}

export function RoutinesScreen({ domain = 'health' }: { domain?: string }) {
  const { t, nav, today } = useApp()
  const list = useRecs('rtn', r => !r.deleted_at && r.status !== 'archived')
  const [edit, setEdit] = useState<Row | 'new' | null>(null)
  const [run, setRun] = useState<Row | null>(null)
  const [tpl, setTpl] = useState(false)
  const d = nav.date > today ? today : nav.date
  const due = list.filter(r => isDue(r, d)), other = list.filter(r => !isDue(r, d))
  return <div>
    <div className="row"><Btn kind="primary" onClick={() => setEdit('new')}>＋ {t('rt_new')}</Btn><Btn onClick={() => setTpl(true)}>✨ {t('rt_templates')}</Btn></div>
    {!list.length && <Card className="rt-intro"><p>🌿 <b>{t('rt_intro_t')}</b></p><p className="small muted">{t('rt_intro')}</p></Card>}
    <div className="rt-grid">{due.map(r => <RoutineCard key={r.id} r={r} d={d} onRun={() => setRun(r)} onEdit={() => setEdit(r)} />)}</div>
    {other.length > 0 && <><h4 className="month-head">{t('rt_not_today')}</h4><div className="rt-grid dim">{other.map(r => <RoutineCard key={r.id} r={r} d={d} onRun={() => setRun(r)} onEdit={() => setEdit(r)} />)}</div></>}
    {tpl && <Modal title={'✨ ' + t('rt_templates')} onClose={() => setTpl(false)}><div className="tpl-row wrap">{ROUTINE_TEMPLATES.map(x => <button key={x.k} className="tpl" style={{ borderColor: x.color }} onClick={() => { setTpl(false); setEdit({ id: '', title: t('rtt_' + x.k), icon: x.icon, color: x.color, slot: x.slot, why: t('rtt_' + x.k + '_why'), steps: x.steps.map(([i, k, mn]) => ({ icon: i, title: t(k), min: mn })), days: [], domain } as any) }}><span>{x.icon}</span><b>{t('rtt_' + x.k)}</b><small className="muted">{x.steps.length} {t('rt_steps')} · {x.steps.reduce((a, s) => a + s[2], 0)} {t('min')}</small></button>)}</div></Modal>}
    {edit && <RoutineForm r={edit === 'new' ? null : edit} domain={domain} onClose={() => setEdit(null)} />}
    {run && <RoutineRun r={list.find(x => x.id === run.id) || run} d={d} onClose={() => setRun(null)} />}
  </div>
}

export function RoutineCard({ r, d, onRun, onEdit }: { r: Row; d: string; onRun: () => void; onEdit?: () => void }) {
  const { t, today, lang } = useApp()
  const steps: Step[] = r.steps || []
  const done = doneSteps(r, d), fin = r.logs?.[d]?.finished
  const pct = Math.round((done.length / Math.max(1, steps.length)) * 100)
  const mins = steps.reduce((a, s) => a + (Number(s.min) || 0), 0)
  const streak = routineStreak(r, today)
  const last14 = Array.from({ length: 14 }, (_, i) => addDays(today, i - 13))
  return <div className={`rt-card ${fin ? 'fin' : ''}`} style={{ ['--rc' as any]: r.color || COLORS[0] }}>
    <div className="rt-top">
      <span className="rt-icon">{r.icon || '🌿'}</span>
      <div className="rt-name"><b>{r.title}</b><small>{r.slot ? (r.slot === 'time' ? r.time : t('slot_' + r.slot)) + ' · ' : ''}{mins} {t('min')} · {steps.length} {t('rt_steps')}</small></div>
      {onEdit && <button className="link" onClick={onEdit} aria-label={t('edit')}>✎</button>}
    </div>
    {r.why && <p className="rt-why">🎯 {r.why}</p>}
    <div className="rt-bar"><i style={{ width: pct + '%' }} /></div>
    <div className="rt-foot">
      <small>{fin ? '🏆 ' + t('rt_finished') : done.length ? t('rt_progress', { a: done.length, b: steps.length }) : t('rt_not_started')}{streak > 1 ? ' · 🔥 ' + t('rt_streak', { n: streak }) : ''}</small>
      <Btn kind={fin ? 'ghost' : 'primary'} onClick={onRun}>{fin ? '↻' : done.length ? '▶ ' + t('rt_continue') : '▶ ' + t('rt_start')}</Btn>
    </div>
    <div className="rt-dots">{last14.map(x => <i key={x} title={new Date(x + 'T12:00:00').toLocaleDateString(lang)} className={!isDue(r, x) ? 'off' : r.logs?.[x]?.finished ? 'on' : (r.logs?.[x]?.done || []).length ? 'half' : ''} />)}</div>
  </div>
}

/** Guided mode: one step at a time, its own timer, then the next; the day is logged as she goes. */
function RoutineRun({ r, d, onClose }: { r: Row; d: string; onClose: () => void }) {
  const { t, toast } = useApp()
  const save = useSaveRec()
  const steps: Step[] = r.steps || []
  const done = doneSteps(r, d)
  const [i, setI] = useState(() => Math.max(0, steps.findIndex((_, k) => !done.includes(k))))
  const [left, setLeft] = useState((Number(steps[i]?.min) || 1) * 60)
  const [running, setRunning] = useState(false)
  useEffect(() => { setLeft((Number(steps[i]?.min) || 1) * 60); setRunning(false) }, [i])
  useEffect(() => { if (!running) return; const id = setInterval(() => setLeft(s => { if (s <= 1) { setRunning(false); try { navigator.vibrate?.(200) } catch { /* no vibration */ } return 0 } return s - 1 }), 1000); return () => clearInterval(id) }, [running])
  const log = (nd: number[], finished = false) => save('rtn', { ...r, logs: { ...(r.logs || {}), [d]: { done: nd, finished, at: new Date().toISOString() } } })
  const mark = () => {
    const nd = [...new Set([...done, i])]
    const fin = nd.length >= steps.length
    log(nd, fin)
    if (fin) { toast('🏆 ' + t('rt_done_toast')); onClose(); return }
    const nx = steps.findIndex((_, k) => !nd.includes(k) && k > i); setI(nx >= 0 ? nx : steps.findIndex((_, k) => !nd.includes(k)))
  }
  const s = steps[i]
  if (!s) return null
  return <Modal title={`${r.icon || '🌿'} ${r.title}`} onClose={onClose}>
    <div className="rt-run" style={{ ['--rc' as any]: r.color || COLORS[0] }}>
      <div className="rt-steps-mini">{steps.map((x, k) => <button key={k} className={`${done.includes(k) ? 'ok' : ''} ${k === i ? 'cur' : ''}`} onClick={() => setI(k)}>{done.includes(k) ? '✓' : x.icon}</button>)}</div>
      <p className="rt-run-icon">{s.icon}</p>
      <h3>{s.title}</h3>
      <p className="rt-timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>
      <div className="row center"><Btn onClick={() => setRunning(!running)}>{running ? '⏸ ' + t('rt_pause') : '⏱ ' + t('rt_timer')}</Btn>
        <Btn kind="primary" onClick={mark}>✓ {t('rt_step_done')}</Btn></div>
      <p className="muted small center">{t('rt_step_n', { a: i + 1, b: steps.length })} · <button className="link small" onClick={() => { const nx = (i + 1) % steps.length; setI(nx) }}>{t('rt_skip')} ›</button></p>
    </div>
  </Modal>
}

function RoutineForm({ r, domain, onClose }: { r: Row | null; domain: string; onClose: () => void }) {
  const { t, store } = useApp()
  const save = useSaveRec()
  const goals = useRows('paths', p => ['goal', 'plan', 'doing'].includes(p.stage) && !p.deleted_at)
  const [f, setF] = useState<any>({ title: '', icon: '🌿', color: COLORS[0], why: '', slot: undefined, time: '', days: [], steps: [{ icon: '•', title: '', min: 5 }], goal_id: null, domain, ...(r || {}) })
  const set = (p: any) => setF({ ...f, ...p })
  const steps: Step[] = f.steps
  const setStep = (k: number, p: Partial<Step>) => set({ steps: steps.map((s, j) => j === k ? { ...s, ...p } : s) })
  const move = (k: number, dir: number) => { const n = [...steps]; const j = k + dir; if (j < 0 || j >= n.length) return; [n[k], n[j]] = [n[j], n[k]]; set({ steps: n }) }
  const ok = f.title.trim() && steps.some(s => s.title.trim())
  return <Modal title={(r?.id ? '✎ ' : '＋ ') + t('rt_routine')} onClose={onClose} wide><div className="form">
    <div className="row"><input className="num" value={f.icon} onChange={e => set({ icon: e.target.value })} aria-label="icon" /><input value={f.title} onChange={e => set({ title: e.target.value })} placeholder={t('rt_name_ph')} /></div>
    <div className="rt-colors">{COLORS.map(c => <button key={c} type="button" style={{ background: c }} className={f.color === c ? 'on' : ''} onClick={() => set({ color: c })} />)}</div>
    <Field label={'🎯 ' + t('rt_why')}><input value={f.why} onChange={e => set({ why: e.target.value })} placeholder={t('rt_why_ph')} /></Field>
    <Field label={'⏰ ' + t('gm_when')}><div className="chips">{SLOTS.map(sl => <button key={sl} type="button" className={`chip ${f.slot === sl ? 'on' : ''}`} onClick={() => set({ slot: f.slot === sl ? undefined : sl })}>{t('slot_' + sl)}</button>)}</div>
      {f.slot === 'time' && <input type="time" value={f.time} onChange={e => set({ time: e.target.value })} />}</Field>
    <Field label={'📅 ' + t('rt_days')}><Chips multi options={WD} value={(f.days || []).map(String) as any} onChange={(v: string[]) => set({ days: v.map(Number) })} render={o => t('wd_' + o)} /><small className="muted">{t('rt_days_hint')}</small></Field>
    <h4 className="pf-h">🪜 {t('rt_steps_t')}</h4>
    {steps.map((s, k) => <div key={k} className="rt-step-edit">
      <input className="num" value={s.icon} onChange={e => setStep(k, { icon: e.target.value })} />
      <input value={s.title} onChange={e => setStep(k, { title: e.target.value })} placeholder={t('rt_step_ph')} />
      <input type="number" className="num" min={1} max={180} value={s.min} onChange={e => setStep(k, { min: Number(e.target.value) || 1 })} /><small>{t('min')}</small>
      <button type="button" className="link" onClick={() => move(k, -1)}>↑</button><button type="button" className="link" onClick={() => move(k, 1)}>↓</button>
      <button type="button" className="link" onClick={() => set({ steps: steps.filter((_, j) => j !== k) })}>✕</button>
    </div>)}
    <Btn onClick={() => set({ steps: [...steps, { icon: '•', title: '', min: 5 }] })}>＋ {t('rt_add_step')}</Btn>
    <p className="small muted">{t('rt_total', { n: steps.reduce((a, s) => a + (Number(s.min) || 0), 0) })}</p>
    {goals.length > 0 && <Field label={'🕸️ ' + t('rt_goal')}><select value={f.goal_id || ''} onChange={e => set({ goal_id: e.target.value || null })}><option value="">—</option>{goals.map(g => <option key={g.id} value={g.id}>{g.icon || '🎯'} {g.title}</option>)}</select></Field>}
    <div className="row end">
      {r?.id && <Btn kind="danger" onClick={() => { if (confirm(t('confirm_delete'))) { store.remove('items', r.id); onClose() } }}>🗑️</Btn>}
      <Btn onClick={onClose}>{t('cancel')}</Btn>
      <Btn kind="primary" disabled={!ok} onClick={() => { const { id, ...rest } = f; save('rtn', { ...(id ? { id } : {}), ...rest, steps: steps.filter(s => s.title.trim()) }); onClose() }}>{t('save')}</Btn>
    </div>
  </div></Modal>
}

/** Today page: the routines of the day, each with its progress and a start button. */
export function RoutinesToday({ date }: { date: string }) {
  const { t, go, today } = useApp()
  const list = useRecs('rtn', r => !r.deleted_at && r.status !== 'archived')
  const [run, setRun] = useState<Row | null>(null)
  const d = date > today ? today : date
  const due = list.filter(r => isDue(r, d))
  if (!due.length) return null
  return <Card title={t('rt_today')} icon="🌿" action={<Btn kind="ghost" onClick={() => go({ domain: 'health', sub: 'routine' })}>›</Btn>}>
    <div className="rt-today">{due.map(r => { const steps: Step[] = r.steps || []; const dn = doneSteps(r, d).length; const fin = r.logs?.[d]?.finished
      return <button key={r.id} className={`rt-pill ${fin ? 'fin' : ''}`} style={{ ['--rc' as any]: r.color || COLORS[0] }} onClick={() => setRun(r)}>
        <span>{fin ? '🏆' : r.icon}</span><b>{r.title}</b><small>{fin ? t('rt_finished') : `${dn}/${steps.length}`}</small></button> })}</div>
    {run && <RoutineRun r={list.find(x => x.id === run.id) || run} d={d} onClose={() => setRun(null)} />}
  </Card>
}
