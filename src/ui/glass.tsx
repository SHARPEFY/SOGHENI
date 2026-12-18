// «Glass» design layer (design/glass-v1): living background, the new home summary, the worship summary,
// the «More» grid, challenges and travel. Everything here only ADDS on top of the existing screens.
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Btn, Card, Empty, fmtMoney, keyId, useApp, useRows } from './core'
import { CYCLE, rangeText, useExcused, useMushaf, usePlanState, usePrayerTimes } from './worship'
import { useMemoMap } from './quran2'
import { useMoney } from './money'
import { ItemForm, challengeProgress } from './items'
import { pagesOf } from '../lib/hifzmap'
import { describeRange, type Riwaya } from '../lib/quran'
import { ADHKAR } from '../content/adhkar'
import { toHijri, hijriLabel } from '../lib/hijri'
import { monthKey } from '../lib/dates'
import { celebrate, TravelScene, VEHICLES, WaterGlass, type Vehicle } from './motion'
import { forecast, weatherIcon, weatherTip, type Forecast } from '../lib/weather'
import type { Occurrence } from '../lib/agenda'

const FARD5 = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'] as const

/** Blurred colour halos behind every screen (decorative only). */
export function Halos({ variant }: { variant: 'home' | 'worship' }) {
  return <div className={`halos halos-${variant}`} aria-hidden="true"><i /><i /><i /><i /></div>
}

function useNextPrayer(date: string) {
  const { today } = useApp()
  const times = usePrayerTimes(date)
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 30000); return () => clearInterval(i) }, [])
  if (!times || date !== today) return { times, next: null as null | { k: string; at: string; mins: number } }
  const d = new Date(now), cur = d.getHours() * 60 + d.getMinutes()
  for (const k of FARD5) {
    const v = String((times as any)[k] || ''); const [h, mi] = v.split(':').map(Number)
    if (!isNaN(h) && h * 60 + mi > cur) return { times, next: { k, at: v, mins: h * 60 + mi - cur } }
  }
  return { times, next: null }
}

function dateLine(date: string, lang: 'ar' | 'fr' | 'en', offset: number) {
  const loc = lang === 'ar' ? 'ar-DZ-u-nu-latn' : lang === 'en' ? 'en-GB' : 'fr-FR'
  const greg = new Date(date + 'T12:00:00').toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' })
  return `${greg} · ${hijriLabel(toHijri(date, offset), lang, false)}`
}

/* ───────────────────────── «يومي» ───────────────────────── */

export function GlassToday({ d, occ }: { d: string; occ: Occurrence[] }) {
  const { t, lang, profile, go, today } = useApp()
  const logs = useRows('prayer_logs', r => r.log_date === d && (FARD5 as readonly string[]).includes(r.prayer_key) && ['done', 'late'].includes(r.status), [d])
  const { next, times } = useNextPrayer(d)
  const h = new Date().getHours()
  const greet = h < 12 ? 'gl_greet_morning' : 'gl_greet_evening'
  const name = profile.display_name ? (lang === 'ar' ? ' يا ' : ' ') + profile.display_name : ''
  const prayed = logs.length
  const habits = occ.filter(o => o.item.kind === 'habit' || o.item.kind === 'routine')
  const habitsDone = habits.filter(o => o.status === 'done').length
  const allDone = occ.length >= 3 && occ.every(o => o.status === 'done' || o.status === 'cancelled' || o.status === 'excused' || o.status === 'rest')
  useEffect(() => {
    if (!allDone || d !== today) return
    const k = 'sogheni_day_done_' + d
    if (localStorage.getItem(k)) return
    localStorage.setItem(k, '1'); setTimeout(() => celebrate('big'), 500)
  }, [allDone, d, today])
  return <section className="glass-home">
    <div className="gh-head">
      <div>
        <p className="gh-date">{dateLine(d, lang, Number(profile.hijri_offset || 0))}</p>
        <h1 className="gh-title">{d === today ? t(greet) + name : t('gl_day_of')}</h1>
      </div>
      <button className="glass gh-icon" aria-label={t('gl_inbox')} onClick={() => go({ view: 'inbox' })}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg>
      </button>
    </div>
    <div className="gh-periods">
      <DatePick />
      <button className="glass chip-g" onClick={() => go({ view: 'week' })}>{t('nav_week')}</button>
      <button className="glass chip-g" onClick={() => go({ view: 'month' })}>{t('nav_month')}</button>
      <button className="glass chip-g" onClick={() => go({ view: 'year' })}>{t('gl_year')}</button>
      <button className="glass chip-g" onClick={() => go({ view: 'insights', domain: undefined })}>📊 {t('in_title')}</button>
    </div>

    <button className="glass-deep gh-prayer" onClick={() => go({ domain: 'worship', sub: 'prayers' })}>
      <div>
        <p className="gd-soft">{d === today ? t('next_prayer') : t('gl_prayer_times_of_day')}</p>
        {next ? <><p className="gd-big">{t('pr_' + next.k)} <span dir="ltr">{next.at}</span></p>
          <p className="gd-soft">{t('in_time', { h: Math.floor(next.mins / 60), m: next.mins % 60 })}</p></>
          : d !== today && times ? <><p className="gd-big gd-mid">{t('pr_fajr')} <span dir="ltr">{(times as any).fajr}</span> · {t('pr_maghrib')} <span dir="ltr">{(times as any).maghrib}</span></p>
            <p className="gd-soft">{t('pr_dhuhr')} <span dir="ltr">{(times as any).dhuhr}</span> · {t('pr_asr')} <span dir="ltr">{(times as any).asr}</span> · {t('pr_isha')} <span dir="ltr">{(times as any).isha}</span></p></>
          : <p className="gd-big gd-mid">{profile.prayer_location ? t('gl_prayers_done_day') : t('set_prayer_location')}</p>}
      </div>
      <div className="ring-g" style={{ ['--p' as any]: (prayed / 5) * 100 + '%' }}><div><b>{prayed}/5</b><small>{t('gl_prayers')}</small></div></div>
    </button>

    <WeatherCard d={d} />
    <WaterCard d={d} />

    <div className="g-grid">
      <WirdTile d={d} />
      <Tile color="fuchsia" icon={<path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 1-5 1-8z" />} title={t('gl_habits')}
        sub={habits.length ? t('gl_x_of_y_today', { a: habitsDone, b: habits.length }) : t('gl_habits_empty')} pct={habits.length ? habitsDone / habits.length : null}
        onClick={() => go({ domain: 'habits' })} />
      <MoneyTile />
      <GoalsTile />
    </div>
  </section>
}

function WaterCard({ d }: { d: string }) {
  const { t, store, profile } = useApp()
  const id = keyId('health', d, 'water')
  const row = useRows('health_logs', r => r.id === id, [id])[0]
  const v = row?.value || 0, goal = profile.water_goal || 8
  const set = (n: number) => { store.save('health_logs', { id, log_date: d, kind: 'water', value: Math.max(0, n) }); if (n === goal) setTimeout(() => celebrate('small'), 300) }
  return <div className="glass g-card water-card">
    <WaterGlass value={v} goal={goal} onAdd={() => set(v + 1)} label={t('gl_add_glass')} />
    <div className="wc-info">
      <p className="g-card-t">{t('water')}</p>
      <p className="wc-num"><b>{v}</b> / {goal}</p>
      <p className="small muted">{v >= goal ? t('gl_water_done') : t('gl_tap_glass')}</p>
      <div className="wc-cups" aria-hidden="true">{Array.from({ length: goal }, (_, i) => <i key={i} className={i < v ? 'f' : ''} />)}</div>
      {v > 0 && <button className="link small" onClick={() => set(v - 1)}>− {t('gl_remove_glass')}</button>}
    </div>
  </div>
}

function Tile({ color, icon, title, sub, pct, onClick }: { color: string; icon: ReactNode; title: string; sub: string; pct?: number | null; onClick: () => void }) {
  return <button className={`glass g-tile c-${color}`} onClick={onClick}>
    <span className="g-ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg></span>
    <b>{title}</b><small>{sub}</small>
    {pct != null && <span className="g-bar"><i style={{ width: Math.round(Math.min(1, pct) * 100) + '%' }} /></span>}
  </button>
}

function useWirdPlan(riwaya?: Riwaya) {
  const plans = useRows('quran_plans', p => p.status === 'active' && !p.owner_id)
  const pick = (l: any[]) => l.find(p => p.track === 'wird') || l.find(p => p.track !== 'hifz' && p.track !== 'review') || l[0]
  return riwaya ? pick(plans.filter(p => (p.riwaya || 'hafs') === riwaya)) : pick(plans)
}

function WirdTile({ d }: { d: string }) {
  const { t, go } = useApp()
  const plan = useWirdPlan()
  const s = usePlanState(plan, d)
  const portion = s ? Math.max(0, s.tv.requiredTo - s.tv.requiredFrom) : 0
  const done = s ? Math.min(portion, s.tv.doneToday) : 0
  return <Tile color="bordeaux" icon={<><path d="M4 19.5V5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2.5z" /><path d="M8 7h6" /></>} title={t('gl_wird')}
    sub={!plan ? t('gl_wird_empty') : !s ? '…' : portion ? t('gl_ayahs_today', { a: done, b: portion }) : t('gl_no_portion_today')}
    pct={plan && portion ? done / portion : null} onClick={() => go({ domain: 'worship', sub: plan ? 'quran' : 'qplans', id: plan ? 'plan:' + plan.id : undefined })} />
}

function MoneyTile() {
  const { t, go, today, profile, lang } = useApp()
  const { txs, base } = useMoney()
  const mk = monthKey(today)
  const out = txs.filter(x => String(x.tx_date || '').startsWith(mk) && x.direction === 'out' && (x.currency || base) === base).reduce((a, x) => a + Number(x.amount || 0), 0)
  const cap = Object.values((profile.budget || {}) as Record<string, number>).reduce((a, b) => a + Number(b || 0), 0)
  const sub = cap > 0 ? t('gl_budget_left', { p: Math.max(0, Math.round((1 - out / cap) * 100)) }) : out > 0 ? t('gl_spent_month', { a: fmtMoney(out, base, lang) }) : t('gl_money_empty')
  return <Tile color="moka" icon={<><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M16 12h2" /><path d="M3 10h18" /></>} title={t('gl_money')} sub={sub}
    pct={cap > 0 ? Math.max(0, 1 - out / cap) : null} onClick={() => go({ domain: 'budget' })} />
}

function GoalsTile() {
  const { t, go } = useApp()
  const goals = useRows('paths', p => !p.deleted_at && p.stage !== 'done' && (p.stage === 'goal' || p.kind === 'goal' || !!p.criterion))
  return <Tile color="caramel" icon={<><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="0.5" /></>} title={t('gl_goals')}
    sub={goals.length ? t('gl_active_goals', { n: goals.length }) : t('gl_goals_empty')} onClick={() => go({ domain: 'paths', sub: 'goals' })} />
}

/* ───────────────────────── «عبادتي» ───────────────────────── */

export function WorshipGlance({ date }: { date: string }) {
  const { t, lang, profile } = useApp()
  return <section className="glass-worship">
    <div className="gh-head"><div>
      <p className="gh-date">{hijriLabel(toHijri(date, Number(profile.hijri_offset || 0)), lang)}</p>
      <h1 className="gh-title">{t('gl_worship')}</h1>
    </div><DatePick compact /></div>
    <PrayerCircles date={date} />
    <WirdCard date={date} />
    <div className="g-grid">
      <HifzTile />
      <TasbihTile date={date} />
    </div>
    <AdhkarStrip date={date} />
  </section>
}

function PrayerCircles({ date }: { date: string }) {
  const { t, store } = useApp()
  const logs = useRows('prayer_logs', r => r.log_date === date, [date])
  const excused = useExcused(date)
  const { times, next } = useNextPrayer(date)
  const st = (k: string) => logs.find(l => l.prayer_key === k)?.status
  const tap = (k: string) => {
    const nx = CYCLE[(CYCLE.indexOf(st(k) || null) + 1) % CYCLE.length]
    const id = keyId('prayer', date, k)
    if (nx) store.save('prayer_logs', { id, log_date: date, prayer_key: k, status: nx, deleted_at: null }); else store.remove('prayer_logs', id)
    if (nx === 'done') celebrate('stars')
  }
  return <div className="glass g-card">
    <p className="g-card-t">{t('gl_prayers_today')}</p>
    {excused && <p className="small muted">🌙 {t('excuse_active')}</p>}
    <div className="pc-row">{FARD5.map(k => {
      const s = excused ? 'excused' : st(k)
      return <button key={k} className={`pc ${s || ''} ${next?.k === k ? 'is-next' : ''}`} disabled={excused} onClick={() => tap(k)}
        aria-label={`${t('pr_' + k)}${s ? ' — ' + t('ps_' + s) : ''}`}>
        <span className="pc-dot">{s === 'done' ? '✓' : s === 'late' ? '⏰' : s === 'missed' ? '✕' : ''}</span>
        <b>{t('pr_' + k)}</b>{times && <small dir="ltr">{(times as any)[k]}</small>}
      </button>
    })}</div>
    <p className="small muted center">{t('tap_cycle_hint')}</p>
  </div>
}

function WirdCard({ date }: { date: string }) {
  const { t, go, profile, setProfile } = useApp()
  const [riwaya, setRiwaya] = useState<Riwaya>((profile.default_riwaya as Riwaya) || 'hafs')
  const plan = useWirdPlan(riwaya)
  const s = usePlanState(plan, date)
  const portion = s ? Math.max(0, s.tv.requiredTo - s.tv.requiredFrom) : 0
  const done = s ? Math.min(portion, s.tv.doneToday) : 0
  const r = s && portion ? describeRange(s.m, s.seq, s.tv.requiredFrom, s.tv.requiredTo) : null
  const cur = s && s.tv.pointer < s.seq.length ? s.m.keyOf(s.seq[s.tv.pointer]) : null
  const pick = (x: Riwaya) => { setRiwaya(x); setProfile({ default_riwaya: x }) }
  return <div className="glass-deep g-card wird-g">
    <div className="wg-top">
      <p className="gd-soft">{t('gl_wird_quran')}</p>
      <div className="riw-pill" role="group" aria-label={t('riwaya')}>
        {(['hafs', 'warsh'] as const).map(x => <button key={x} className={riwaya === x ? 'on' : ''} aria-pressed={riwaya === x} onClick={() => pick(x)}>{t('gl_' + x)}</button>)}
      </div>
    </div>
    {!plan ? <>
      <p className="gd-big gd-mid">{t('gl_no_plan_riwaya')}</p>
      <button className="wg-btn" onClick={() => go({ domain: 'worship', sub: 'qplans' })}>{t('gl_create_plan')}</button>
    </> : !s ? <p className="gd-soft">…</p> : <>
      <p className="gd-big">{cur ? s.m.surah(cur.surah).name_ar : t('gl_plan_finished')}</p>
      <p className="gd-soft">{r ? `${t('page')} ${r.pageFrom}${r.pageTo !== r.pageFrom ? '–' + r.pageTo : ''} · ${t('gl_ayahs_today', { a: done, b: portion })}` : t('gl_no_portion_today')}</p>
      {portion > 0 && <span className="g-bar light"><i style={{ width: Math.round((done / portion) * 100) + '%' }} /></span>}
      {r && <p className="gd-soft small">{rangeText(t, s.m, s.seq, s.tv.requiredFrom, s.tv.requiredTo)}</p>}
      <button className="wg-btn" onClick={() => go({ domain: 'worship', sub: 'quran', id: 'plan:' + plan.id })}>{t('gl_continue_reading')}</button>
    </>}
  </div>
}

function HifzTile() {
  const { t, go, profile } = useApp()
  const riwaya = ((profile.default_riwaya as Riwaya) || 'hafs')
  const { m } = useMushaf(riwaya)
  const { map } = useMemoMap(null, riwaya, m)
  const doneSurahs = useMemo(() => {
    if (!m) return 0
    let n = 0
    for (let s = 78; s <= 114; s++) { const pages = pagesOf(m, 'surah', s); if (pages.length && pages.every(p => map[p] && map[p].s !== 'learning')) n++ }
    return n
  }, [m, map])
  const pct = Math.round((doneSurahs / 37) * 100)
  return <button className="glass g-tile g-hifz" onClick={() => go({ domain: 'worship', sub: 'qmemo' })}>
    <b>{t('gl_hifz')}</b><small>{t('gl_juz_amma')}</small>
    <span className="hz-row"><span className="ring-s" style={{ ['--p' as any]: pct + '%' }}><span>{pct}%</span></span>
      <small>{t('gl_surahs_of', { a: doneSurahs, b: 37 })}</small></span>
  </button>
}

function TasbihTile({ date }: { date: string }) {
  const { t, store, profile } = useApp()
  const key = 'misbaha:free'
  const id = keyId('dhikr', key, date)
  const row = useRows('dhikr_counts', r => r.id === id, [id])[0]
  const count = row?.count || 0
  const save = (n: number) => store.save('dhikr_counts', { id, dhikr_key: key, log_date: date, count: n, target: row?.target ?? null, closed: false })
  let timer: any = null, long = false
  const down = () => { long = false; timer = setTimeout(() => { long = true; save(0); if (navigator.vibrate) navigator.vibrate([40, 30, 40]) }, 700) }
  const up = () => { clearTimeout(timer); if (!long) { save(count + 1); if (profile.misbaha_vibrate !== false && navigator.vibrate) navigator.vibrate(12) } }
  return <div className="glass g-tile g-tasbih">
    <b>{t('gl_tasbih')}</b><small>{t('misbaha_free')}</small>
    <button className="tb-btn" onPointerDown={down} onPointerUp={up} onPointerLeave={() => clearTimeout(timer)} onContextMenu={e => e.preventDefault()} aria-label={t('increment')}>{count}</button>
    <small className="muted center">{t('gl_long_reset')}</small>
  </div>
}

function AdhkarStrip({ date }: { date: string }) {
  const { t, go } = useApp()
  const rows = useRows('dhikr_counts', r => r.log_date === date, [date])
  const state = (cat: string) => {
    const ids = ADHKAR.filter(a => a.cat === cat).map(a => 'builtin:' + a.id)
    const closed = rows.filter(r => ids.includes(r.dhikr_key) && r.closed).length
    const started = rows.some(r => ids.includes(r.dhikr_key) && (r.count || 0) > 0)
    return ids.length && closed >= ids.length ? 'done' : started || closed ? 'part' : 'none'
  }
  const m = state('morning'), e = state('evening')
  return <div className="glass g-card adhkar-g">
    <div><p className="g-card-t">{t('gl_adhkar')}</p>
      <p className="small">{t('gl_adhkar_m')}: {t('gl_st_' + m)} · {t('gl_adhkar_e')}: {t('gl_st_' + e)}</p></div>
    <div className="row">
      <button className={`ad-pill ${m}`} onClick={() => go({ domain: 'worship', sub: 'adhkar', id: 'morning' })}>{t('gl_adhkar_m')}</button>
      <button className={`ad-pill ${e}`} onClick={() => go({ domain: 'worship', sub: 'adhkar', id: 'evening' })}>{t('gl_adhkar_e')}</button>
    </div>
  </div>
}

/* ───────────────────────── «المزيد» ───────────────────────── */

const MORE: { k: string; color: string; icon: string; go: Record<string, any> }[] = [
  { k: 'insights', color: 'bordeaux', icon: '📊', go: { view: 'insights', domain: undefined } },
  { k: 'goals', color: 'caramel', icon: '🎯', go: { domain: 'paths', sub: 'goals' } },
  { k: 'habits', color: 'fuchsia', icon: '🔁', go: { domain: 'habits' } },
  { k: 'challenges', color: 'fuchsia', icon: '🏆', go: { domain: 'challenges' } },
  { k: 'meals', color: 'beige', icon: '🍲', go: { domain: 'home', sub: 'meals' } },
  { k: 'money', color: 'moka', icon: '💰', go: { domain: 'budget' } },
  { k: 'travel', color: 'beige', icon: '✈️', go: { domain: 'travel' } },
]
export function MoreGrid() {
  const { t, go } = useApp()
  return <section className="more-g">
    <h1 className="gh-title">{t('gl_more')}</h1>
    <div className="g-grid">{MORE.map(x => <button key={x.k} className={`glass g-tile c-${x.color}`} onClick={() => go({ view: 'day', ...x.go, sub: x.go.sub, id: undefined })}>
      <span className="g-ic emoji">{x.icon}</span><b>{t('gl_m_' + x.k)}</b><small>{t('gl_m_' + x.k + '_sub')}</small></button>)}</div>
    <div className="gh-periods">
      <button className="glass chip-g" onClick={() => go({ view: 'year', domain: undefined })}>{t('gl_year')}</button>
      <button className="glass chip-g" onClick={() => go({ view: 'month', domain: undefined })}>{t('nav_month')}</button>
      <button className="glass chip-g" onClick={() => go({ view: 'week', domain: undefined })}>{t('nav_week')}</button>
    </div>
    <h2 className="g-sec">{t('gl_other_spaces')}</h2>
  </section>
}

/* ───────────────────────── «تحدياتي» ───────────────────────── */

export function ChallengesScreen() {
  const { t, nav } = useApp()
  const items = useRows('items', i => !!i.challenge_days && !i.deleted_at)
  const events = useRows('item_events')
  const [form, setForm] = useState<any>(null)
  const [from, setFrom] = useState(nav.date)
  const start = (days: number, title = '') => setForm({ kind: 'habit', domain: 'habits', title, challenge_days: days, current_date_: from, original_date: from, recurrence: { freq: 'daily', interval: 1 } })
  const active = items.filter(i => !i.challenge_resolved)
  const past = items.filter(i => i.challenge_resolved)
  return <div className="grid2">
    <Card title={t('gl_m_challenges')} icon="🏆" action={<Btn kind="primary" onClick={() => start(30)}>＋</Btn>}>
      {active.length ? active.map(i => { const p = challengeProgress(i, events); const pct = Math.round((p.done / Math.max(1, i.challenge_days)) * 100)
        return <div key={i.id} className="ch-row"><b>{i.icon} {i.title}</b><small className="muted">{t('gl_day_x_of_y', { a: p.done, b: i.challenge_days })}</small>
          <div className="bar"><i style={{ width: pct + '%' }} /></div></div> }) : <Empty>{t('gl_challenges_empty')}</Empty>}
    </Card>
    <Card title={t('gl_start_challenge')} icon="✨">
      <label className="small">{t('gl_start_on')} <input type="date" value={from} onChange={e => e.target.value && setFrom(e.target.value)} /></label>
      <div className="chips mt">{[7, 21, 30, 40, 100].map(n => <button key={n} className="chip" onClick={() => start(n)}>{t('gl_n_days', { n })}</button>)}</div>
      <p className="muted small">{t('gl_challenge_hint')}</p>
    </Card>
    {past.length > 0 && <Card title={t('gl_challenges_past')} icon="🗂️">
      <ul className="simple">{past.map(i => <li key={i.id}>{i.icon} {i.title} <small className="muted">· {t(i.challenge_resolved === 'habit' ? 'gl_became_habit' : 'gl_ended')}</small></li>)}</ul>
    </Card>}
    {form && <ItemForm initial={form} onClose={() => setForm(null)} />}
  </div>
}

/* ───────────────────────── «أسفاري» ───────────────────────── */

const VEH_ICON: Record<Vehicle, string> = { plane: '✈️', car: '🚗', train: '🚆', tram: '🚋' }
const TRIP_TPL: Record<string, string[]> = {
  trip: ['tt_docs', 'tt_tickets', 'tt_stay', 'tt_bag', 'tt_money', 'tt_home', 'tt_dua'],
  omra: ['to_intention', 'to_visa', 'to_tickets', 'to_ihram', 'to_learn', 'to_duas', 'to_health', 'to_family'],
  hajj: ['th_register', 'th_learn', 'th_ihram', 'th_health', 'th_debts', 'th_wasiya', 'th_family', 'th_duas'],
}
export function TravelScreen() {
  const { t, store } = useApp()
  const trips = useRows('items', i => i.domain === 'travel' && i.kind === 'project' && !i.deleted_at)
  const [title, setTitle] = useState('')
  const [veh, setVeh] = useState<Vehicle>('plane')
  const add = async (kind: keyof typeof TRIP_TPL, name: string) => {
    const id = crypto.randomUUID()
    await store.save('items', { id, kind: 'project', domain: 'travel', title: name, icon: kind === 'trip' ? VEH_ICON[veh] : '🕋', trip_kind: kind, vehicle: kind === 'trip' ? veh : 'plane' })
    celebrate('small')
    for (const k of TRIP_TPL[kind]) await store.save('items', { kind: 'task', domain: 'travel', parent_id: id, title: t(k) })
  }
  return <div className="grid2">
    <Card title={t('gl_m_travel')} icon="✈️">
      <div className="veh-pick" role="group" aria-label={t('gl_vehicle')}>{VEHICLES.map(v => <button key={v} className={veh === v ? 'on' : ''} aria-pressed={veh === v} onClick={() => setVeh(v)}><span aria-hidden="true">{VEH_ICON[v]}</span><small>{t('gl_v_' + v)}</small></button>)}</div>
      <TravelScene vehicle={veh} />
      <div className="row"><input value={title} onChange={e => setTitle(e.target.value)} placeholder={t('gl_trip_name')} />
        <Btn kind="primary" onClick={() => { if (title.trim()) { add('trip', title.trim()); setTitle('') } }}>{t('add')}</Btn></div>
      <div className="chips mt">
        <button className="chip" onClick={() => add('omra', t('gl_omra'))}>🕋 {t('gl_omra')}</button>
        <button className="chip" onClick={() => add('hajj', t('gl_hajj'))}>🕋 {t('gl_hajj')}</button>
      </div>
      <p className="muted small">{t('gl_travel_hint')}</p>
    </Card>
    {trips.length ? trips.map(p => <TripCard key={p.id} p={p} />) : <Card title={t('gl_trips')} icon="🧳"><Empty>{t('gl_trips_empty')}</Empty></Card>}
  </div>
}
function TripCard({ p }: { p: any }) {
  const { t, store } = useApp()
  const tasks = useRows('items', i => i.parent_id === p.id && !i.deleted_at, [p.id])
  const [n, setN] = useState('')
  const done = tasks.filter(x => x.status === 'done').length
  const [play, setPlay] = useState(0)
  const veh: Vehicle = (VEHICLES as readonly string[]).includes(p.vehicle) ? p.vehicle : 'plane'
  return <Card title={`${p.icon || '✈️'} ${p.title}`} icon="" action={<small className="muted">{done}/{tasks.length}</small>}>
    <button className="scene-btn" onClick={() => setPlay(x => x + 1)} aria-label={t('gl_replay')}><TravelScene vehicle={veh} playKey={play} /></button>
    <div className="veh-pick small-pick" role="group" aria-label={t('gl_vehicle')}>{VEHICLES.map(v => <button key={v} className={veh === v ? 'on' : ''} aria-pressed={veh === v} onClick={() => { store.save('items', { id: p.id, vehicle: v, icon: p.trip_kind === 'trip' || !p.trip_kind ? VEH_ICON[v] : p.icon }); setPlay(x => x + 1) }}><span aria-hidden="true">{VEH_ICON[v]}</span></button>)}</div>
    <div className="row"><label className="small">{t('gl_from')}<input type="date" value={p.start_date || ''} onChange={e => store.save('items', { id: p.id, start_date: e.target.value })} /></label>
      <label className="small">{t('gl_to')}<input type="date" value={p.end_date || ''} onChange={e => store.save('items', { id: p.id, end_date: e.target.value })} /></label></div>
    <ul className="simple">{tasks.map(x => <li key={x.id} className={x.status === 'done' ? 'done' : ''}><label className="check">
      <input type="checkbox" checked={x.status === 'done'} onChange={e => { store.save('items', { id: x.id, status: e.target.checked ? 'done' : 'open' }); if (e.target.checked) celebrate(done + 1 === tasks.length ? 'big' : 'small') }} />{x.title}</label></li>)}</ul>
    <div className="row"><input value={n} onChange={e => setN(e.target.value)} placeholder={t('gl_add_step')} />
      <Btn onClick={() => { if (n.trim()) { store.save('items', { kind: 'task', domain: 'travel', parent_id: p.id, title: n.trim() }); setN('') } }}>＋</Btn></div>
  </Card>
}

/* ───────────────────────── date picker (every screen) ───────────────────────── */

/** A date chip that opens the phone's own calendar; the chosen date drives every section (prayers, wird, tasks, diary…). */
export function DatePick({ compact }: { compact?: boolean }) {
  const { t, lang, nav, go, today } = useApp()
  const loc = lang === 'ar' ? 'ar-DZ-u-nu-latn' : lang === 'en' ? 'en-GB' : 'fr-FR'
  const label = nav.date === today ? (compact ? '' : t('today')) : new Date(nav.date + 'T12:00:00').toLocaleDateString(loc, compact ? { day: 'numeric', month: 'numeric' } : { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
  return <span className="date-pick">
    <label className={`glass chip-g dp-chip ${nav.date !== today ? 'other' : ''}`}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M4 10h16M9 3v4M15 3v4" /></svg>
      {label && <span>{label}</span>}
      <input type="date" value={nav.date} aria-label={t('gl_pick_date')} onChange={e => e.target.value && go({ date: e.target.value })} />
    </label>
    {nav.date !== today && !compact && <button className="glass chip-g" onClick={() => go({ date: today })} aria-label={t('gl_back_today')}>↺ {t('today')}</button>}
  </span>
}

/* ───────────────────────── weather ───────────────────────── */

export function WeatherCard({ d }: { d: string }) {
  const { t, lang, profile, go, today } = useApp()
  const loc = profile.prayer_location as { lat: number; lng: number; name?: string } | undefined
  const [f, setF] = useState<Forecast | null | 'err'>(null)
  useEffect(() => { let on = true; if (loc) forecast(loc.lat, loc.lng).then(x => on && setF(x || 'err')); return () => { on = false } }, [loc?.lat, loc?.lng])
  const dl = lang === 'ar' ? 'ar-DZ-u-nu-latn' : lang === 'en' ? 'en-GB' : 'fr-FR'
  if (!loc) return <button className="glass g-card wx wx-empty" onClick={() => go({ domain: 'worship', sub: 'settings' })}>
    <span className="wx-big-ic">🌤️</span><span><b>{t('gl_weather')}</b><small>{t('gl_weather_need_city')}</small></span></button>
  if (f === null) return <div className="glass g-card wx"><p className="muted small">{t('gl_weather')} …</p></div>
  if (f === 'err') return <div className="glass g-card wx"><p className="muted small">🌥️ {t('gl_weather_off')}</p></div>
  const day = f.days.find(x => x.d === d)
  if (!day) return <div className="glass g-card wx"><p className="muted small">🗓️ {t('gl_weather_range')}</p></div>
  const isToday = d === today
  const nowH = new Date().getHours()
  const hours = f.hours.filter(h => h.t.startsWith(d) && (!isToday || Number(h.t.slice(11, 13)) >= nowH)).filter((_, i) => i % (isToday ? 1 : 3) === 0).slice(0, 8)
  const main = isToday ? { c: f.now.c, code: f.now.code } : { c: day.max, code: day.code }
  const w = weatherIcon(main.code)
  const tip = weatherTip(day)
  const week = f.days.filter(x => x.d >= today).slice(0, 7)
  return <div className={`glass g-card wx ${isToday && !f.now.day ? 'night' : ''}`}>
    <div className="wx-top">
      <div>
        <p className="gh-date">📍 {loc.name || t('gl_my_city')}</p>
        <p className="wx-temp">{main.c}°<span className="wx-cond">{t(w.key)}</span></p>
        <p className="small wx-sub">↑ {day.max}° · ↓ {day.min}°{isToday ? ` · ${t('gl_feels')} ${f.now.feels}°` : ''}</p>
      </div>
      <span className="wx-big-ic" aria-hidden="true">{isToday && !f.now.day && main.code <= 2 ? '🌙' : w.icon}</span>
    </div>
    <div className="wx-facts">
      {isToday && <span>💧 {f.now.hum}%</span>}
      {isToday && <span>🍃 {f.now.wind} km/h</span>}
      <span>☔ {day.rain}%</span>
      <span>🌅 <b dir="ltr">{day.rise}</b></span>
      <span>🌇 <b dir="ltr">{day.set}</b></span>
      {day.uv > 0 && <span>☀️ UV {day.uv}</span>}
    </div>
    {hours.length > 0 && <div className="wx-hours">{hours.map(h => <span key={h.t}><small dir="ltr">{h.t.slice(11, 16)}</small><i aria-hidden="true">{weatherIcon(h.code).icon}</i><b>{h.c}°</b></span>)}</div>}
    {tip && <p className="wx-tip">{t(tip)}</p>}
    <div className="wx-week">{week.map(x => <button key={x.d} className={x.d === d ? 'on' : ''} onClick={() => go({ date: x.d })}>
      <small>{x.d === today ? t('today') : new Date(x.d + 'T12:00:00').toLocaleDateString(dl, { weekday: 'short' })}</small>
      <i aria-hidden="true">{weatherIcon(x.code).icon}</i><b>{x.max}°</b><small>{x.min}°</small></button>)}</div>
  </div>
}
