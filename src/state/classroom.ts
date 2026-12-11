import { currentSchool, schoolTracks, deskIds, putDocument, readDocument } from './labStore'
import { chaptersFor } from './curriculum'
import type { LabEvent } from '../labBridge'

export type Seat = {
  chapter: string
  mission: string
  step: number
  mistakes: number
  clearedMistakes: number
  reportedMistakes: number
  difficulty: number
  pct: number
  hand: boolean
  locked: boolean
  lastActivity: number
  stars: Record<string, number>
  finishedAt: number
  reflection: string
}
export type Poll = { id: string; question: string; ends: number; votes: Record<string, number> }
export type Period = {
  id: string
  grade: number
  section: string
  visitedChapters?: string[]
  teacherEmail: string
  substitute: string
  started: number
  frozen: boolean
  gate: number
  open: string[]
  seats: Record<string, Seat>
  hint?: { id: string; text: string; sent: number }
  poll?: Poll
}
export const pollChoices = ['Ready to continue', 'One more example', 'I need help']
export const blankSeat = (): Seat => ({
  chapter: 'AI1',
  mission: 'm1',
  step: 1,
  pct: 0,
  mistakes: 0,
  clearedMistakes: 0,
  reportedMistakes: 0,
  difficulty: 0,
  hand: false,
  locked: false,
  stars: {},
  lastActivity: 0,
  finishedAt: 0,
  reflection: '',
})
export function seatState(p: Period, s: Seat) {
  if (p.frozen || s.locked) return 'Locked'
  if (s.hand) return 'Hand raised'
  if (s.finishedAt) return 'Done'
  return s.mistakes - (s.clearedMistakes ?? 0) >= 3 ? 'Needs help' : 'Smooth'
}

// Serialize read/modify/write across tabs, including end/save and conflict handovers.
let dbPromise: Promise<IDBDatabase> | undefined
export function withRoomLock(action: () => void): Promise<void> {
  if (navigator.locks) return navigator.locks.request('oathwell.lab-1.period', action)
  dbPromise ??= new Promise((resolve, reject) => {
    const open = indexedDB.open('oathwell-writes-v1', 1)
    open.onupgradeneeded = () => open.result.createObjectStore('locks')
    open.onsuccess = () => resolve(open.result)
    open.onerror = () => reject(open.error)
  })
  return dbPromise.then(
    (db) =>
      new Promise<void>((resolve, reject) => {
        const tx = db.transaction('locks', 'readwrite')
        const request = tx.objectStore('locks').get('Lab-1')
        request.onsuccess = () => {
          try {
            action()
          } catch (error) {
            tx.abort()
            reject(error)
          }
        }
        tx.oncomplete = () => resolve()
        tx.onabort = () => reject(tx.error)
      }),
  )
}
function write(action: () => void) {
  return withRoomLock(action).catch(() => {
    window.dispatchEvent(new Event('oathwell-save-error'))
  })
}
export function updatePeriod(id: string, change: (period: Period) => void) {
  return write(() => {
    const current = readDocument('rooms', 'Lab-1')?.active
    if (current?.id !== id) return
    const next = structuredClone(current)
    const school = readDocument('schools', currentSchool())
    if(!school || school.status==='paused' || school.status==='deleted' || !school.grades.includes(next.grade)) return
    change(next)
    const enabled = chaptersFor(next.grade,schoolTracks(school))
    next.open = next.open.filter(id => enabled.some(c=>c.id===id))
    putDocument('rooms', 'Lab-1', { active: next })
  })
}
export function archive(p: Period, handover: boolean, school=currentSchool()) {
  const end = Date.now()
  putDocument('periods', p.id, {
    date: new Date(p.started).toISOString().slice(0, 10),
    grade: p.grade,
    minutes: Math.max(1, Math.ceil((end - p.started) / 60_000)),
    labId: 'Lab-1',
    section: p.section,
    teacherEmail: p.teacherEmail,
    substitute: p.substitute,
    started: p.started,
    ended: end,
    handover,
    snapshot: p,
  },school)
}
export function startPeriod(
  expected: string | null,
  grade: number,
  section: string,
  teacherEmail: string,
  substitute: string,
) {
  return write(() => {
    const current = readDocument('rooms', 'Lab-1')?.active
    if ((current?.id ?? null) !== expected) return
    const school=readDocument('schools',currentSchool())
    if(!school || school.status==='paused' || school.status==='deleted' || !school.grades.includes(grade)) return
    const first=chaptersFor(grade,schoolTracks(school))[0]
    if(!first) return
    if (current) archive(current, true)
    const active: Period = {
      id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`,
      started: Date.now(),
      grade,
      section,
      teacherEmail,
      substitute: substitute.trim(),
      frozen: false,
      gate: 11,
      open: [first.id],
      seats: Object.fromEntries(deskIds.map((id) => [id, blankSeat()])),
    }
    putDocument('rooms', 'Lab-1', { active })
  })
}
export function endPeriod(id: string) {
  return write(() => {
    const current = readDocument('rooms', 'Lab-1')?.active
    if (current?.id !== id) return
    archive(current, false)
    putDocument('rooms', 'Lab-1', { active: null })
  })
}
export function recordStudentEvent(id: string, desk: string, chapter: string, event: LabEvent) {
  return updatePeriod(id, (p) => {
    const seat = p.seats[desk]
    if (
      !seat ||
      p.frozen ||
      seat.locked ||
      !p.open.includes(chapter) ||
      Number(event.missionId.slice(1)) > p.gate
    )
      return
    if (!p.visitedChapters?.includes(chapter)) p.visitedChapters=[...(p.visitedChapters ?? []),chapter]
    const changed =
      seat.mission !== event.missionId ||
      seat.chapter !== chapter ||
      ('step' in event && seat.step !== event.step)
    const newRun = event.type === 'OATHWELL_PROGRESS' && event.step === 1 && event.pct === 0
    if (newRun || seat.mission !== event.missionId || seat.chapter !== chapter) seat.reportedMistakes = 0
    if (changed || newRun) seat.difficulty = 0
    seat.chapter = chapter
    seat.mission = event.missionId
    seat.lastActivity = Date.now()
    if ('step' in event) seat.step = event.step
    if (event.type === 'OATHWELL_PROGRESS') {
      seat.pct = event.pct
      if (event.attemptMistakes !== undefined) seat.reportedMistakes = event.attemptMistakes
    }
    if (event.type === 'OATHWELL_MISTAKE') {
      // The iframe reports the running mistake count for one mission attempt.
      const delta = Math.max(0, event.mistakes - (seat.reportedMistakes ?? 0))
      seat.reportedMistakes = event.mistakes
      seat.mistakes += delta
      seat.difficulty += delta
    }
    if (event.type === 'OATHWELL_COMPLETE') {
      const key = chapter + '/' + event.missionId
      seat.stars[key] = Math.max(seat.stars[key] ?? 0, event.stars)
      seat.difficulty = 0
      seat.pct = 100
      if (Object.keys(seat.stars).filter((k) => k.startsWith(chapter + '/')).length === 11)
        seat.finishedAt ||= Date.now()
    }
  })
}
export function stuckGroup(p: Period, now: number) {
  const groups = new Map<string, number>()
  for (const seat of Object.values(p.seats)) {
    if (
      !seat.lastActivity ||
      seat.locked ||
      seat.finishedAt ||
      seat.pct === 100 ||
      !p.open.includes(seat.chapter)
    )
      continue
    if (seat.difficulty < 3 && now - seat.lastActivity < 120_000) continue
    const label = `${seat.chapter} · Mission ${seat.mission.slice(1)} · Step ${seat.step}`
    groups.set(label, (groups.get(label) ?? 0) + 1)
  }
  return [...groups].filter(([, count]) => count >= 4).sort((a, b) => b[1] - a[1])[0]
}
