import { useEffect, useState } from 'react'
import { ArrowLeft, FlaskConical, LayoutDashboard, LogOut, PanelLeft } from 'lucide-react'
import { ActivityFrame } from './ActivityFrame'
import { Teacher } from './Teacher'
import { Student } from './Student'
import { SaveNotice } from './classroomUI'
import './classroom.css'
import './leadership.css'
import { Admin } from './Admin'
import { Principal } from './Principal'
import { Showcase } from './Showcase'
import { recordLabEvent, useDocument, useDocuments } from '../state/labStore'
import { Brand } from './Gateway'
import type { Identity } from './session'

export function Workspace({ identity, logout }: { identity: Identity; logout: () => void }) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('oathwell.sidebar') === 'rail')
  const params = new URLSearchParams(location.search)
  const directory = useDocuments('schools')
  const schools = directory.filter((s) => s.status !== 'deleted')
  const [selectedSchool, setSelectedSchool] = useState(() => params.get('school') ?? 'greenwood')
  const school =
    identity.role === 'admin'
      ? (schools.find((s) => s.id === selectedSchool) ??
        schools.find((s) => s.id === 'greenwood') ??
        schools[0])
      : directory.find((s) => s.id === identity.schoolId)
  function selectSchool(id: string) {
    history.replaceState(null, '', '/admin?school=' + encodeURIComponent(id))
    setSelectedSchool(id)
  }
  const teacher = useDocument('teachers', identity.id)
  const lab = useDocument('labs', 'Lab-1')
  const home = '/' + identity.role
  const activity =
    home +
    '?view=' +
    (identity.role === 'admin' ? 'sandbox' : identity.role === 'principal' ? 'kiosk' : 'lab') +
    (identity.role === 'admin' && school ? '&school=' + encodeURIComponent(school.id) : '')
  const view = params.get('view')
  const previewLabel =
    identity.role === 'admin'
      ? 'Activity sandbox'
      : identity.role === 'principal'
        ? 'PTM kiosk'
        : 'AI Lifecycle Lab'
  const portal = { teacher: 'Teacher', principal: 'Principal', admin: 'Super Admin', student: 'Student PC' }[
    identity.role
  ]
  useEffect(() => {
    function key(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'b') {
        event.preventDefault()
        setCollapsed((c) => !c)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])
  useEffect(() => {
    localStorage.setItem('oathwell.sidebar', collapsed ? 'rail' : 'open')
  }, [collapsed])
  if (
    identity.role !== 'admin' &&
    (!school ||
      school.status === 'deleted' ||
      school.status === 'paused' ||
      (identity.role === 'teacher' && (!teacher || !school.grades.includes(teacher.grade))))
  ) {
    return (
      <main className="access-closed room-card">
        <Brand />
        <h1>Workspace unavailable</h1>
        <p>
          {school?.status === 'paused'
            ? 'Your school is paused.'
            : school?.status === 'deleted'
              ? 'This school has been removed.'
              : 'This account does not have access to the current school configuration.'}
        </p>
        <button className="primary" onClick={logout}>
          Return to sign in
        </button>
      </main>
    )
  }
  if (identity.role === 'teacher' && view === 'lab')
    return <LabHost identity={identity} maxAllowedMission={lab?.maxAllowedMission ?? 11} />
  if (
    school &&
    school.status !== 'deleted' &&
    ((identity.role === 'principal' && ['kiosk', 'lab'].includes(view ?? '')) ||
      (identity.role === 'admin' && ['sandbox', 'lab'].includes(view ?? '')))
  )
    return <Showcase school={school} kiosk={identity.role === 'principal'} />
  return (
    <div className={'shell ' + identity.role + '-shell' + (collapsed ? ' rail' : '')}>
      <aside className="sidebar">
        <Brand />
        <nav aria-label="Workspace navigation">
          <a
            href={
              identity.role === 'admin' && school ? home + '?school=' + encodeURIComponent(school.id) : home
            }
            aria-label="Overview"
            title="Overview"
            aria-current="page"
          >
            <LayoutDashboard />
            <span>Overview</span>
          </a>
          {identity.role !== 'student' && school && (
            <a href={activity} aria-label={previewLabel} title={previewLabel}>
              <FlaskConical />
              <span>{previewLabel}</span>
            </a>
          )}
        </nav>
        <button className="logout" onClick={logout} title="Sign out" aria-label="Sign out">
          <LogOut />
          <span>Sign out</span>
        </button>
      </aside>
      <div className="workspace">
        <header className="workspace-bar">
          <button
            aria-label="Toggle sidebar"
            aria-expanded={!collapsed}
            className="icon-btn collapse-toggle"
            onClick={() => setCollapsed(!collapsed)}
          >
            <PanelLeft />
          </button>
          <strong>{portal} portal</strong>
          <span>{identity.name}</span>
          <button className="mobile-signout" onClick={logout} aria-label="Sign out">
            <LogOut />
          </button>
        </header>
        {identity.role === 'teacher' ? (
          <Teacher email={identity.id} />
        ) : identity.role === 'student' ? (
          <Student desk={identity.id} />
        ) : identity.role === 'admin' ? (
          <Admin schools={schools} school={school} selectSchool={selectSchool} />
        ) : (
          <Principal school={school!} />
        )}
        <SaveNotice />
      </div>
    </div>
  )
}

function LabHost({ identity, maxAllowedMission }: { identity: Identity; maxAllowedMission: number }) {
  return (
    <main className="lab-host">
      <header>
        <a href={'/' + identity.role}>
          <ArrowLeft size={16} /> Workspace
        </a>
        <span>AI Lifecycle Lab</span>
      </header>
      <ActivityFrame
        workspace={identity.id}
        limit={maxAllowedMission}
        receive={(event) => recordLabEvent(identity.id, event)}
      />
    </main>
  )
}
