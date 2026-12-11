import { adminAccount, deskIds, readDocument, staffFor } from '../state/labStore'
import { schools } from '../state/administration'

export type Identity = {
  id: string
  name: string
  role: 'student' | 'teacher' | 'principal' | 'admin'
  schoolId: string
}
const key = 'oathwell.portal.identity.v1'
export function identityFor(id: string, schoolId?: string): Identity | undefined {
  if (id === adminAccount.email) return { id, name: adminAccount.name, role: 'admin', schoolId: 'greenwood' }
  if (deskIds.includes(id)) return { id, name: id, role: 'student', schoolId: schoolId ?? 'greenwood' }
  const candidates = schoolId ? [readDocument('schools', schoolId)].filter((s) => !!s) : schools()
  for (const s of candidates) {
    if (s.status === 'deleted') continue
    const a = staffFor(s).find((a) => a.email === id)
    if (a) return { id, role: a.role, name: a.name, schoolId: s.id }
  }
}
export const readIdentity = () =>
  identityFor(sessionStorage.getItem(key) ?? '', sessionStorage.getItem(key + '.school') ?? undefined)
export function saveIdentity(user: Identity | undefined) {
  if (user) {
    sessionStorage.setItem(key, user.id)
    sessionStorage.setItem(key + '.school', user.schoolId)
    if (user.role === 'student') {
      localStorage.setItem('oathwell.paired-desk.v1', user.id)
      localStorage.setItem('oathwell.paired-school.v1', user.schoolId)
    }
  } else {
    sessionStorage.removeItem(key)
    sessionStorage.removeItem(key + '.school')
  }
}
export const pairedSchool = () => localStorage.getItem('oathwell.paired-school.v1') ?? 'greenwood'
export function pairedDesk() {
  const s = readDocument('schools', pairedSchool())
  const desk = localStorage.getItem('oathwell.paired-desk.v1')
  return s && s.status !== 'deleted' && desk && deskIds.includes(desk) ? desk : undefined
}
