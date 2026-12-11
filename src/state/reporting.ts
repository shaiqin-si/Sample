import { chaptersFor } from './curriculum'
import type { PeriodLog } from './labStore'

export const monthLabel = (month: string) =>
  new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(month + '-01T12:00:00Z'),
  )
export const dateLabel = (date: string) =>
  new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }).format(
    new Date(date + 'T12:00:00Z'),
  )
export function addDays(date: string, n: number) {
  const d = new Date(date + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
export function mondayOf(date: string) {
  return addDays(date, -((new Date(date + 'T00:00:00Z').getUTCDay() + 6) % 7))
}
export function summarize(logs: PeriodLog[]) {
  const chapters = new Set<string>()
  let minutes = 0,
    earned = 0,
    missions = 0
  for (const log of logs) {
    minutes += log.minutes
    for (const ch of log.sample?.chapters ?? log.snapshot?.visitedChapters ?? [])
      chapters.add(log.grade + '/' + ch)
    earned += log.sample?.earned ?? 0
    missions += log.sample?.missions ?? 0
    for (const seat of Object.values(log.snapshot?.seats ?? {})) {
      if (seat.lastActivity) chapters.add(log.grade + '/' + seat.chapter)
      for (const [key, stars] of Object.entries(seat.stars)) {
        chapters.add(log.grade + '/' + key.split('/')[0])
        earned += stars
        missions++
      }
    }
  }
  return {
    periods: logs.length,
    minutes,
    hours: +(minutes / 60).toFixed(1),
    active: new Set(logs.map((p) => p.grade)).size,
    mastery: missions ? Math.round((100 * earned) / (3 * missions)) + '%' : '—',
    covered: chapters.size,
  }
}
export function gradeSummary(logs: PeriodLog[], grade: number, section?: string) {
  const stats = summarize(logs.filter((p) => p.grade === grade && (!section || p.section === section)))
  const total = chaptersFor(grade).length
  return { ...stats, grade, total, pace: Math.round((100 * stats.covered) / total) }
}
