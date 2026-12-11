import { useMemo, useSyncExternalStore } from 'react'
import type { Period } from './classroom'
import type { LabEvent } from '../labBridge'

export const grades = [3, 4, 5, 6, 7, 8] as const
export const deskIds = Array.from({ length: 25 }, (_, i) => `PC-${String(i + 1).padStart(2, '0')}`)
export type Track = 'AI' | 'CT'
export type School = {
  id: string
  name: string
  board: string
  grades: readonly number[]
  domain?: string
  tracks?: Track[]
  status?: 'active' | 'paused' | 'deleted'
}
export const schoolTracks = (s: School): Track[] => s.tracks ?? ['AI', 'CT']
export function staffFor(s: School) {
  const domain = s.domain ?? 'greenwood.edu'
  return [
    {
      role: 'principal' as const,
      name: 'Principal',
      email: 'principal@' + domain,
      password: 'Principal@123',
      grade: 0,
    },
    ...grades.map((grade) => ({
      role: 'teacher' as const,
      name: `Class ${grade} teacher`,
      email: `class${grade}.lab@${domain}`,
      password: 'Lab@123',
      grade,
    })),
  ]
}
export const adminAccount = {
  email: 'admin@oathwell.edu',
  password: 'Admin@123',
  name: 'Super Admin',
  role: 'admin' as const,
}
export type PeriodLog = {
  started?: number
  ended?: number
  substitute?: string
  handover?: boolean
  snapshot?: Period
  date: string
  grade: number
  section: string
  labId: string
  minutes: number
  teacherEmail: string
  sample?: { chapters: string[]; earned: number; missions: number }
}
type Documents = {
  schools: School
  labs: { id: string; schoolId: string; pairingCode: string; deskIds: string[]; maxAllowedMission: number }
  teachers: { email: string; grade: number; schoolId: string }
  desks: { id: string; labId: string; lastSeen?: number }
  rooms: { active: Period | null }
  periods: PeriodLog
  telemetry: LabEvent & { workspaceId: string; updatedAt: string }
}
type Collection = keyof Documents
const prefix = 'oathwell.live.v1/'
let workspaceSchool = 'greenwood'
export const setWorkspaceSchool = (id: string) => {
  workspaceSchool = id
}
export const currentSchool = () => workspaceSchool
const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('oathwell-live-v1') : null
const subscribers = new Set<() => void>()
const cache = new Map<string, { raw: string; value: unknown }>()
let revision = 0
const notify = () => {
  revision++
  subscribers.forEach((update) => update())
}
channel?.addEventListener('message', notify)
window.addEventListener('storage', (event) => {
  if (!event.key || event.key.startsWith(prefix)) notify()
})
function subscribe(update: () => void) {
  subscribers.add(update)
  return () => {
    subscribers.delete(update)
  }
}
function group(collection: Collection, school: string) {
  const scope =
    collection === 'schools' || school === 'greenwood' ? '' : 'campus/' + encodeURIComponent(school) + '/'
  return prefix + scope + collection + '/'
}
export function readDocument<C extends Collection>(
  collection: C,
  id: string,
  school = workspaceSchool,
): Documents[C] | undefined {
  const path = group(collection, school) + encodeURIComponent(id)
  const raw = localStorage.getItem(path)
  if (raw === null) return undefined
  const saved = cache.get(path)
  if (saved?.raw === raw) return saved.value as Documents[C]
  const value = JSON.parse(raw) as Documents[C]
  cache.set(path, { raw, value })
  return value
}
export function putDocument<C extends Collection>(
  collection: C,
  id: string,
  value: Documents[C],
  school = workspaceSchool,
) {
  const path = group(collection, school) + encodeURIComponent(id)
  localStorage.setItem(path, JSON.stringify(value))
  notify()
  channel?.postMessage(path)
}
export function useDocument<C extends Collection>(collection: C, id: string, school = workspaceSchool) {
  return useSyncExternalStore(subscribe, () => readDocument(collection, id, school))
}
export function documents<C extends Collection>(collection: C, school = workspaceSchool) {
  const root = group(collection, school)
  return Object.keys(localStorage)
    .filter((k) => k.startsWith(root))
    .map((k) => readDocument(collection, decodeURIComponent(k.slice(root.length)), school)!)
}
export function useDocuments<C extends Collection>(collection: C, school = workspaceSchool) {
  const version = useSyncExternalStore(subscribe, () => revision)
  return useMemo(() => documents(collection, school), [collection, school, version])
}
export function clearSchoolRecords(school: string) {
  const roots = (['teachers', 'desks', 'rooms', 'periods', 'telemetry', 'labs'] as const).map((c) =>
    group(c, school),
  )
  const checkpoints = new Set(documents('periods', school).map((log) => log.snapshot?.id))
  checkpoints.add(readDocument('rooms', 'Lab-1', school)?.active?.id)
  for (const teacher of documents('teachers', school)) checkpoints.add(teacher.email)
  const labPrefix = 'oathwell.c8-ai-ch1-lifecycle.v1/'
  for (const k of Object.keys(localStorage)) {
    const savedPeriod = k.startsWith(labPrefix)
      ? decodeURIComponent(k.slice(labPrefix.length)).split('/')[0]
      : ''
    if (roots.some((r) => k.startsWith(r)) || (savedPeriod && checkpoints.has(savedPeriod))) {
      localStorage.removeItem(k)
      cache.delete(k)
    }
  }
  notify()
  channel?.postMessage('school-removed')
}
function seed<C extends Collection>(
  collection: C,
  id: string,
  value: Documents[C],
  school = workspaceSchool,
) {
  if (!readDocument(collection, id, school)) putDocument(collection, id, value, school)
}
export function provision(s: School, code: string) {
  seed(
    'labs',
    'Lab-1',
    { id: 'Lab-1', schoolId: s.id, pairingCode: code, deskIds, maxAllowedMission: 11 },
    s.id,
  )
  for (const id of deskIds) seed('desks', id, { id, labId: 'Lab-1' }, s.id)
  for (const a of staffFor(s))
    if (a.role === 'teacher')
      seed('teachers', a.email, { email: a.email, grade: a.grade, schoolId: s.id }, s.id)
}
export function seedLabStore() {
  seed('schools', 'greenwood', { id: 'greenwood', name: 'Greenwood Public School', board: 'CBSE', grades })
  const s = readDocument('schools', 'greenwood')!
  if (s.status === 'deleted') return
  provision(s, 'SCH-402')
  const monday = new Date()
  monday.setUTCHours(0, 0, 0, 0)
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7) - 7)
  grades.forEach((grade, index) => {
    const day = new Date(monday)
    day.setUTCDate(day.getUTCDate() + index)
    const id = 'seed-' + grade
    const old = readDocument('periods', id, s.id)
    if (!old?.sample && !old?.snapshot)
      putDocument(
        'periods',
        id,
        {
          ...(old ?? {
            date: day.toISOString().slice(0, 10),
            grade,
            section: index % 2 ? 'B' : 'A',
            labId: 'Lab-1',
            minutes: 40,
            teacherEmail: `class${grade}.lab@greenwood.edu`,
          }),
          ...(grade === 6 ? { substitute: 'Anita Rao', handover: true } : {}),
          sample: { chapters: index % 2 ? ['AI1', 'CT1'] : ['AI1'], earned: 20 + index, missions: 9 },
        },
        s.id,
      )
  })
  const reference = readDocument('periods', 'seed-6', s.id)!
  seed(
    'periods',
    'seed-6A',
    {
      date: reference.date,
      grade: 6,
      section: 'A',
      labId: 'Lab-1',
      minutes: 35,
      teacherEmail: 'class6.lab@greenwood.edu',
      sample: { chapters: ['AI1'], earned: 16, missions: 7 },
    },
    s.id,
  )
}
export function recordLabEvent(workspaceId: string, event: LabEvent) {
  putDocument('telemetry', `${workspaceId}/${event.missionId}/${event.type}`, {
    ...event,
    workspaceId,
    updatedAt: new Date().toISOString(),
  })
}
export function gradeHistory(grade: number) {
  return documents('periods')
    .filter((p) => p.grade === grade)
    .sort((a, b) => (b.started ?? Date.parse(b.date)) - (a.started ?? Date.parse(a.date)))
}
