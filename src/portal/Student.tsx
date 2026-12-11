import { useCallback, useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  CircleCheck,
  FlaskConical,
  Hand,
  LockKeyhole,
  MessageSquare,
  Monitor,
  Radio,
  School,
  Snowflake,
  Sparkles,
  WifiOff,
} from 'lucide-react'
import { Orb } from '../brix/Orb'
import { currentSchool, schoolTracks, readDocument, putDocument, useDocument } from '../state/labStore'
import { pollChoices, recordStudentEvent, updatePeriod, type Period, type Seat } from '../state/classroom'
import { chaptersFor } from '../state/curriculum'
import { DAYS, guessNext, WEEKS } from '../labs/class8-ai-ch1/learn/average'
import { CoachTools } from './Coach'
import { Sheet, useClock } from './classroomUI'
import { ActivityFrame } from './ActivityFrame'

function SaveBadge() {
  const [online, setOnline] = useState(navigator.onLine)
  useEffect(() => {
    const status = () => setOnline(navigator.onLine)
    window.addEventListener('online', status)
    window.addEventListener('offline', status)
    return () => {
      window.removeEventListener('online', status)
      window.removeEventListener('offline', status)
    }
  }, [])
  return (
    <span className="save-badge" role="status" title="Progress is saved on this device, including while offline.">
      {online ? <CircleCheck /> : <WifiOff />}
      {online ? 'Auto-save on' : 'Offline · Saved locally'}
    </span>
  )
}

export function Student({ desk }: { desk: string }) {
  const schoolId = currentSchool()
  const school = useDocument('schools', schoolId)!
  useEffect(() => {
    function beat() {
      const configured = readDocument('schools', schoolId)
      const device = readDocument('desks', desk, schoolId)
      if (navigator.onLine && configured && configured.status !== 'deleted' && configured.status !== 'paused' && device)
        putDocument('desks', desk, { ...device, lastSeen: Date.now() }, schoolId)
    }
    beat()
    const timer = window.setInterval(beat, 20_000)
    window.addEventListener('online', beat)
    return () => {
      clearInterval(timer)
      window.removeEventListener('online', beat)
    }
  }, [desk, schoolId])
  const period = useDocument('rooms', 'Lab-1')?.active
  if (!period)
    return (
      <main className="class-page">
        <div className="room-title">
          <div>
            <p className="school-line">
              <School size={16} /> {school.name}
            </p>
            <h1>Shared computer</h1>
          </div>
          <SaveBadge />
        </div>
        <section className="waiting room-card">
          <span className="room-pill">
            <Monitor size={15} /> Lab-1 · {desk}
          </span>
          <Orb size={140} state="hello" />
          <h2>Waiting for your teacher</h2>
          <p>Your class and chapters will appear here when the period starts.</p>
          <span className="paired-ok">
            <Check size={16} /> Desk paired
          </span>
        </section>
      </main>
    )
  return <ActiveStudent key={period.id + desk} p={period} desk={desk} />
}

function ActiveStudent({ p, desk }: { p: Period; desk: string }) {
  const seat = p.seats[desk]!
  const school=useDocument('schools',currentSchool())!
  const chapters = chaptersFor(p.grade,schoolTracks(school))
  const key = 'oathwell.open-chapter/' + p.id + '/' + desk
  const [selected, setSelected] = useState<string | null>(() => sessionStorage.getItem(key))
  const [bonus, setBonus] = useState(false)
  const [dismissedHint, setDismissedHint] = useState('')
  const [showReflection, setShowReflection] = useState(true)
  const now = useClock(250, Math.max(p.poll?.ends ?? 0, seat.finishedAt + 15000, (p.hint?.sent ?? 0) + 15000))
  const change = (fn: (s: Seat, period: Period) => void) =>
    updatePeriod(p.id, (v) => {
      const s = v.seats[desk]!
      if (!s.locked && !v.frozen) fn(s, v)
    })
  const activeChapter =
    selected && p.open.includes(selected) ? chapters.find((c) => c.id === selected) : undefined
  const frozen = p.frozen || seat.locked
  const poll = p.poll
  const showPoll = !!poll && poll.ends > now && poll.votes[desk] === undefined
  const reflectionLeft = Math.max(0, Math.ceil((seat.finishedAt + 15000 - now) / 1000))
  const reflect = !!seat.finishedAt && !seat.reflection && showReflection && reflectionLeft > 0
  const hint = p.hint
  const closeLab = useCallback(() => {
    setSelected(null)
    sessionStorage.removeItem(key)
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
  }, [key])
  useEffect(() => {
    if (selected && !activeChapter) closeLab()
  }, [selected, activeChapter, closeLab])
  useEffect(
    () => () => {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {})
    },
    [],
  )
  function launch(id: string) {
    if (frozen || !p.open.includes(id)) return
    setSelected(id)
    sessionStorage.setItem(key, id)
    void change((s) => {
      s.chapter = id
      s.lastActivity = Date.now()
    })
    void document.documentElement.requestFullscreen?.().catch(() => {})
  }
  const receive = useCallback(
    (event: Parameters<typeof recordStudentEvent>[3]) => {
      if (selected) void recordStudentEvent(p.id, desk, selected, event)
    },
    [p.id, desk, selected],
  )
  const raise = (
    <button
      className="room-action"
      disabled={seat.hand || frozen}
      onClick={() =>
        change((s) => {
          s.hand = true
        })
      }
    >
      <Hand />
      {seat.hand ? 'Hand raised' : 'Raise hand'}
    </button>
  )
  const demo = (
    <details className="demo-controls">
      <summary>
        Demo sync controls <ChevronDown size={13} />
      </summary>
      <div>
        <button
          disabled={frozen || !p.open.length}
          onClick={() =>
            change((s, v) => {
              if (!v.open.length) return
              s.chapter = activeChapter?.id ?? v.open[0]!
              s.mistakes += 3
              s.difficulty += 3
              s.pct = 0
              s.lastActivity = Date.now()
            })
          }
        >
          Simulate 3 mistakes
        </button>
        <button
          disabled={frozen || !!seat.finishedAt || !p.open.length}
          onClick={() =>
            change((s, v) => {
              if (!v.open.length) return
              s.chapter = activeChapter?.id ?? v.open[0]!
              for (let i = 1; i <= 11; i++) s.stars[s.chapter + '/m' + i] = 3
              s.finishedAt = Date.now()
              s.mission = 'm11'
              s.step = 1
              s.pct = 100
              s.difficulty = 0
              s.hand = false
              s.lastActivity = Date.now()
            })
          }
        >
          Instant complete
        </button>
      </div>
    </details>
  )
  return (
    <>
      {activeChapter ? (
        <div className="student-lab">
          <header>
            <button className="room-action" onClick={closeLab}>
              <ArrowLeft />
              Classroom
            </button>
            <b>{activeChapter.title}</b>
            <SaveBadge />
            {seat.finishedAt > 0 && (
              <button className="room-action" onClick={() => setBonus(true)}>
                <Sparkles />
                Bonus sandbox
              </button>
            )}
            {raise}
            {demo}
          </header>
          <div className="activity-container" inert={frozen || showPoll || reflect || bonus}>
            <ActivityFrame
              workspace={[p.id, desk, activeChapter.id].join('/')}
              limit={p.gate}
              receive={receive}
              student
            />
          </div>
        </div>
      ) : (
        <main className="class-page">
          <div className="room-title">
            <div>
              <p className="school-line">
                <School size={16} /> {school.name}
              </p>
              <h1>
                Class {p.grade}
                {p.section} classroom
              </h1>
            </div>
            <SaveBadge />
          </div>
          <div className="period-strip">
            <span>
              <Radio />
              Period live
            </span>
            <span>
              <Monitor /> Lab-1 · {desk}
            </span>
            {raise}
          </div>
          <div className="student-grid">
            <section className="room-card chapter-list">
              <div className="card-heading">
                <h2>Your chapters</h2>
                <span className="muted-stat">{p.open.length} open</span>
              </div>
              {chapters.map((c) => (
                <button
                  key={c.id}
                  className={'chapter-row ' + (p.open.includes(c.id) ? 'available' : '')}
                  disabled={!p.open.includes(c.id) || frozen}
                  onClick={() => launch(c.id)}
                >
                  <span className="chapter-icon">
                    {p.open.includes(c.id) ? <BookOpen /> : <LockKeyhole />}
                  </span>
                  <span>
                    <small>{c.label}</small>
                    <b>{c.title}</b>
                  </span>
                  <span className="chapter-status">
                    {p.open.includes(c.id) ? (
                      <>
                        Open lab <ArrowRight size={14} />
                      </>
                    ) : (
                      'Locked'
                    )}
                  </span>
                </button>
              ))}
            </section>
            <aside className="control-stack">
              <section className="room-card student-coach">
                <Orb listen size={84} state={seat.hand ? 'listening' : 'curious'} />
                <h2>Ask BRIX</h2>
                <p>Need a hand with the AI lab?</p>
                <CoachTools
                  mission={seat.mission}
                  guided="Open a chapter, choose an available mission on the ring, then follow its first task."
                />
              </section>
              <section className="room-card">
                <div className="card-heading">
                  <h2>Bonus sandbox</h2>
                  <FlaskConical size={18} />
                </div>
                <p>
                  {seat.finishedAt
                    ? 'Try a new set of training data.'
                    : 'Finish all 11 missions in a chapter to experiment with the predictor.'}
                </p>
                <button
                  disabled={!seat.finishedAt}
                  className="room-action full"
                  onClick={() => setBonus(true)}
                >
                  {seat.finishedAt ? <Sparkles /> : <LockKeyhole />}
                  {seat.finishedAt ? 'Open bonus sandbox' : 'Sandbox locked'}
                </button>
              </section>
            </aside>
          </div>
          {demo}
        </main>
      )}
      {hint && hint.id !== dismissedHint && now - hint.sent < 15000 && (
        <div className="class-toast" role="status">
          <MessageSquare />
          <span>
            <b>Teacher hint</b>
            {hint.text}
          </span>
          <button onClick={() => setDismissedHint(hint.id)}>Dismiss</button>
        </div>
      )}
      {frozen && !showPoll ? (
        <Sheet title={p.frozen ? 'Eyes on teacher' : 'Desk locked'}>
          <div className="freeze-notice">
            {p.frozen ? <Snowflake /> : <LockKeyhole />}
            <p>
              {p.frozen
                ? 'Look up from the screen. Your teacher has paused the class.'
                : 'Your teacher has paused this desk.'}{' '}
              Your activity will resume here.
            </p>
          </div>
        </Sheet>
      ) : showPoll && poll ? (
        <Sheet title="Live pulse check">
          <div className="time-pill">
            <Radio size={15} />
            {Math.max(0, Math.ceil((poll.ends - now) / 1000))}s left
          </div>
          <h3>{poll.question}</h3>
          <div className="choice-list">
            {pollChoices.map((label, i) => (
              <button
                key={label}
                onClick={() =>
                  updatePeriod(p.id, (v) => {
                    if (
                      v.poll?.id === poll.id &&
                      v.poll.ends > Date.now() &&
                      v.poll.votes[desk] === undefined
                    )
                      v.poll.votes[desk] = i
                  })
                }
              >
                {label}
                <ArrowRight size={15} />
              </button>
            ))}
          </div>
        </Sheet>
      ) : reflect ? (
        <Sheet title="One quick reflection" close={() => setShowReflection(false)}>
          <span className="time-pill">{reflectionLeft}s left</span>
          <p>What helped your team most?</p>
          <div className="choice-list">
            {['Spotting a pattern', 'Testing an idea', 'Working together'].map((label) => (
              <button
                key={label}
                onClick={() =>
                  change((s) => {
                    if (!s.reflection && Date.now() < s.finishedAt + 15000) s.reflection = label
                  })
                }
              >
                {label}
                <Check size={15} />
              </button>
            ))}
          </div>
        </Sheet>
      ) : bonus && seat.finishedAt > 0 ? (
        <BonusSandbox close={() => setBonus(false)} />
      ) : null}
    </>
  )
}
function BonusSandbox({ close }: { close: () => void }) {
  const [orders, setOrders] = useState(25)
  const [look, setLook] = useState(2)
  const sample = WEEKS.map((week, index) =>
    index === WEEKS.length - 1 ? week.map((n, i) => (i === 3 ? orders : n)) : week,
  )
  const prediction = guessNext(sample, look)[3]
  return (
    <Sheet title="Tiffin forecast sandbox" close={close}>
      <p>
        Experiment with Nani’s order history. Watch the forecast change when the model learns from different
        examples.
      </p>
      <label className="class-label">
        Latest Thursday orders · {orders}
        <input type="range" min="5" max="60" value={orders} onChange={(e) => setOrders(+e.target.value)} />
      </label>
      <label className="class-label">
        Training window
        <select aria-label="Training window" value={look} onChange={(e) => setLook(+e.target.value)}>
          {[1, 2, 3, 4, 5].map((n) => (
            <option key={n} value={n}>
              {n} recent {n === 1 ? 'week' : 'weeks'}
            </option>
          ))}
        </select>
      </label>
      <div className="forecast">
        <small>Predicted orders · {DAYS[3]}</small>
        <output>{prediction} tiffins</output>
      </div>
    </Sheet>
  )
}
