import { useSyncExternalStore } from 'react'
import { isGate } from '../../../labBridge'

export const classroomMode = new URLSearchParams(location.search).get('mode') === 'classroom'
let limit = classroomMode ? 1 : 11
const listeners = new Set<() => void>()
window.addEventListener('message', event => {
  if (window.parent === window || event.source !== window.parent || event.origin !== location.origin || !isGate(event.data)) return
  limit = event.data.maxAllowedMission
  listeners.forEach(listener => listener())
})
export const missionLimit = () => limit
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
export const useMissionLimit = () => useSyncExternalStore(subscribe, missionLimit)
