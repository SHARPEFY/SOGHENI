// 📔 Journal 2.0 — templates (incl. evening muhasaba, unsent letter, time capsule), day snapshot,
// @people / #topics threads, "on this day" in BOTH calendars, a mirror of gentle observations, mood calendar.
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { addDays, monthDays, weekday } from '../lib/dates'
import { hijriLabel, toHijri } from '../lib/hijri'
import { currentWeather, weatherIcon, type Weather } from '../lib/weather'
import { TEMPLATES, daySnapshot, entryDay, extractMentions, extractTags, isSealed, mirror, onThisDay, threads, valence, writingDays, type Template } from '../lib/journal'
import type { Row } from '../lib/tables'
import { FEELINGS } from '../content/library'
import { Btn, Card, Chips, Empty, Field, Modal, fmtDate, useApp, useRows } from './core'
import { Attachments, useAttUrl } from './attachments'
import { SmartField } from './web'
import { parseAmount } from '../lib/tags'
import { ItemForm } from './items'
import { TxForm } from './budget'

const TPL_ICON: Record<Template, string> = { free: '✍️', intention: '🌅', muhasaba: '🌙', unsent: '🕊️', capsule: '💌', dream: '💭' }
const PROMPTS: Partial<Record<Template, string[]>> = {
  intention: ['jp_int_1', 'jp_int_2', 'jp_int_3'],
  muhasaba: ['jp_muh_1', 'jp_muh_2', 'jp_muh_3', 'jp_muh_4'],
  dream: ['jp_dream_1', 'jp_dream_2'],
}

function useJournal() { return useRows('journal_entries', r => r.kind === 'journal').sort((a, b) => (b.entry_at || '').localeCompare(a.entry_at || '')) }

export function JournalScreen() {
  const { t } = useApp()
  const [view, setView] = useState<'book' | 'threads' | 'mirror' | 'calendar' | 'capsules'>('book')
  const [open, setOpen] = useState<{ id: string | null; tpl?: Template } | null>(null)
  return <div>
    <Chips options={['book', 'threads', 'mirror', 'calendar', 'capsules'] as const} value={view} onChange={setView} render={o => t('jv_' + o)} />
    {view === 'book' && <Book onOpen={(id, tpl) => setOpen({ id, tpl })} />}
    {view === 'threads' && <Threads onOpen={id => setOpen({ id })} />}
    {view === 'mirror' && <Mirror />}
    {view === 'calendar' && <MoodCalendar onOpen={id => setOpen({ id })} />}
    {view === 'capsules' && <Capsules onOpen={id => setOpen({ id })} onNew={() => setOpen({ id: null, tpl: 'capsule' })} />}
    {open && <JournalEditor id={open.id} tpl={open.tpl} onClose={() => setOpen(null)} />}
  </div>
}

// ───────────── the book ─────────────
function Book({ onOpen }: { onOpen: (id: string | null, tpl?: Template) => void }) {
  const { t, today, profile, lang } = useApp()
  const atts = useRows('attachments', r => r.owner_table === 'journal_entries')
  const attsBy = useMemo(() => { const m = new Map<string, Row[]>(); for (const a of atts) (m.get(a.owner_id) || m.set(a.owner_id, []).get(a.owner_id)!).push(a); return m }, [atts])
  const entries = useJournal()
  const people = useRows('people')
  const [q, setQ] = useState(''), [tpl, setTpl] = useState<string>('all')
  const visible = entries.filter(e => !isSealed(e, today))
  const list = visible.filter(e => (tpl === 'all' || (e.template || 'free') === tpl) && (!q || [e.title, e.place, e.body, e.to, ...(e.tags || [])].join(' ').toLowerCase().includes(q.toLowerCase())))
  const otd = onThisDay(entries, today, Number(profile.hijri_offset || 0))
  const w = writingDays(visible, today)
  return <div>
    <button className="diary-new" onClick={() => onOpen(null, 'free')}><span>✍️</span><b>{t('jd_new')}</b><small>{t('jd_new_hint')}</small></button>
    <div className="tpl-row">{TEMPLATES.filter(k => k !== 'free').map(k => <button key={k} className="tpl" onClick={() => onOpen(null, k)}><span>{TPL_ICON[k]}</span><small>{t('jt_' + k)}</small></button>)}</div>
    <OnThisDay otd={otd} onOpen={onOpen} />
    <div className="row"><input placeholder={'🔎 ' + t('journal_search')} value={q} onChange={e => setQ(e.target.value)} />
      <select value={tpl} onChange={e => setTpl(e.target.value)}><option value="all">{t('all')}</option>{TEMPLATES.filter(k => k !== 'capsule').map(k => <option key={k} value={k}>{TPL_ICON[k]} {t('jt_' + k)}</option>)}</select></div>
    {w.total > 0 && <p className="muted small">✍️ {t('writing_stats', { n: w.total })}{w.streak > 1 ? ' · ' + t('writing_streak', { n: w.streak }) : ''}</p>}
    {list.length ? <div className="entries">{list.map((e, i) => { const mk = entryDay(e).slice(0, 7); const head = i === 0 || entryDay(list[i - 1]).slice(0, 7) !== mk
      return <Fragment key={e.id}>{head && <h4 className="month-head">{fmtDate(mk + '-01', lang, { month: 'long', year: 'numeric' })}</h4>}<EntryCard e={e} people={people} atts={attsBy.get(e.id)} onClick={() => onOpen(e.id)} /></Fragment> })}</div>
      : <Empty>{q ? t('no_results') : t('journal_empty_v2')}</Empty>}
    <p className="muted small center">🔒 {t('journal_private_note')}</p>
  </div>
}

function EntryCard({ e, people, atts = [], onClick }: { e: Row; people: Row[]; atts?: Row[]; onClick: () => void }) {
  const { t, lang } = useApp()
  const tpl = (e.template || 'free') as Template
  const names = (e.mentions || []).map((id: string) => people.find(p => p.id === id)?.name).filter(Boolean)
  const imgs = atts.filter(a => String(a.mime).startsWith('image')), voices = atts.filter(a => String(a.mime).startsWith('audio')), vids = atts.filter(a => String(a.mime).startsWith('video'))
  const w = e.weather as Weather | undefined
  const when = new Date(e.entry_at || entryDay(e))
  return <Card onClick={onClick} className={`entry tpl-${tpl} ${imgs.length ? 'with-cover' : ''}`}>
    {imgs.length > 0 && <Cover r={imgs[0]} more={imgs.length - 1} />}
    <div className="entry-top">
      <span className="entry-date"><b>{when.getDate()}</b><small>{fmtDate(entryDay(e), lang, { weekday: 'short', month: 'short' })}</small></span>
      <span className="entry-meta">{TPL_ICON[tpl]} {e.entry_at ? when.toLocaleTimeString(lang === 'ar' ? 'ar' : lang, { hour: '2-digit', minute: '2-digit' }) : ''}{w ? ` · ${weatherIcon(w.code).icon}${w.c != null ? ' ' + w.c + '°' : ''}` : ''}{e.place ? ' · 📍 ' + e.place : ''}</span>
    </div>
    {e.title && <h4 className="entry-title">{e.title}</h4>}
    {tpl === 'unsent' && e.to && <p className="muted small">{t('unsent_to')} {e.to}</p>}
    {e.body && <p className="clip">{e.body}</p>}
    <div className="row wrap entry-chips">
      {(e.feelings || []).slice(0, 4).map((k: string) => <small key={k}>{FEELINGS.find(f => f.k === k)?.e}</small>)}
      {voices.length > 0 && <small className="tag">🎙️ {voices.length}</small>}{vids.length > 0 && <small className="tag">🎥 {vids.length}</small>}
      {names.map((n: string) => <small key={n} className="tag">@{n}</small>)}{[...new Set([...(e.tags || []), ...extractTags(e.body)])].slice(0, 4).map(x => <small key={x} className="tag">#{x}</small>)}
    </div>
    <Snapshot s={e.snapshot} />
  </Card>
}
function Cover({ r, more }: { r: Row; more: number }) {
  const url = useAttUrl(r as any)
  return <div className="entry-cover">{url ? <img src={url} alt="" loading="lazy" /> : <span>📷</span>}{more > 0 && <small>+{more}</small>}</div>
}

function Snapshot({ s }: { s?: Record<string, any> }) {
  const { t, lang } = useApp()
  if (!s) return null
  const f = (s.feelings || []).map((k: string) => FEELINGS.find(x => x.k === k)?.e || '').join('')
  return <div className="snap" title={t('snapshot_title')}>
    {s.hijri && <span>🌙 {hijriLabel(s.hijri, lang, false)}</span>}
    {f && <span>{f}{s.energy ? ` ⚡${s.energy}` : ''}</span>}
    {s.prayers > 0 && <span>🕌 {s.prayers}/5</span>}
    {s.fast && <span>🍽️ {t('fasting_short')}</span>}
    {s.done > 0 && <span>✅ {s.done}</span>}
    {s.sleep && <span>😴 {s.sleep}h</span>}
  </div>
}

function OnThisDay({ otd, onOpen }: { otd: { greg: Row[]; hijri: Row[] }; onOpen: (id: string) => void }) {
  const { t, today } = useApp()
  if (!otd.greg.length && !otd.hijri.length) return null
  const row = (e: Row, kind: string) => <li key={kind + e.id} onClick={() => onOpen(e.id)}>
    <b>{t(kind === 'g' ? 'otd_years_ago' : 'otd_hijri_years_ago', { n: Math.max(1, Number(today.slice(0, 4)) - Number(entryDay(e).slice(0, 4))) })}</b> — <span className="clip1">{String(e.body || '').slice(0, 90)}</span></li>
  return <Card title={t('on_this_day')} icon="🕰️" className="otd">
    <ul className="simple">{otd.greg.map(e => row(e, 'g'))}{otd.hijri.map(e => row(e, 'h'))}</ul>
    <p className="muted small">{t('otd_hint')}</p>
  </Card>
}

/** Small Day-page card: memories from this day in past years (both calendars). */
export function MemoriesCard({ date }: { date: string }) {
  const { profile, go } = useApp()
  const entries = useJournal()
  const otd = onThisDay(entries, date, Number(profile.hijri_offset || 0))
  if (!otd.greg.length && !otd.hijri.length) return null
  return <OnThisDay otd={otd} onOpen={() => go({ domain: 'hamasat', sub: 'journal' })} />
}

// ───────────── editor: a real diary page ─────────────
export function JournalEditor({ id, tpl, onClose }: { id: string | null; tpl?: Template; onClose: () => void }) {
  const { t, store, nav, today, profile, lang, toast } = useApp()
  const [eid] = useState(id || crypto.randomUUID())
  const e = useRows('journal_entries', r => r.id === eid, [eid])[0]
  const people = useRows('people')
  const template: Template = (e?.template || tpl || 'free') as Template
  const [body, setBody] = useState<string>(e?.body || '')
  const [title, setTitle] = useState<string>(e?.title || '')
  const [to, setTo] = useState<string>(e?.to || '')
  const [released, setReleased] = useState(false)
  // a capsule is shown sealed only if it was already sealed when opened — never while she is writing it
  const [sealedAtOpen] = useState(() => !!(id && e && isSealed(e, today)))
  const [when, setWhen] = useState<string>(() => toLocalInput(e?.entry_at || new Date().toISOString()))
  const day = when.slice(0, 10) || nav.date
  const timer = useRef<any>(null)
  const [conv, setConv] = useState<any>(null), [tx, setTx] = useState<any>(null)
  const dreams = useRows('paths', p => p.stage !== 'done' && p.stage !== 'dropped')
  const loc = profile.prayer_location as { lat: number; lng: number; name?: string } | undefined
  const snapOf = () => e?.snapshot || daySnapshot(day, { moods: store.all('moods'), prayers: store.all('prayer_logs'), events: store.all('item_events'), cycle: store.all('cycle_days'), health: store.all('health_logs'), hijriOffset: Number(profile.hijri_offset || 0) })

  const persist = (patch: Record<string, any> = {}) => {
    if (template === 'unsent' && !patch.keep && !e) return   // unsent letters are only kept if she chooses
    store.save('journal_entries', {
      kind: 'journal', template, tags: e?.tags || [], place: loc?.name || null, ...(e || {}),
      entry_at: new Date(when).toISOString(), day, title: title.trim() || null,
      body: patch.body ?? body, to, mentions: extractMentions(patch.body ?? body, people), snapshot: snapOf(),
      unlock_on: e?.unlock_on ?? (template === 'capsule' ? addDays(today, 365) : null), sealed: e?.sealed ?? (template === 'capsule' ? false : undefined),
      ...patch, keep: undefined, id: eid,
    })
  }
  // the page exists from the first second, so photos and voice can be added before any word is written
  useEffect(() => { if (!id && template !== 'unsent') persist() }, [])
  // weather of the moment, when the page is written now and her place is known
  useEffect(() => {
    if (!loc || e?.weather || template === 'unsent' || day !== today) return
    currentWeather(loc.lat, loc.lng).then(w => w && persist({ weather: w }))
  }, [e?.id])
  const onType = (v: string) => { setBody(v); clearTimeout(timer.current); timer.current = setTimeout(() => persist({ body: v }), 700) }
  useEffect(() => () => clearTimeout(timer.current), [])
  const insert = (s: string) => onType((body && !body.endsWith(' ') && !body.endsWith('\n') ? body + ' ' : body) + s + ' ')
  const close = () => { clearTimeout(timer.current); if (template !== 'unsent' || e) persist(); if (!body.trim() && !title.trim() && e && !store.all('attachments').some(a => a.owner_id === eid)) store.remove('journal_entries', eid); onClose() }

  if (released) return <Modal title="🕊️" onClose={onClose}><div className="release"><p className="release-text">{t('released_text')}</p><Btn kind="primary" onClick={onClose}>{t('done')}</Btn></div></Modal>
  if (sealedAtOpen) return <Modal title={'💌 ' + t('jt_capsule')} onClose={onClose}>
    <div className="sealed center"><p className="rm-big">✉️</p><p>{t('capsule_sealed_until', { d: fmtDate(e.unlock_on, lang, { day: 'numeric', month: 'long', year: 'numeric' }) })}</p><p className="muted small">{t('capsule_written_on', { d: fmtDate(entryDay(e), lang, { day: 'numeric', month: 'long', year: 'numeric' }) })}</p></div>
  </Modal>

  const prompts = PROMPTS[template] || []
  const feel: string[] = e?.feelings || []
  const w = e?.weather as Weather | undefined
  return <Modal title={`${TPL_ICON[template]} ${t('jt_' + template)}`} onClose={close} wide>
    <div className="form diary">
      <div className="diary-head">
        <input type="datetime-local" value={when} onChange={ev => { setWhen(ev.target.value); clearTimeout(timer.current); timer.current = setTimeout(() => persist(), 400) }} aria-label={t('date')} />
        <span className="diary-meta">
          <span>🌙 {hijriLabel(toHijri(day, Number(profile.hijri_offset || 0)), lang, false)}</span>
          {w ? <span title={t(weatherIcon(w.code).key)}>{weatherIcon(w.code).icon} {w.c}°</span> : null}
        </span>
      </div>
      {!w && template !== 'unsent' && <div className="chips">{[0, 2, 3, 61, 71, 95].map(c => <button key={c} type="button" className="chip" onClick={() => persist({ weather: { c: null, code: c, at: new Date().toISOString() } })}>{weatherIcon(c).icon} {t(weatherIcon(c).key)}</button>)}</div>}
      {template !== 'unsent' && <input className="diary-title" value={title} onChange={ev => setTitle(ev.target.value)} onBlur={() => persist()} placeholder={t('jd_title_ph')} />}
      {template !== 'unsent' && <input className="diary-place" defaultValue={e?.place ?? loc?.name ?? ''} onBlur={ev => persist({ place: ev.target.value.trim() || null })} placeholder={'📍 ' + t('jd_place_ph')} />}
      <p className="muted small">{t('jt_hint_' + template)}</p>
      {template === 'muhasaba' && <div className="muh-summary"><b>{t('muh_today')}</b><Snapshot s={snapOf()} /></div>}
      {template === 'unsent' && <Field label={t('unsent_to')}><input value={to} onChange={ev => setTo(ev.target.value)} placeholder={t('unsent_to_ph')} /></Field>}
      {template === 'capsule' && <Field label={t('capsule_open_on')}><input type="date" min={addDays(today, 1)} value={e?.unlock_on || addDays(today, 365)} onChange={ev => persist({ unlock_on: ev.target.value })} /></Field>}
      {prompts.length > 0 && <ul className="prompts">{prompts.map(p => <li key={p} onClick={() => insert('\n' + t(p) + '\n')}>{t(p)}</li>)}</ul>}
      <SmartField multiline rows={10} className="journal-text" value={body} onChange={onType} placeholder={t('jt_ph_' + template)} autoFocus={!!id} />
      {template !== 'unsent' && <>
        <div className="diary-feel"><small className="muted">{t('jd_feel')}</small><div className="chips">{FEELINGS.slice(0, 15).map(f => <button key={f.k} type="button" className={`chip ${feel.includes(f.k) ? 'on' : ''}`} onClick={() => persist({ feelings: feel.includes(f.k) ? feel.filter(x => x !== f.k) : [...feel, f.k] })}>{f.e} {t('f_' + f.k)}</button>)}</div></div>
        <div className="diary-media"><b>📸 {t('jd_media')}</b><Attachments ownerTable="journal_entries" ownerId={eid} rich /></div>
      </>}
      {template !== 'unsent' && body.trim().length > 3 && <div className="convert-row"><small className="muted">{t('jc_turn')}</small>
        <button onClick={() => setConv({ kind: 'task', title: body.split('\n').find(Boolean)!.slice(0, 80), notes: body, current_date_: today })}>✅ {t('jc_task')}</button>
        <button onClick={() => { store.save('paths', { kind: 'idea', stage: 'idea', title: body.split('\n').find(Boolean)!.slice(0, 80), notes: body, icon: '💡' }); toast(t('jc_saved_idea')) }}>💡 {t('jc_idea')}</button>
        <button onClick={() => { store.save('items', { kind: 'note', rec: 'need', domain: 'hamasat', need: 'other', title: t('nd_other'), notes: body.slice(0, 200), current_date_: today }); toast(t('jc_saved_need')) }}>🫶 {t('jc_need')}</button>
        {parseAmount(body) && <button onClick={() => setTx({ amount: parseAmount(body)!.value, currency: parseAmount(body)!.currency, note: body.slice(0, 120) })}>💳 {t('jc_money')}</button>}
      </div>}
      {template === 'capsule' && dreams.length > 0 && <Field label={t('jc_capsule_dream')}><select value={e?.unlock_dream_id || ''} onChange={ev => persist({ unlock_dream_id: ev.target.value || null })}><option value="">—</option>{dreams.map(d => <option key={d.id} value={d.id}>{d.title}</option>)}</select></Field>}
      {people.length > 0 && template !== 'unsent' && <div className="row wrap mention-row"><small className="muted">{t('mention_hint')}</small>{people.slice(0, 12).map(p => <button key={p.id} className="chip" onClick={() => insert('@' + p.name)}>@{p.icon || ''}{p.name}</button>)}</div>}
      {template === 'unsent' ? <div className="row end">
        <Btn kind="ghost" onClick={() => { clearTimeout(timer.current); if (e) store.remove('journal_entries', eid); setReleased(true) }}>🕊️ {t('release_it')}</Btn>
        <Btn kind="primary" onClick={() => { persist({ keep: true }); onClose() }}>{t('keep_it')}</Btn>
      </div> : <div className="row end">
        {e && <Btn kind="danger" onClick={() => { if (confirm(t('confirm_delete'))) { store.remove('journal_entries', eid); onClose() } }}>{t('delete')}</Btn>}
        {template === 'capsule' ? <Btn kind="primary" onClick={() => { clearTimeout(timer.current); persist({ sealed: true }); toast('🔒 ' + t('capsule_sealed_toast')); onClose() }}>🔒 {t('capsule_seal')}</Btn>
          : <Btn kind="primary" onClick={close}>{t('done')}</Btn>}
      </div>}
      {template === 'capsule' && <p className="muted small">{t('capsule_seal_hint')}</p>}
      {template === 'unsent' && <p className="muted small">{t('unsent_note')}</p>}
      {conv && <ItemForm initial={conv} onClose={() => setConv(null)} />}
      {tx && <TxForm initial={tx} onClose={() => setTx(null)} />}
    </div>
  </Modal>
}
const toLocalInput = (iso: string) => { const d = new Date(iso); const p = (n: number) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}` }

// ───────────── threads ─────────────
function Threads({ onOpen }: { onOpen: (id: string) => void }) {
  const { t, today } = useApp()
  const entries = useJournal().filter(e => !isSealed(e, today))
  const people = useRows('people'), moods = useRows('moods')
  const { byTag, byPerson } = useMemo(() => threads(entries, people), [entries, people])
  const [sel, setSel] = useState<{ kind: 'p' | 't'; key: string } | null>(null)
  const moodsByDay = useMemo(() => new Map(moods.map(m => [m.log_date, m])), [moods])
  if (sel) {
    const list = (sel.kind === 'p' ? byPerson.get(sel.key) : byTag.get(sel.key)) || []
    const name = sel.kind === 'p' ? '@' + (people.find(p => p.id === sel.key)?.name || '') : '#' + sel.key
    return <div>
      <Btn kind="ghost" onClick={() => setSel(null)}>‹ {t('jv_threads')}</Btn>
      <h3>{name} <small className="muted">({list.length})</small></h3>
      <div className="tone-line" title={t('tone_line_hint')}>{[...list].reverse().map(e => { const v = valence(e, moodsByDay); return <i key={e.id} className={v === 1 ? 'up' : v === -1 ? 'down' : 'mid'} /> })}</div>
      <p className="muted small">{t('tone_line_hint')}</p>
      <div className="entries">{list.map(e => <EntryCard key={e.id} e={e} people={people} onClick={() => onOpen(e.id)} />)}</div>
    </div>
  }
  const ps = [...byPerson.entries()].sort((a, b) => b[1].length - a[1].length)
  const ts = [...byTag.entries()].sort((a, b) => b[1].length - a[1].length)
  return <div className="grid2">
    <Card title={t('threads_people')} icon="👥">{ps.length ? <div className="chips">{ps.map(([id, l]) => <button key={id} className="chip" onClick={() => setSel({ kind: 'p', key: id })}>@{people.find(p => p.id === id)?.name} <small>{l.length}</small></button>)}</div> : <p className="muted small">{t('threads_people_empty')}</p>}</Card>
    <Card title={t('threads_topics')} icon="#️⃣">{ts.length ? <div className="chips">{ts.map(([k, l]) => <button key={k} className="chip" onClick={() => setSel({ kind: 't', key: k })}>#{k} <small>{l.length}</small></button>)}</div> : <p className="muted small">{t('threads_topics_empty')}</p>}</Card>
  </div>
}

// ───────────── mirror ─────────────
function Mirror() {
  const { t, today } = useApp()
  const entries = useJournal().filter(e => !isSealed(e, today))
  const people = useRows('people'), moods = useRows('moods'), items = useRows('items'), events = useRows('item_events')
  const lines = useMemo(() => mirror(entries, people, moods, items, events, today), [entries, people, moods, items, events, today])
  const label = (l: typeof lines[number]) => l.kind === 'tag' ? '#' + l.key : l.kind === 'person' ? '@' + (people.find(p => p.id === l.key)?.name || '') : (items.find(i => i.id === l.key)?.title || '')
  return <Card title={t('jv_mirror')} icon="🪞">
    <p className="muted small">{t('mirror_intro')}</p>
    {lines.length ? <ul className="mirror">{lines.map(l => <li key={l.kind + l.key} className={l.dir}>
      <span>{l.dir === 'lighter' ? '🌤️' : '🌧️'}</span> {t(`mirror_${l.kind}_${l.dir}`, { x: label(l), n: l.n })}
    </li>)}</ul> : <Empty>{t('mirror_empty')}</Empty>}
    <p className="muted small">{t('mirror_note')}</p>
  </Card>
}

// ───────────── mood calendar ─────────────
function MoodCalendar({ onOpen }: { onOpen: (id: string) => void }) {
  const { t, lang, today } = useApp()
  const [mk, setMk] = useState(today.slice(0, 7))
  const entries = useJournal().filter(e => !isSealed(e, today))
  const moods = useRows('moods')
  const moodsByDay = useMemo(() => new Map(moods.map(m => [m.log_date, m])), [moods])
  const days = monthDays(mk), lead = (weekday(days[0]) - 6 + 7) % 7
  const byDay = new Map<string, Row[]>(); for (const e of entries) { const d = entryDay(e); (byDay.get(d) || byDay.set(d, []).get(d)!).push(e) }
  const [sel, setSel] = useState<string | null>(null)
  const shift = (n: number) => { const [y, m] = mk.split('-').map(Number); const d = new Date(Date.UTC(y, m - 1 + n, 1)); setMk(d.toISOString().slice(0, 7)) }
  return <Card title={t('jv_calendar')} icon="🗓️">
    <div className="period-nav"><Btn kind="ghost" onClick={() => shift(-1)}>‹</Btn><h4>{fmtDate(mk + '-01', lang, { month: 'long', year: 'numeric' })}</h4><Btn kind="ghost" onClick={() => shift(1)}>›</Btn></div>
    <div className="cal-grid jcal">
      {['6', '0', '1', '2', '3', '4', '5'].map(w => <div key={w} className="cal-wd">{t('wd_' + w)}</div>)}
      {Array.from({ length: lead }).map((_, i) => <div key={'b' + i} />)}
      {days.map(d => { const l = byDay.get(d) || []; const v = l.length ? valence(l[0], moodsByDay) : null
        return <button key={d} className={`jc ${l.length ? 'has' : ''} ${v === 1 ? 'up' : v === -1 ? 'down' : ''} ${d === sel ? 'sel' : ''}`} onClick={() => setSel(d)}>{Number(d.slice(8))}{l.length > 1 && <small>{l.length}</small>}</button> })}
    </div>
    <p className="muted small"><i className="lg up" /> {t('tone_1')} <i className="lg mid" /> {t('tone_0')} <i className="lg down" /> {t('tone_-1')}</p>
    {sel && <div>{(byDay.get(sel) || []).map(e => <p key={e.id} className="clip link" onClick={() => onOpen(e.id)}>{TPL_ICON[(e.template || 'free') as Template]} {e.body}</p>)}{!(byDay.get(sel) || []).length && <p className="muted small">{t('nothing_written')}</p>}</div>}
  </Card>
}

// ───────────── capsules ─────────────
function Capsules({ onOpen, onNew }: { onOpen: (id: string) => void; onNew: () => void }) {
  const { t, lang, today } = useApp()
  const caps = useJournal().filter(e => e.template === 'capsule').sort((a, b) => String(a.unlock_on).localeCompare(String(b.unlock_on)))
  return <div>
    <p className="info-box small">💌 {t('capsules_intro')}</p>
    <Btn kind="primary" onClick={onNew}>＋ {t('new_capsule')}</Btn>
    {caps.length ? <div className="entries">{caps.map(c => <Card key={c.id} onClick={() => onOpen(c.id)} className={isSealed(c, today) ? 'capsule sealed' : 'capsule open'}>
      {c.sealed === false ? <p>📝 {t('capsule_draft')}</p> : isSealed(c, today) ? <p>✉️ {t('capsule_sealed_until', { d: fmtDate(c.unlock_on, lang, { day: 'numeric', month: 'long', year: 'numeric' }) })}</p> : <><p>📬 {t('capsule_opened')}</p><p className="clip">{c.body}</p></>}
      <p className="muted small">{t('capsule_written_on', { d: fmtDate(entryDay(c), lang, { day: 'numeric', month: 'long', year: 'numeric' }) })}</p>
    </Card>)}</div> : <Empty>{t('capsules_empty')}</Empty>}
  </div>
}
