import { describe, expect, it } from 'vitest'
// @ts-ignore node builtin in tests only
import { readFileSync } from 'node:fs'
import { Mushaf, planSequence } from './quran'
import { advice, dayStrip, pendingDays, portion, stats } from './tracker'
const hafs = new Mushaf(JSON.parse(readFileSync('public/quran/hafs.json', 'utf8')))
const plan: any = { direction: 'backward_surahs', range: { from: { surah: 78, ayah: 1 }, to: { surah: 114, ayah: 6 } }, segments: [{ from_date: '2026-12-01', base_index: 0, unit: { type: 'ayah', n: 5 } }], practice_days: [0, 1, 2, 3, 4, 5, 6], start_date: '2026-12-01' }
const seq = planSequence(hafs, plan)
describe('real tracker', () => {
  it('starts where she stopped and does not move by date', () => {
    const a = portion(hafs, seq, plan, [], '2026-12-01'), b = portion(hafs, seq, plan, [], '2026-12-10')
    expect(a.from).toBe(0); expect(b.from).toBe(0)        // ten days later, nothing done → same portion
    expect(a.to).toBe(6)                                   // 5 ayahs of An-Nas → finishes the surah (6)
  })
  it('moves on only after she marks it', () => {
    const p = portion(hafs, seq, plan, [{ from_index: 0, to_index: 6 }], '2026-12-02')
    expect(hafs.surahOfAyah[seq[p.from]]).toBe(113)
  })
  it('asks about days she did not update and gives honest advice', () => {
    const pl = { ...plan, daylog: { '2026-12-10': 'done', '2026-12-11': 'missed' } }
    expect(pendingDays(pl, '2026-12-13')).toContain('2026-12-12')
    expect(dayStrip(pl, '2026-12-13', 3).map(x => x.st)).toEqual(['missed', 'none', 'none'])
    expect(advice(pl, '2026-12-13')).toBe('lighter')
    const good = { ...plan, daylog: Object.fromEntries(Array.from({ length: 7 }, (_, i) => [`2026-12-${String(7 + i).padStart(2, '0')}`, 'done'])) }
    expect(advice(good, '2026-12-13')).toBe('more')
    expect(stats(good, '2026-12-13').streak).toBe(7)
  })
  it('lapse days are not counted as failures', () => {
    const pl = { ...plan, lapse_from: '2026-12-10' }
    expect(dayStrip(pl, '2026-12-13', 5).map(x => x.st)).toEqual(['none', 'lapse', 'lapse', 'lapse', 'lapse'])
    expect(advice(pl, '2026-12-13')).toBe(null)
  })
})
