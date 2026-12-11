import { useEffect, useLayoutEffect, useRef } from 'react'
import { isLabEvent, type Gate, type LabEvent } from '../labBridge'

export function ActivityFrame({
  workspace,
  limit,
  receive,
  student = false,
  preview = false,
}: {
  workspace: string
  limit: number
  receive: (event: LabEvent) => void
  student?: boolean
  preview?: boolean
}) {
  const ref = useRef<HTMLIFrameElement>(null)
  function sendGate() {
    const gate: Gate = { type: 'OATHWELL_GATE', maxAllowedMission: limit }
    ref.current?.contentWindow?.postMessage(gate, location.origin)
  }
  useEffect(sendGate, [limit])
  useLayoutEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (
        event.source === ref.current?.contentWindow &&
        event.origin === location.origin &&
        isLabEvent(event.data)
      )
        receive(event.data)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [receive])
  const params = new URLSearchParams({ workspace })
  if (preview) params.set('mode','preview')
  else if (student) params.set('mode', 'classroom')
  return <iframe ref={ref} onLoad={sendGate} title="Class 8 AI Lifecycle Lab" src={'/lab.html?' + params} />
}
