import { archive, withRoomLock } from './classroom'
import {
  clearSchoolRecords,
  documents,
  grades,
  provision,
  putDocument,
  readDocument,
  schoolTracks,
  type School,
} from './labStore'
import { chaptersFor } from './curriculum'

export function schools() {
  return documents('schools').filter((s) => s.status !== 'deleted')
}
function newCode() {
  const used = new Set(schools().map((s) => readDocument('labs', 'Lab-1', s.id)?.pairingCode))
  let code: string
  do {
    code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0]! % 900000))
  } while (used.has(code))
  return code
}
export async function addSchool(name: string, domain: string) {
  const id = crypto.randomUUID?.() ?? 'school-' + Date.now() + '-' + Math.random().toString(36).slice(2)
  await withRoomLock(() => {
    const existing = schools()
    if (
      !name.trim() ||
      !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(domain)
    )
      throw Error('Enter a school name and a valid login domain.')
    if (
      existing.some(
        (s) => (s.domain ?? 'greenwood.edu') === domain || s.name.toLowerCase() === name.trim().toLowerCase(),
      )
    )
      throw Error('A school already uses that name or login domain.')
    const s: School = {
      id,
      name: name.trim(),
      board: 'CBSE',
      domain,
      grades,
      tracks: ['AI', 'CT'],
      status: 'active',
    }
    try {
      provision(s, newCode())
      putDocument('schools', id, s)
    } catch (error) {
      clearSchoolRecords(id)
      throw error
    }
  })
  return id
}
export async function changeSchool(id: string, fn: (school: School) => School) {
  await withRoomLock(() => {
    const old = readDocument('schools', id)
    if (!old || old.status === 'deleted') return
    const s = fn(old)
    const room = readDocument('rooms', 'Lab-1', id)?.active
    if (room && s.status !== 'deleted') {
      const enabled = chaptersFor(room.grade, schoolTracks(s))
      if (s.status === 'paused' || !s.grades.includes(room.grade) || !enabled.length) {
        archive(room, false, id)
        putDocument('rooms', 'Lab-1', { active: null }, id)
      } else {
        const open = room.open.filter((ch) => enabled.some((c) => c.id === ch))
        if (open.length !== room.open.length) putDocument('rooms', 'Lab-1', { active: { ...room, open } }, id)
      }
    }
    if (s.status === 'deleted') {
      putDocument('schools', id, { id, name: '', board: 'CBSE', grades: [], status: 'deleted' })
      clearSchoolRecords(id)
    } else putDocument('schools', id, s)
  })
}
export async function rotateCode(school: string) {
  await withRoomLock(() => {
    const lab = readDocument('labs', 'Lab-1', school)
    if (lab) putDocument('labs', 'Lab-1', { ...lab, pairingCode: newCode() }, school)
  })
}
