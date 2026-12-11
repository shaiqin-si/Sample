import { useState, type FormEvent } from 'react'
import {
  Activity,
  ArrowUpRight,
  Building2,
  Check,
  Copy,
  FlaskConical,
  KeyRound,
  Monitor,
  Pause,
  Play,
  Plus,
  Printer,
  RefreshCw,
  Settings2,
  Trash2,
} from 'lucide-react'
import { addSchool, changeSchool, rotateCode } from '../state/administration'
import { deskIds, grades, schoolTracks, useDocument, useDocuments, type School } from '../state/labStore'
import { KitPrint } from './PrintReports'
import { Sheet, useClock } from './classroomUI'

export function Admin({
  schools,
  school: s,
  selectSchool,
}: {
  schools: School[]
  school?: School
  selectSchool: (id: string) => void
}) {
  const [adding, setAdding] = useState(false)
  const active = schools.filter((s) => s.status !== 'paused').length
  return (
    <main className="exec-page">
      <header className="exec-head">
        <div>
          <p className="school-line">
            <Settings2 size={16} /> Academy administration
          </p>
          <h1>School management</h1>
        </div>
        <button className="primary" onClick={() => setAdding(true)}>
          <Plus size={17} />
          Add school
        </button>
      </header>
      <div className="directory-strip">
        <div>
          <Building2 />
          <span>
            <b>{schools.length}</b> schools
          </span>
        </div>
        <span>
          {active} active · {schools.length - active} paused
        </span>
      </div>
      {s ? (
        <>
          <div className="school-picker">
            <label className="class-label">
              Manage school
              <select value={s.id} onChange={(e) => selectSchool(e.target.value)}>
                {schools.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                    {s.status === 'paused' ? ' · Paused' : ''}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <SchoolPanel key={s.id} school={s} />
        </>
      ) : (
        <section className="room-card">
          <h2>Add your first school</h2>
          <p>Create a school to provision its grade accounts, pairing code and 25 desks.</p>
        </section>
      )}
      {adding && (
        <NewSchool
          close={() => setAdding(false)}
          added={(id) => {
            selectSchool(id)
            setAdding(false)
          }}
        />
      )}
    </main>
  )
}
function NewSchool({ close, added }: { close: () => void; added: (id: string) => void }) {
  const [name, setName] = useState(''),
    [domain, setDomain] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    try {
      added(await addSchool(name, domain.trim().toLowerCase()))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'School could not be saved.')
      setBusy(false)
    }
  }
  return (
    <Sheet title="Add school" close={close}>
      <form onSubmit={submit}>
        <label className="class-label">
          School name
          <input
            autoFocus
            required
            maxLength={72}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Riverdale Public School"
          />
        </label>
        <label className="class-label">
          Staff login domain
          <input
            required
            maxLength={80}
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="riverdale.edu"
          />
        </label>
        <p>Staff logins use this domain. The onboarding kit lists each account.</p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="primary" disabled={busy || !name.trim() || !domain.trim()}>
          Create school
        </button>
      </form>
    </Sheet>
  )
}
function SchoolPanel({ school: s }: { school: School }) {
  const lab = useDocument('labs', 'Lab-1', s.id)
  const [confirm, setConfirm] = useState<'delete' | 'pause' | null>(null)
  const [message, setMessage] = useState('')
  const tracks = schoolTracks(s)
  const paused = s.status === 'paused'
  const update = (fn: (old: School) => School) =>
    changeSchool(s.id, fn).catch(() => setMessage('School settings could not be saved.'))
  if (!lab) return <p>Loading lab configuration…</p>
  const code = lab.pairingCode
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setMessage('Pairing code copied.')
    } catch {
      setMessage('Select the pairing code to copy it manually.')
    }
  }
  return (
    <>
      <div className="lead-grid">
        <section className="room-card">
          <div className="card-heading">
            <div>
              <div className="mini-title">{s.board} · Lab-1</div>
              <h2>{s.name}</h2>
            </div>
            <span className={'room-pill ' + (!paused ? 'live' : '')}>
              <i />
              {paused ? 'Paused' : 'Active'}
            </span>
          </div>
          <h3 className="toggle-title">Grade access</h3>
          <div className="switch-group">
            {grades.map((g) => (
              <button
                aria-pressed={s.grades.includes(g)}
                key={g}
                onClick={() =>
                  update((old) => ({
                    ...old,
                    grades: old.grades.includes(g)
                      ? old.grades.filter((v) => v !== g)
                      : [...old.grades, g].sort(),
                  }))
                }
              >
                {s.grades.includes(g) && <Check size={13} />}Class {g}
              </button>
            ))}
          </div>
          <h3 className="toggle-title">Curriculum tracks</h3>
          <div className="switch-group">
            {(['AI', 'CT'] as const).map((t) => (
              <button
                key={t}
                aria-pressed={tracks.includes(t)}
                onClick={() =>
                  update((old) => {
                    const list = schoolTracks(old)
                    return { ...old, tracks: list.includes(t) ? list.filter((k) => k !== t) : [...list, t] }
                  })
                }
              >
                {tracks.includes(t) && <Check size={13} />}{' '}
                {t === 'AI' ? 'Artificial Intelligence' : 'Computational Thinking'}
              </button>
            ))}
          </div>
          <div className="lifecycle-actions">
            <button
              className="room-action"
              onClick={() => (paused ? update((old) => ({ ...old, status: 'active' })) : setConfirm('pause'))}
            >
              {paused ? <Play /> : <Pause />}
              {paused ? 'Resume school' : 'Pause school'}
            </button>
            <button className="danger-action" onClick={() => setConfirm('delete')}>
              <Trash2 size={16} /> Delete school
            </button>
          </div>
        </section>
        <aside className="room-card pairing-card">
          <KeyRound size={22} />
          <h2>Lab pairing code</h2>
          <p>Use this code for a new student desk.</p>
          <output aria-label="Current pairing code">{code}</output>
          <div className="inline-actions">
            <button className="room-action" onClick={copy}>
              <Copy />
              Copy code
            </button>
            <button
              className="room-action"
              onClick={async () => {
                try {
                  await rotateCode(s.id)
                  setMessage('Pairing code rotated. Existing desks stay paired.')
                } catch {
                  setMessage('Code rotation failed. Try again.')
                }
              }}
            >
              <RefreshCw />
              Rotate code
            </button>
          </div>
          <button className="print-kit" onClick={() => window.print()}>
            <Printer size={16} /> Print onboarding kit
          </button>
        </aside>
      </div>
      {message && (
        <p className="inline-status" role="status">
          {message}
        </p>
      )}
      <DeviceHealth school={s} />
      <a className="resource exec-resource" href={'/admin?view=sandbox&school=' + encodeURIComponent(s.id)}>
        <span className="resource-icon">
          <FlaskConical />
        </span>
        <span>
          <strong>Activity testing sandbox</strong>
          <small>Test missions and inspect lab events in a separate session.</small>
        </span>
        <ArrowUpRight />
      </a>
      <KitPrint school={s} code={code} />
      {confirm && (
        <Sheet
          title={confirm === 'delete' ? 'Delete school?' : 'Pause school?'}
          close={() => setConfirm(null)}
        >
          <p>
            {confirm === 'delete'
              ? 'Delete ' + s.name + ' and its saved periods, desks and pairing code from this browser?'
              : 'Save the active period and suspend staff and student access to ' + s.name + '?'}
          </p>
          <div className="sheet-actions">
            <button className="room-action" onClick={() => setConfirm(null)}>
              Cancel
            </button>
            <button
              className="primary"
              onClick={async () => {
                await update((old) => ({ ...old, status: confirm === 'delete' ? 'deleted' : 'paused' }))
                setConfirm(null)
              }}
            >
              {confirm === 'delete' ? 'Delete school permanently' : 'Confirm pause'}
            </button>
          </div>
        </Sheet>
      )}
    </>
  )
}
function DeviceHealth({ school }: { school: School }) {
  const docs = useDocuments('desks', school.id)
  const now = useClock(5000)
  const [selected, setSelected] = useState<string | null>(null)
  const status = (time?: number) => (!time ? 'No signal' : now - time <= 60000 ? 'Online' : 'Offline')
  const online = docs.filter((d) => status(d.lastSeen) === 'Online').length
  const device = docs.find((d) => d.id === selected)
  return (
    <section className="room-card">
      <div className="card-heading">
        <div>
          <div className="mini-title">Lab-1 · 25 desks</div>
          <h2>Device health</h2>
        </div>
        <span className="room-pill live">
          <Activity size={15} />
          {online} online
        </span>
      </div>
      <div className="device-grid">
        {deskIds.map((id) => {
          const d = docs.find((d) => d.id === id)
          const label = status(d?.lastSeen)
          return (
            <button
              key={id}
              aria-label={id + ' · ' + label}
              className={'device ' + (label === 'Online' ? 'online' : label === 'Offline' ? 'offline' : '')}
              onClick={() => setSelected(id)}
            >
              <Monitor size={16} />
              <b>{id}</b>
              <small>{label}</small>
            </button>
          )
        })}
      </div>
      <p className="metric-note">
        Online desks reported within the last minute. Open a desk to check its last signal.
      </p>
      {selected && (
        <Sheet title={selected + ' device health'} close={() => setSelected(null)}>
          <dl className="seat-details">
            <div>
              <dt>School</dt>
              <dd>{school.name}</dd>
            </div>
            <div>
              <dt>Lab</dt>
              <dd>Lab-1</dd>
            </div>
            <div>
              <dt>Connection</dt>
              <dd>{status(device?.lastSeen)}</dd>
            </div>
            <div>
              <dt>Last signal</dt>
              <dd>
                {device?.lastSeen ? new Date(device.lastSeen).toLocaleString('en-IN') : 'No signal recorded'}
              </dd>
            </div>
          </dl>
        </Sheet>
      )}
    </section>
  )
}
