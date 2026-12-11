import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Building2, FlaskConical, LayoutDashboard, LogOut, Monitor, PanelLeft, School } from 'lucide-react'
import { isLabEvent, type Gate } from '../labBridge'
import { recordLabEvent, useDocument } from '../state/labStore'
import { Brand } from './Gateway'
import type { Identity } from './session'

export function Workspace({ identity, logout }: { identity: Identity; logout: () => void }) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('oathwell.sidebar') === 'rail')
  const school = useDocument('schools', 'greenwood')!
  const lab = useDocument('labs', 'Lab-1')!
  const home = '/' + identity.role
  const activity = home + '?view=lab'
  const inLab = new URLSearchParams(location.search).get('view') === 'lab'
  const details = [
    { Icon: Building2, label: 'School board', value: school.board },
    { Icon: Monitor, label: lab.id + ' desks', value: lab.deskIds.length },
    { Icon: BookOpen, label: 'Classes', value: school.grades[0] + '–' + school.grades.at(-1) }
  ]
  const portal = { teacher: 'Teacher', principal: 'Principal', admin: 'Super Admin', student: 'Student PC' }[identity.role]
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') {
        event.preventDefault(); setCollapsed(c => !c)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => { localStorage.setItem('oathwell.sidebar', collapsed ? 'rail' : 'open') }, [collapsed])
  if (inLab) return <LabHost identity={identity} maxAllowedMission={lab.maxAllowedMission} />
  return <div className={'shell' + (collapsed ? ' rail' : '')}>
    <aside className="sidebar"><Brand /><nav aria-label="Workspace navigation">
      <a href={home} aria-label="Overview" title="Overview" aria-current="page"><LayoutDashboard /><span>Overview</span></a>
      <a href={activity} aria-label="AI Lifecycle Lab" title="AI Lifecycle Lab"><FlaskConical /><span>AI Lifecycle Lab</span></a>
    </nav><button className="logout" onClick={logout} title="Sign out" aria-label="Sign out"><LogOut /><span>Sign out</span></button></aside>
    <div className="workspace"><header className="workspace-bar"><button aria-label="Toggle sidebar" aria-expanded={!collapsed} className="icon-btn collapse-toggle" onClick={() => setCollapsed(!collapsed)}><PanelLeft /></button><strong>{portal} portal</strong><span>{identity.name}</span></header>
      <main className="workspace-main"><p className="school-line"><School size={17} /> {school.name}</p><h1>Workspace overview</h1>
        <div className="context-row">{details.map(({ Icon, label, value }) =>
          <div key={label}><Icon size={20} /><span>{label}<b>{value}</b></span></div>
        )}</div>
        <article className="lab-card"><img src="/images/scene-hello.webp" alt="The school AI Club at work" /><div>
          <small>CLASS 8 · CHAPTER 1</small><h2>AI Project Lifecycle</h2><p>Join the AI Club to build a score predictor across 11 interactive missions.</p>
          <a className="primary" href={activity}>Open lab <ArrowRight size={17} /></a>
        </div></article>
      </main>
    </div>
  </div>
}

function LabHost({ identity, maxAllowedMission }: { identity: Identity; maxAllowedMission: number }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const sendGate = () => {
    const command: Gate = { type: 'OATHWELL_GATE', maxAllowedMission }
    frame.current?.contentWindow?.postMessage(command, location.origin)
  }
  useEffect(sendGate, [maxAllowedMission])
  useLayoutEffect(() => {
    function receive(event: MessageEvent) {
      if (event.source === frame.current?.contentWindow && event.origin === location.origin && isLabEvent(event.data))
        recordLabEvent(identity.id, event.data)
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [identity.id])
  return <main className="lab-host"><header><a href={'/' + identity.role}><ArrowLeft size={16} /> Workspace</a><span>AI Lifecycle Lab</span></header>
    <iframe title="Class 8 AI Lifecycle Lab" src={'/lab.html?workspace=' + encodeURIComponent(identity.id)} ref={frame} onLoad={sendGate} />
  </main>
}
