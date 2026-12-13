// A real tracker: today's portion starts exactly where she stopped and never moves on by itself.
// Each day gets a status she gives (done / done late / partly / missed / lapse); a day she did not update stays «not updated».
import { addDays, diffDays, weekday } from './dates'
import { chunkEnd, donePointer, practiceDaysBetween, type Mushaf, type Unit } from './quran'

export type DayStatus = 'done' | 'late' | 'part' | 'missed' | 'lapse'
export interface Portion { from: number; to: number; size: number; restDay: boolean; finished: boolean }

/** The agreed portion, starting at the first ayah not yet done. */
export function portion(m: Mushaf, seq: number[], plan: any, progress: any[], date: string): Portion {
  const from = donePointer(progress)
  if (from >= seq.length) return { from, to: from, size: 0, restDay: false, finished: true }
  const days: number[] = (plan.practice_days || [0, 1, 2, 3, 4, 5, 6]).map(Number)
  const restDay = !days.includes(weekday(date))
  const seg = (plan.segments || []).slice(-1)[0] || {}
  let to: number
  if (seg.target_date && seg.target_date >= date) {
    // spread what is left over the practice days left until the deadline
    const left = Math.max(1, practiceDaysBetween(date, seg.target_date, days))
    to = Math.min(seq.length, from + Math.max(1, Math.ceil((seq.length - from) / left)))
  } else to = chunkEnd(m, seq, from, (seg.unit as Unit) || { type: 'page', n: 1 })
  // a portion that would leave 1–2 ayahs of a surah for tomorrow finishes the surah today
  const s = m.surahOfAyah[seq[to - 1]]
  let k = to; while (k < seq.length && k - to < 3 && m.surahOfAyah[seq[k]] === s) k++
  if (k < seq.length ? m.surahOfAyah[seq[k]] !== s : true) to = k
  return { from, to, size: to - from, restDay, finished: false }
}

/** Status of each of the last `n` days, as she gave it; practice days she did not mark are 'none'. */
export function dayStrip(plan: any, today: string, n = 14): { date: string; st: DayStatus | 'none' | 'rest' | 'before' }[] {
  const log: Record<string, DayStatus> = plan.daylog || {}
  const days: number[] = (plan.practice_days || [0, 1, 2, 3, 4, 5, 6]).map(Number)
  const start = String(plan.start_date || plan.created_at_local || today).slice(0, 10)
  return Array.from({ length: n }, (_, i) => {
    const d = addDays(today, i - n + 1)
    if (log[d]) return { date: d, st: log[d] }
    if (inLapse(plan, d)) return { date: d, st: 'lapse' as const }
    if (d < start) return { date: d, st: 'before' as const }
    return { date: d, st: days.includes(weekday(d)) ? 'none' as const : 'rest' as const }
  })
}
export function inLapse(plan: any, d: string) {
  if (plan.lapse_from && d >= plan.lapse_from) return true
  return (plan.lapses || []).some((l: any) => d >= l.from && d <= l.to)
}
/** Past practice days (this week) she has not updated yet — the tracker asks about them instead of skipping them. */
export function pendingDays(plan: any, today: string) {
  return dayStrip(plan, addDays(today, -1), 7).filter(x => x.st === 'none').map(x => x.date)
}
export function stats(plan: any, today: string) {
  const strip = dayStrip(plan, today, 30).filter(x => x.date <= today)
  const c = (k: string) => strip.filter(x => x.st === k).length
  let streak = 0
  for (const x of [...strip].reverse()) { if (x.st === 'done' || x.st === 'late' || x.st === 'part') streak++; else if (x.st === 'rest' || (x.date === today && x.st === 'none')) continue; else break }
  return { done: c('done'), late: c('late'), part: c('part'), missed: c('missed'), lapse: c('lapse'), none: c('none'), streak }
}
/** A gentle, honest suggestion from the last 7 days. */
export function advice(plan: any, today: string): 'lighter' | 'steady' | 'more' | null {
  const w = dayStrip(plan, today, 7)
  const miss = w.filter(x => x.st === 'missed' || x.st === 'none').length, good = w.filter(x => x.st === 'done').length
  if (plan.lapse_from) return null
  if (miss >= 3) return 'lighter'
  if (good >= 6) return 'more'
  if (good >= 4) return 'steady'
  return null
}
export const daysSince = (a: string, b: string) => diffDays(a, b)
