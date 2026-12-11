import { accounts, deskIds } from '../state/labStore'

export type Identity = { id: string; name: string; role: 'student' | 'teacher' | 'principal' | 'admin' }
const key = 'oathwell.portal.identity.v1'
export function identityFor(id: string): Identity | undefined {
  if (deskIds.includes(id)) return { id, name: id, role: 'student' }
  const account = accounts.find(account => account.email === id)
  if (account) return { id, role: account.role, name: account.name }
}
export const readIdentity = () => identityFor(sessionStorage.getItem(key) ?? '')
export function saveIdentity(identity: Identity | undefined) {
  if (identity?.role === 'student') localStorage.setItem('oathwell.paired-desk.v1', identity.id)
  if (identity) sessionStorage.setItem(key, identity.id)
  else sessionStorage.removeItem(key)
}

export function pairedDesk() {
  const desk = localStorage.getItem('oathwell.paired-desk.v1')
  return desk && deskIds.includes(desk) ? desk : undefined
}
