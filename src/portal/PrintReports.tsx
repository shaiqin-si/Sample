import { createPortal } from 'react-dom'
import { deskIds, grades, staffFor, type PeriodLog, type School } from '../state/labStore'
import { gradeSummary, monthLabel, summarize } from '../state/reporting'
import './print.css'

function Letterhead({ school, label }: { school: School; label: string }) {
  return (
    <header className="letterhead">
      <img src="/brand/logo.webp" alt="Oathwell Academy" />
      <div>
        <strong>Oathwell Academy</strong>
        <p>
          {school.name} · {school.board}
        </p>
      </div>
      <small>{label}</small>
    </header>
  )
}
export function RoiPrint({ school, month, logs }: { school: School; month: string; logs: PeriodLog[] }) {
  const stats = summarize(logs)
  const cover = logs.filter((p) => p.substitute)
  return createPortal(
    <article className="academy-print">
      <Letterhead school={school} label="School leadership" />
      <h1>Monthly AI Lab ROI Report</h1>
      <p>{monthLabel(month)} · Lab-1</p>
      <div className="print-kpis">
        {[
          ['Total lab hours', stats.hours],
          ['Active grades', stats.active],
          ['Average mastery', stats.mastery],
          ['Periods logged', stats.periods],
        ].map(([key, value]) => (
          <div key={key}>
            <b>{value}</b>
            <span>{key}</span>
          </div>
        ))}
      </div>
      <h2>CBSE syllabus pace</h2>
      <table>
        <thead>
          <tr>
            {['Class', 'Periods', 'Lab minutes', 'Chapters practised', 'Coverage', 'Avg mastery'].map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grades.map((g) => {
            const r = gradeSummary(logs, g)
            return (
              <tr key={g}>
                <td>{g}</td>
                <td>{r.periods}</td>
                <td>{r.minutes}</td>
                <td>
                  {r.covered} of {r.total}
                </td>
                <td>{r.pace}%</td>
                <td>{r.mastery}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <h2>Substitute & handover summary</h2>
      <p>
        {cover.length} periods covered by substitutes · {logs.filter((p) => p.handover).length} saved during a
        handover.
      </p>
      {!!cover.length && <p>Covering teachers: {[...new Set(cover.map((p) => p.substitute))].join(', ')}.</p>}
      <footer>
        Source: saved Lab-1 periods for {monthLabel(month)}. Coverage counts distinct practised chapters.
        Mastery is earned stars as a percentage of possible stars on completed missions. A dash indicates no
        scored missions.{logs.some((p) => p.sample) && ' Includes seeded demo periods.'}
      </footer>
    </article>,
    document.body,
  )
}
export function KitPrint({ school, code }: { school: School; code: string }) {
  return createPortal(
    <article className="academy-print">
      <section>
        <Letterhead school={school} label="School onboarding · 1 / 2" />
        <h1>School onboarding kit</h1>
        <p>Lab-1 · Staff access and shared computer setup</p>
        <div className="print-code">
          <small>Current lab pairing code</small>
          <b>{code}</b>
        </div>
        <h2>Staff credentials</h2>
        <table>
          <thead>
            <tr>
              <th>Account</th>
              <th>School email</th>
              <th>Password</th>
            </tr>
          </thead>
          <tbody>
            {staffFor(school).map((a) => (
              <tr key={a.email}>
                <td>{a.name}</td>
                <td>{a.email}</td>
                <td>{a.password}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <h2>Set up each desk</h2>
        <ol>
          <li>Open the academy portal and choose Student PC.</li>
          <li>Enter the pairing code above and select the PC number on the desk sticker.</li>
          <li>Enter the student workspace. The class appears when its teacher starts a period.</li>
        </ol>
      </section>
      <section className="sticker-page">
        <Letterhead school={school} label="Desk stickers · 2 / 2" />
        <h1>Lab-1 desk stickers</h1>
        <p>Cut along the dashed lines and attach one sticker to each computer.</p>
        <div className="sticker-grid">
          {deskIds.map((id) => (
            <div key={id}>
              <span>{school.name}</span>
              <b>{id}</b>
              <small>Lab-1 · {code}</small>
            </div>
          ))}
        </div>
      </section>
    </article>,
    document.body,
  )
}
