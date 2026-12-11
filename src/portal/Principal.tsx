import { useState } from 'react'
import {
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  ClipboardList,
  Clock3,
  GraduationCap,
  Printer,
  School as SchoolIcon,
  Users,
} from 'lucide-react'
import { grades, useDocuments, type PeriodLog, type School } from '../state/labStore'
import { addDays, dateLabel, gradeSummary, mondayOf, monthLabel, summarize } from '../state/reporting'
import { RoiPrint } from './PrintReports'

export function Principal({ school }: { school: School }) {
  const logs = useDocuments('periods', school.id)
  const today = new Date().toISOString().slice(0, 10)
  const [month, setMonth] = useState(today.slice(0, 7))
  const inMonth = logs.filter((p) => p.date.startsWith(month))
  const [grade, setGrade] = useState(6)
  const [week, setWeek] = useState(() =>
    mondayOf(
      logs
        .map((p) => p.date)
        .sort()
        .at(-1) ?? today,
    ),
  )
  const weeks = [...new Set([mondayOf(today), week, ...logs.map((p) => mondayOf(p.date))])].sort().reverse()
  const stats = summarize(inMonth)
  const audit = inMonth
    .filter((p) => p.substitute || p.handover)
    .sort((a, b) => (b.started ?? Date.parse(b.date)) - (a.started ?? Date.parse(a.date)))
  return (
    <main className="exec-page">
      <header className="exec-head">
        <div>
          <p className="school-line">
            <SchoolIcon size={16} />
            {school.name}
          </p>
          <h1>School overview</h1>
        </div>
        <button className="primary" onClick={() => window.print()}>
          <Printer size={16} /> Print monthly ROI
        </button>
      </header>
      <div className="period-filter">
        <div>
          <CalendarDays size={17} />
          <b>Reporting month</b>
        </div>
        <input
          type="month"
          aria-label="Reporting month"
          value={month}
          onChange={(e) => {
            if (/^\d{4}-\d{2}$/.test(e.target.value)) setMonth(e.target.value)
          }}
        />
      </div>
      <div className="exec-kpis">
        {[
          { label: 'Lab hours', value: stats.hours, Icon: Clock3 },
          { label: 'Active grades', value: stats.active, Icon: GraduationCap },
          { label: 'Average mastery', value: stats.mastery, Icon: BarChart3 },
          { label: 'Periods logged', value: stats.periods, Icon: ClipboardList },
        ].map(({ label, value, Icon }) => (
          <div key={label}>
            <div>
              <Icon size={17} />
              <span>{label}</span>
            </div>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      {!inMonth.length && (
        <p className="empty-note">
          No periods saved for {monthLabel(month)}. Choose another month to review earlier classes.
        </p>
      )}
      <div className="lead-grid">
        <section className="room-card">
          <div className="card-heading">
            <div>
              <div className="mini-title">Classes 3–8 · CBSE</div>
              <h2>Syllabus pace</h2>
            </div>
            <GraduationCap size={20} />
          </div>
          <p className="metric-note">Distinct chapters practised during the reporting month.</p>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Chapters</th>
                  <th>Coverage</th>
                  <th>Periods</th>
                </tr>
              </thead>
              <tbody>
                {grades.map((g) => {
                  const row = gradeSummary(inMonth, g)
                  return (
                    <tr key={g}>
                      <th>Class {g}</th>
                      <td>
                        {row.covered} / {row.total}
                      </td>
                      <td>
                        <span className="meter-pair">
                          <meter min="0" max="100" value={row.pace} aria-label={'Class ' + g + ' coverage'} />
                          {row.pace}%
                        </span>
                      </td>
                      <td>{row.periods}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
        <aside className="room-card comparison">
          <div className="card-heading">
            <h2>Section comparison</h2>
            <Users size={18} />
          </div>
          <label className="class-label">
            Compare sections
            <select value={grade} onChange={(e) => setGrade(+e.target.value)}>
              {grades.map((g) => (
                <option value={g} key={g}>
                  Class {g}
                </option>
              ))}
            </select>
          </label>
          {['A', 'B'].map((section) => {
            const r = gradeSummary(inMonth, grade, section)
            return (
              <div className="section-row" key={section}>
                <div>
                  <b>
                    {grade}
                    {section}
                  </b>
                  <strong>{r.pace}% coverage</strong>
                </div>
                <meter aria-label={grade + section + ' coverage'} min="0" max="100" value={r.pace} />
                <small>
                  {r.periods} periods · {r.minutes} lab minutes
                </small>
              </div>
            )
          })}
        </aside>
      </div>
      <section className="room-card">
        <div className="card-heading">
          <div>
            <div className="mini-title">Lab-1 · Monday to Saturday</div>
            <h2>Weekly lab timetable</h2>
          </div>
          <label className="class-label">
            <span className="sr-only">Timetable week</span>
            <select value={week} onChange={(e) => setWeek(e.target.value)}>
              {weeks.map((w) => (
                <option key={w} value={w}>
                  Week of {dateLabel(w)} {w.slice(0, 4)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <WeekTable logs={logs} week={week} />
        <small className="metric-note">Minutes of saved lab time by class and day.</small>
      </section>
      <div className="lead-grid">
        <section className="room-card">
          <div className="card-heading">
            <h2>Substitute & handover audit</h2>
            <ClipboardList size={18} />
          </div>
          {audit.length ? (
            <ul className="audit-list">
              {audit.map((p, i) => (
                <li key={p.snapshot?.id ?? i}>
                  <div>
                    <b>{p.substitute || 'Grade teacher'}</b>
                    <small>
                      Class {p.grade}
                      {p.section} · {p.handover ? 'Saved at handover' : 'Covered period'}
                    </small>
                  </div>
                  <span>
                    {dateLabel(p.date)}
                    <small>{p.minutes} min</small>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>No substitute or handover periods recorded this month.</p>
          )}
        </section>
        <a className="kiosk-link" href="/principal?view=kiosk">
          <img src="/images/scene-hello.webp" alt="" />
          <span>
            <small>Parent–teacher meeting</small>
            <strong>
              Open PTM kiosk <ArrowUpRight />
            </strong>
          </span>
        </a>
      </div>
      <small className="metric-note">
        Mastery averages earned stars across completed missions.{' '}
        {inMonth.some((p) => p.sample) && 'This month includes seeded demo periods.'}
      </small>
      <RoiPrint school={school} month={month} logs={inMonth} />
    </main>
  )
}
function WeekTable({ logs, week }: { logs: PeriodLog[]; week: string }) {
  const dates = Array.from({ length: 6 }, (_, i) => addDays(week, i))
  return (
    <div className="table-scroll">
      <table className="week-table">
        <thead>
          <tr>
            <th>Class</th>
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d, i) => (
              <th key={d}>
                {d}
                <small>{dates[i]!.slice(8)}</small>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grades.map((g) => (
            <tr key={g}>
              <th>{g}</th>
              {dates.map((d) => {
                const n = logs.filter((p) => p.grade === g && p.date === d).reduce((v, p) => v + p.minutes, 0)
                return (
                  <td
                    key={d}
                    className={n >= 60 ? 'busy' : n ? 'used' : ''}
                    title={`Class ${g} · ${d} · ${n} minutes`}
                  >
                    {n || '—'}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
