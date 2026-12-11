import { useCallback, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, FlaskConical, LogOut, MonitorPlay, RotateCcw } from 'lucide-react'
import { chaptersFor } from '../state/curriculum'
import { schoolTracks, type School } from '../state/labStore'
import type { LabEvent } from '../labBridge'
import { ActivityFrame } from './ActivityFrame'
import { Brand } from './Gateway'

export function Showcase({ school, kiosk }: { school: School; kiosk: boolean }) {
  const [choice, setChoice] = useState(school.grades[0] ?? 3)
  const grade = school.grades.includes(choice) ? choice : school.grades[0]
  const tracks = schoolTracks(school)
  const chapters = grade ? chaptersFor(grade, tracks) : []
  const [selected, select] = useState<string | null>(null)
  const chapter = chapters.find((c) => grade + '/' + c.id === selected)
  const [limit, setLimit] = useState(11)
  const [run, setRun] = useState(0)
  const [latest, setLatest] = useState<LabEvent | null>(null)
  const receive = useCallback(
    (event: LabEvent) => {
      if (!kiosk) setLatest(event)
    },
    [kiosk],
  )
  const exit = kiosk ? '/principal' : '/admin?school=' + encodeURIComponent(school.id)
  function launch(id: string) {
    select(grade + '/' + id)
    setLatest(null)
    setLimit(11)
    if (kiosk && !document.fullscreenElement)
      void document.documentElement.requestFullscreen?.().catch(() => {})
  }
  return (
    <main className={'showcase ' + (chapter ? 'playing' : '')}>
      <header className="show-bar">
        <Brand />
        <span>{kiosk ? 'PTM live demo' : 'Activity sandbox'}</span>
        <a href={exit}>
          <LogOut size={15} />
          {kiosk ? 'Exit kiosk' : 'Exit sandbox'}
        </a>
      </header>
      {chapter ? (
        <>
          <div className="show-controls">
            <button className="room-action" onClick={() => select(null)}>
              <ArrowLeft />
              Chapters
            </button>
            <b>
              Class {grade} · {chapter.title}
            </b>
            {!kiosk && (
              <>
                <label>
                  Gate{' '}
                  <select
                    aria-label="Sandbox mission gate"
                    value={limit}
                    onChange={(e) => setLimit(+e.target.value)}
                  >
                    {[3, 6, 11].map((n) => (
                      <option value={n} key={n}>
                        Missions 1–{n}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  className="room-action"
                  onClick={() => {
                    setRun((r) => r + 1)
                    setLatest(null)
                  }}
                >
                  <RotateCcw />
                  Restart preview
                </button>
              </>
            )}
          </div>
          <ActivityFrame
            key={run + '/' + selected}
            preview
            workspace={kiosk ? 'ptm-kiosk' : 'admin-sandbox'}
            limit={limit}
            receive={receive}
          />
          {!kiosk && (
            <p className="event-line" role="status">
              <FlaskConical size={15} />
              {latest
                ? `${latest.type.replace('OATHWELL_', '')} · Mission ${latest.missionId.slice(1)} · ${'stars' in latest ? latest.stars + ' stars' : 'Step ' + latest.step + ' · ' + ('pct' in latest ? latest.pct + '%' : latest.mistakes + ' mistakes')}`
                : 'Waiting for the first mission event'}
            </p>
          )}
        </>
      ) : (
        <div className="show-body">
          <section className="show-hero">
            <div>
              <p>
                <MonitorPlay size={16} />
                {school.name}
              </p>
              <h1>{kiosk ? 'Explore the AI lab' : 'Activity testing sandbox'}</h1>
              <p>
                {kiosk
                  ? 'Join the school AI Club and take a project from an idea to a prediction.'
                  : 'Play a chapter, test mission gates and inspect events. Preview progress lasts for this session.'}
              </p>
            </div>
            <img src="/images/scene-hello.webp" alt="Students exploring a project together" />
          </section>
          <section className="room-card">
            <div className="card-heading">
              <h2>Choose a chapter</h2>
              {grade && (
                <label className="class-label">
                  <span className="sr-only">Preview class</span>
                  <select
                    aria-label="Preview class"
                    value={grade}
                    onChange={(e) => setChoice(+e.target.value)}
                  >
                    {school.grades.map((g) => (
                      <option key={g} value={g}>
                        Class {g}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            {!chapters.length && (
              <p>Enable a grade and curriculum track in school management to make chapters available.</p>
            )}
            <div className="preview-list">
              {chapters.map((c) => (
                <button key={c.id} onClick={() => launch(c.id)}>
                  <BookOpen />
                  <span>
                    <small>{c.label}</small>
                    <strong>{c.title}</strong>
                  </span>
                  <ArrowRight />
                </button>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
