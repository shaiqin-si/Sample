import { useSyncExternalStore } from 'react'
import type { Period } from './classroom'
import type { LabEvent } from '../labBridge'

export const grades = [3, 4, 5, 6, 7, 8] as const
export const deskIds = Array.from({ length: 25 }, (_, i) => `PC-${String(i + 1).padStart(2, '0')}`)
export const teacherAccounts = grades.map(grade => ({
  grade, email: `class${grade}.lab@greenwood.edu`, role: 'teacher' as const,
  name: `Class ${grade} teacher`, password: 'Lab@123'
}))
export const accounts = [
  ...teacherAccounts,
  { email: 'principal@greenwood.edu', password: 'Principal@123', name: 'Principal', role: 'principal' },
  { email: 'admin@oathwell.edu', password: 'Admin@123', name: 'Super Admin', role: 'admin' }
] as const

type Documents = {
  schools: { id: string; name: string; board: string; grades: readonly number[] }
  labs: { id: string; schoolId: string; pairingCode: string; deskIds: string[]; maxAllowedMission: number }
  teachers: { email: string; grade: number; schoolId: string }
  desks: { id: string; labId: string }
  rooms: { active: Period | null }
  periods: { started?: number; ended?: number; substitute?: string; handover?: boolean; snapshot?: Period; date: string; grade: number; section: string; labId: string; minutes: number; teacherEmail: string }
  telemetry: LabEvent & { workspaceId: string; updatedAt: string }
}
type Collection = keyof Documents
const prefix = 'oathwell.live.v1/'
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('oathwell-live-v1') : null
const subscribers = new Set<() => void>()
const cache = new Map<string, { raw: string; value: unknown }>()
const notify = () => subscribers.forEach(update => update())
channel?.addEventListener('message', notify)
window.addEventListener('storage', event => { if (!event.key || event.key.startsWith(prefix)) notify() })
function subscribe(update: () => void) {
  subscribers.add(update)
  return () => { subscribers.delete(update) }
}
function key(collection: Collection, id: string) { return prefix + collection + '/' + encodeURIComponent(id) }

// Each document has its own storage key, so writes to different desks, periods or missions are independent.
export function readDocument<C extends Collection>(collection: C, id: string): Documents[C] | undefined {
  const path = key(collection, id)
  const raw = localStorage.getItem(path)
  if (raw === null) return undefined
  const saved = cache.get(path)
  if (saved?.raw === raw) return saved.value as Documents[C]
  const value = JSON.parse(raw) as Documents[C]
  cache.set(path, { raw, value })
  return value
}
export function putDocument<C extends Collection>(collection: C, id: string, value: Documents[C]) {
  const path = key(collection, id)
  localStorage.setItem(path, JSON.stringify(value))
  notify()
  channel?.postMessage(path)
}
export function useDocument<C extends Collection>(collection: C, id: string) {
  return useSyncExternalStore(subscribe, () => readDocument(collection, id))
}
function seed<C extends Collection>(collection: C, id: string, value: Documents[C]) {
  if (readDocument(collection, id) === undefined) putDocument(collection, id, value)
}
export function seedLabStore() {
  seed('schools', 'greenwood', { id: 'greenwood', name: 'Greenwood Public School', board: 'CBSE', grades })
  seed('labs', 'Lab-1', { id: 'Lab-1', schoolId: 'greenwood', pairingCode: 'SCH-402', deskIds, maxAllowedMission: 11 })
  for (const id of deskIds) seed('desks', id, { id, labId: 'Lab-1' })
  const monday = new Date()
  monday.setUTCHours(0, 0, 0, 0)
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7 - 7)
  teacherAccounts.forEach(({ email, grade }, index) => {
    seed('teachers', email, { email, grade, schoolId: 'greenwood' })
    const day = new Date(monday)
    day.setUTCDate(day.getUTCDate() + index)
    seed('periods', `seed-${grade}`, { date: day.toISOString().slice(0, 10), grade, section: index % 2 ? 'B' : 'A',
      labId: 'Lab-1', minutes: 40, teacherEmail: email })
  })
}
export function recordLabEvent(workspaceId: string, event: LabEvent) {
  putDocument('telemetry', `${workspaceId}/${event.missionId}/${event.type}`, {
    ...event, workspaceId, updatedAt: new Date().toISOString()
  })
}

export function gradeHistory(grade: number) {
  return Object.keys(localStorage).filter(path => path.startsWith(prefix + 'periods/'))
    .map(path => readDocument('periods', decodeURIComponent(path.slice((prefix + 'periods/').length)))!)
    .filter(period => period.grade === grade)
    .sort((a, b) => (b.started ?? Date.parse(b.date)) - (a.started ?? Date.parse(a.date)))
}
