export type LabEvent =
  | { type: 'OATHWELL_PROGRESS'; missionId: string; step: number; pct: number; attemptMistakes?: number }
  | { type: 'OATHWELL_MISTAKE'; missionId: string; step: number; mistakes: number }
  | { type: 'OATHWELL_COMPLETE'; missionId: string; stars: 1 | 2 | 3 }
export type Gate = { type: 'OATHWELL_GATE'; maxAllowedMission: number }

function integer(value: unknown, min: number, max = Number.MAX_SAFE_INTEGER): boolean {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max
}

export function isGate(data: unknown): data is Gate {
  if (!data || typeof data !== 'object') return false
  const command = data as Partial<Gate>
  return command.type === 'OATHWELL_GATE' && integer(command.maxAllowedMission, 1, 11)
}

export function isLabEvent(data: unknown): data is LabEvent {
  if (!data || typeof data !== 'object') return false
  const event = data as Record<string, unknown>
  if (typeof event.missionId !== 'string' || !/^m(?:[1-9]|10|11)$/.test(event.missionId)) return false
  switch (event.type) {
    case 'OATHWELL_PROGRESS': return integer(event.step, 1) && integer(event.pct, 0, 100) && (event.attemptMistakes === undefined || integer(event.attemptMistakes, 0))
    case 'OATHWELL_MISTAKE': return integer(event.step, 1) && integer(event.mistakes, 1)
    case 'OATHWELL_COMPLETE': return integer(event.stars, 1, 3)
    default: return false
  }
}

export function report(event: LabEvent) {
  if (window.parent !== window) window.parent.postMessage(event, location.origin)
}
