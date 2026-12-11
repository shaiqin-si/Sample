import { useMemo, useState } from 'react'
import {
  Activity,
  BookOpen,
  Check,
  ChevronRight,
  CircleCheck,
  ClipboardList,
  Flag,
  FlaskConical,
  Hand,
  History,
  Layers3,
  LockKeyhole,
  MessageSquare,
  Monitor,
  Pause,
  Play,
  Radio,
  School,
  Send,
  Snowflake,
  TriangleAlert,
  UnlockKeyhole,
  Users,
  WifiOff,
} from 'lucide-react'
import { currentSchool, schoolTracks, deskIds, gradeHistory, useDocument } from '../state/labStore'
import {
  endPeriod,
  pollChoices,
  seatState,
  startPeriod,
  stuckGroup,
  updatePeriod,
  type Period,
} from '../state/classroom'
import { chaptersFor } from '../state/curriculum'
import { Sheet, useClock } from './classroomUI'

type Panel = 'hint' | 'end' | 'poll' | null
const statusIcons = {
  Smooth: CircleCheck,
  'Needs help': TriangleAlert,
  'Hand raised': Hand,
  Done: Flag,
  Locked: LockKeyhole,
}
const tones = { Smooth: 'green', 'Needs help': 'amber', 'Hand raised': 'red', Done: 'blue', Locked: 'navy' }
export function Teacher({ email }: { email: string }) {
  const school=useDocument('schools',currentSchool())!
  const grade = useDocument('teachers', email)!.grade
  const period = useDocument('rooms', 'Lab-1')?.active ?? null
  const [section, setSection] = useState('A')
  const [substitute, setSubstitute] = useState('')
  const [guide, setGuide] = useState<'notes' | 'offline' | null>(null)
  const history = useMemo(() => gradeHistory(grade), [grade, period?.id])
  const own = period?.teacherEmail === email
  return (
    <main className="class-page">
      <div className="room-title">
        <div>
          <p className="school-line">
            <School size={16} /> {school.name}
          </p>
          <h1>Lab control room</h1>
        </div>
        <span className={'room-pill ' + (own ? 'live' : '')}>
          <i />
          {own ? 'Period live' : period ? 'Lab in use' : 'Lab available'}
        </span>
      </div>
      {own && period ? (
        <LiveRemote key={period.id} p={period} />
      ) : (
        <div className="prep-grid">
          <section className="room-card setup">
            <div className="mini-title">
              <Monitor /> Lab-1
            </div>
            <h2>Start a period</h2>
            <p>Connect the shared desks to your Class {grade} workspace.</p>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                void startPeriod(period?.id ?? null, grade, section, email, substitute)
              }}
            >
              <div className="form-grid">
                <label>
                  Class
                  <input value={'Class ' + grade} readOnly />
                </label>
                <label>
                  Section
                  <select aria-label="Section" value={section} onChange={(e) => setSection(e.target.value)}>
                    <option>A</option>
                    <option>B</option>
                  </select>
                </label>
              </div>
              <label>
                Covering teacher <small>(optional)</small>
                <input
                  value={substitute}
                  onChange={(e) => setSubstitute(e.target.value)}
                  maxLength={70}
                  placeholder="Teacher’s name"
                />
              </label>
              {period && (
                <p className="conflict">
                  <History size={18} />
                  Class {period.grade}
                  {period.section} is still open. Handover saves their period history.
                </p>
              )}
              {!schoolTracks(school).length && <p>Ask your administrator to enable an AI or CT track.</p>}
              <button className="primary" type="submit" disabled={!schoolTracks(school).length}>
                <Play size={16} />
                {period ? 'Save & take over Lab-1' : 'Start period'}
              </button>
            </form>
          </section>
          <aside className="prep-photo">
            <img src="/images/scene-hello.webp" alt="Students sharing a lab computer" />
            <div>
              <span>
                <FlaskConical size={16} /> Classroom lab
              </span>
              <strong>AI Project Lifecycle</strong>
              <p>11 missions · 25 shared desks</p>
            </div>
          </aside>
        </div>
      )}
      <section className="support-grid">
        <button className="resource" onClick={() => setGuide('notes')}>
          <span className="resource-icon">
            <BookOpen />
          </span>
          <span>
            <strong>Chapter cheat-sheet</strong>
            <small>2-minute teacher briefing</small>
          </span>
          <ChevronRight />
        </button>
        <button className="resource" onClick={() => setGuide('offline')}>
          <span className="resource-icon">
            <WifiOff />
          </span>
          <span>
            <strong>Unplugged backup</strong>
            <small>30-minute paper activity</small>
          </span>
          <ChevronRight />
        </button>
      </section>
      <section className="room-card recent">
        <div className="card-heading">
          <h2>Period history</h2>
          <History size={18} />
        </div>
        {history.map((log, i) => (
          <div className="history-row" key={log.started ?? i}>
            <span>
              <b>
                Class {log.grade}
                {log.section}
              </b>
              <small>{log.substitute ? 'Covering teacher · ' + log.substitute : 'Grade teacher'}</small>
            </span>
            <span>
              {log.date}
              <small>
                {log.minutes} min{log.handover ? ' · Handover' : ' · Saved'}
              </small>
            </span>
          </div>
        ))}
      </section>
      {guide && <TeachingGuide kind={guide} close={() => setGuide(null)} />}
    </main>
  )
}

function LiveRemote({ p }: { p: Period }) {
  const now = useClock()
  const [panel, setPanel] = useState<Panel>(null)
  const [desk, setDesk] = useState<string | null>(null)
  const school=useDocument('schools',currentSchool())!
  const chapters=chaptersFor(p.grade,schoolTracks(school))
  const [selectedChapter,setChapter]=useState('AI1')
  const chapter=chapters.find(c=>c.id===selectedChapter)?.id ?? chapters[0]?.id ?? ''
  const [hint, setHint] = useState('')
  const [question, setQuestion] = useState('How confident are you with this step?')
  const [announcement, setAnnouncement] = useState('')
  const change = (fn: (p: Period) => void) => updatePeriod(p.id, fn)
  const toggleFreeze = () =>
    change((v) => {
      v.frozen = !v.frozen
    })
  const toggleChapter = () =>
    change((v) => {
      v.open = v.open.includes(chapter) ? v.open.filter((c) => c !== chapter) : [...v.open, chapter]
    })
  const isOpen = p.open.includes(chapter)
  const radar = stuckGroup(p, now)
  const seats = Object.values(p.seats)
  const seat = desk ? p.seats[desk] : null
  const remaining = Math.max(0, Math.ceil(((p.poll?.ends ?? 0) - now) / 1000))
  const chapterTitle = chapters.find((c) => c.id === chapter)?.title
  return (
    <>
      <div className="period-strip">
        <span>
          <Radio /> Lab-1{' '}
          <b>
            Class {p.grade}
            {p.section}
          </b>
        </span>
        <span>
          <Users /> {p.substitute || 'Grade teacher'}
        </span>
        <span>
          <History /> {Math.max(0, Math.floor((now - p.started) / 60_000))} min
        </span>
      </div>
      {radar && !p.frozen && (
        <section className="radar" role="status">
          <Activity />
          <div>
            <strong>Misconception radar</strong>
            <p>
              {radar[1]} desks are stuck on {radar[0]}.
            </p>
          </div>
          <button onClick={toggleFreeze}>
            <Pause size={15} /> Pause class
          </button>
        </section>
      )}
      <div className="live-grid">
        <section className="room-card seat-card">
          <div className="card-heading">
            <div>
              <div className="mini-title">Lab-1</div>
              <h2>Seat heatmap</h2>
            </div>
            <span className="muted-stat">
              <Monitor size={16} />
              {seats.length} desks
            </span>
          </div>
          <div className="seat-grid">
            {deskIds.map((id) => {
              const status = seatState(p, p.seats[id]!)
              const Icon = statusIcons[status]
              return (
                <button
                  key={id}
                  className={'seat ' + tones[status]}
                  aria-label={id + ' · ' + status}
                  onClick={() => setDesk(id)}
                >
                  <Icon />
                  <b>{id}</b>
                </button>
              )
            })}
          </div>
          <ul className="seat-key">
            {(Object.keys(tones) as (keyof typeof tones)[]).map((label) => (
              <li key={label}>
                <i className={tones[label]} />
                {label}
              </li>
            ))}
          </ul>
        </section>
        <aside className="control-stack">
          <section className="room-card">
            <div className="card-heading">
              <h2>Chapter access</h2>
              <Layers3 size={19} />
            </div>
            <label className="class-label">
              Chapter
              <select aria-label="Chapter" value={chapter} onChange={(e) => setChapter(e.target.value)}>
                {chapters.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id} · {c.title}
                  </option>
                ))}
              </select>
            </label>
            <button className="room-action full" onClick={toggleChapter}>
              {isOpen ? <LockKeyhole /> : <UnlockKeyhole />}
              {isOpen ? 'Lock chapter' : 'Unlock chapter'}
            </button>
            <h3 className="control-title">Step gatekeeper</h3>
            <div className="segmented" role="group" aria-label="Step gatekeeper">
              {[3, 6, 11].map((n) => (
                <button
                  key={n}
                  className={p.gate === n ? 'selected' : ''}
                  aria-pressed={p.gate === n}
                  onClick={() =>
                    change((v) => {
                      v.gate = n
                    })
                  }
                >
                  {n === 11 ? 'Full lab' : 'Steps 1–' + n}
                </button>
              ))}
            </div>
          </section>
          <section className="room-card">
            <div className="card-heading">
              <h2>Pulse check</h2>
              <Activity size={19} />
            </div>
            {p.poll ? (
              <>
                <p>{p.poll.question}</p>
                <ul className="votes">
                  {pollChoices.map((label, i) => (
                    <li key={label}>
                      <span>{label}</span>
                      <strong>{Object.values(p.poll!.votes).filter((v) => v === i).length}</strong>
                    </li>
                  ))}
                </ul>
                <small>
                  {remaining ? remaining + 's left' : 'Poll closed'} · {Object.keys(p.poll.votes).length} of
                  25 desks voted
                </small>
              </>
            ) : (
              <p>Give each desk 15 seconds to tell you how it’s going.</p>
            )}
            <button className="room-action full" disabled={remaining > 0} onClick={() => setPanel('poll')}>
              <Radio />
              New pulse poll
            </button>
          </section>
        </aside>
      </div>
      <div className="remote-dock" aria-label="Teacher controls">
        <button className="freeze" onClick={toggleFreeze}>
          {p.frozen ? <Play /> : <Snowflake />}
          {p.frozen ? 'Resume all' : 'Freeze all'}
        </button>
        <button title={chapterTitle} onClick={toggleChapter}>
          {isOpen ? <LockKeyhole /> : <UnlockKeyhole />}
          {isOpen ? 'Lock' : 'Unlock'} {chapter}
        </button>
        <button onClick={() => setPanel('hint')}>
          <MessageSquare />
          Quick hint
        </button>
        <button onClick={() => setPanel('end')}>
          <ClipboardList />
          End period
        </button>
      </div>
      <p className="action-status" role="status">
        {announcement}
      </p>
      {desk && seat && (
        <Sheet title={desk} close={() => setDesk(null)}>
          <p className="sheet-sub">
            {seatState(p, seat)} · Class {p.grade}
            {p.section}
          </p>
          <dl className="seat-details">
            <div>
              <dt>Chapter</dt>
              <dd>{chapters.find((c) => c.id === seat.chapter)?.title}</dd>
            </div>
            <div>
              <dt>Current position</dt>
              <dd>
                {seat.lastActivity
                  ? 'Mission ' + seat.mission.slice(1) + ' · Step ' + seat.step
                  : 'Awaiting activity'}
              </dd>
            </div>
            <div>
              <dt>Mission progress</dt>
              <dd>{seat.pct}%</dd>
            </div>
            <div>
              <dt>Recorded mistakes</dt>
              <dd>{seat.mistakes}</dd>
            </div>
            {seat.reflection && (
              <div>
                <dt>Reflection</dt>
                <dd>{seat.reflection}</dd>
              </div>
            )}
          </dl>
          <div className="sheet-actions">
            <button
              className="room-action"
              disabled={!seat.hand && seat.mistakes === (seat.clearedMistakes ?? 0) && !seat.difficulty}
              onClick={() =>
                change((v) => {
                  const s = v.seats[desk]!
                  s.hand = false
                  s.difficulty = 0
                  s.clearedMistakes = s.mistakes
                  if (s.lastActivity) s.lastActivity = Date.now()
                })
              }
            >
              <Check />
              Clear alert
            </button>
            <button
              className="room-action"
              onClick={() =>
                change((v) => {
                  v.seats[desk]!.locked = !v.seats[desk]!.locked
                })
              }
            >
              {seat.locked ? <UnlockKeyhole /> : <LockKeyhole />}
              {seat.locked ? 'Unlock desk' : 'Lock desk'}
            </button>
          </div>
        </Sheet>
      )}
      {panel === 'end' && (
        <Sheet title="End & save period?" close={() => setPanel(null)}>
          <p>
            Save Class {p.grade}
            {p.section}’s desk progress and return Lab-1 to the waiting screen.
          </p>
          <div className="sheet-actions">
            <button className="room-action" onClick={() => setPanel(null)}>
              Keep teaching
            </button>
            <button className="primary" onClick={() => endPeriod(p.id)}>
              End & save period
            </button>
          </div>
        </Sheet>
      )}
      {panel === 'hint' && (
        <Sheet title="Broadcast quick hint" close={() => setPanel(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!hint.trim()) return
              void change((v) => {
                v.hint = { id: String(Date.now()), sent: Date.now(), text: hint.trim() }
              })
              setHint('')
              setPanel(null)
              setAnnouncement('Quick hint sent to Lab-1.')
            }}
          >
            <label className="class-label">
              Message to every desk
              <textarea
                autoFocus
                required
                maxLength={220}
                value={hint}
                onChange={(e) => setHint(e.target.value)}
                placeholder="What should students look at next?"
              />
            </label>
            <button className="primary" disabled={!hint.trim()}>
              <Send size={16} />
              Send hint
            </button>
          </form>
        </Sheet>
      )}
      {panel === 'poll' && (
        <Sheet title="Start a pulse check" close={() => setPanel(null)}>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!question.trim()) return
              void change((v) => {
                if (!v.poll || v.poll.ends <= Date.now())
                  v.poll = {
                    id: String(Date.now()),
                    question: question.trim(),
                    ends: Date.now() + 15000,
                    votes: {},
                  }
              })
              setPanel(null)
            }}
          >
            <label className="class-label">
              Question
              <input
                autoFocus
                required
                maxLength={120}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </label>
            <p>Responses: {pollChoices.join(' · ')}</p>
            <button className="primary" disabled={!question.trim()}>
              <Radio size={17} />
              Start 15-second poll
            </button>
          </form>
        </Sheet>
      )}
    </>
  )
}

function TeachingGuide({ kind, close }: { kind: 'notes' | 'offline'; close: () => void }) {
  return (
    <Sheet title={kind === 'notes' ? 'Chapter cheat-sheet' : 'Unplugged backup'} close={close}>
      {kind === 'notes' ? (
        <>
          <p className="sheet-sub">AI Project Lifecycle · 2-minute briefing</p>
          <ol className="guide-list">
            <li>
              <b>Define a testable goal.</b> Ask which outcome the school AI Club wants its score predictor to
              estimate.
            </li>
            <li>
              <b>Learn from examples.</b> Compare two labelled rows. Which inputs might help predict a result?
            </li>
            <li>
              <b>Test on fresh data.</b> Ask pairs to explain one missed prediction and propose a change.
            </li>
          </ol>
          <h3>Common pitfalls</h3>
          <p>
            A fixed rule is automation. A learned prediction can be wrong. Keep test examples out of training
            and check whether the examples represent everyone.
          </p>
        </>
      ) : (
        <>
          <p className="sheet-sub">30 minutes · Paper, pencils and pairs</p>
          <ol className="guide-list">
            <li>
              <b>0–5 min · Set the question.</b> Can the class predict how many tiffins a stall will sell on
              Friday?
            </li>
            <li>
              <b>5–15 min · Make the dataset.</b> In pairs, write six day-and-sales cards. Keep two hidden for
              testing.
            </li>
            <li>
              <b>15–25 min · Predict and test.</b> Swap four training cards with another pair. Predict the
              hidden values, uncover them and compare errors.
            </li>
            <li>
              <b>25–30 min · Reflect.</b> Name one missing input, such as a holiday. Explain how it might
              change the next prediction.
            </li>
          </ol>
        </>
      )}
    </Sheet>
  )
}
