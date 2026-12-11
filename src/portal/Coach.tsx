import { useId, useState } from 'react'
import { orbReact } from '../brix/motion'
import { BookOpen, ChevronDown, Lightbulb } from 'lucide-react'
import './coach.css'

const terms = [
  ['Data', 'Examples a system can learn from.', 'Misalein jinse system seekhta hai.'],
  [
    'Model',
    'A learned pattern used to make predictions.',
    'Data se seekha hua pattern jo andaaza lagata hai.',
  ],
  ['Training', 'Learning a pattern from examples.', 'Misalon se pattern seekhna.'],
  ['Prediction', 'An estimate based on a learned pattern.', 'Seekhe hue pattern ke aadhar par andaaza.'],
  ['Testing', 'Checking predictions against fresh examples.', 'Nayi misalon par andaaze ko jaanchna.'],
  [
    'Bias',
    'A pattern of unfair or uneven results.',
    'Jab kuch groups ke liye nateeje baar-baar galat ya unfair hon.',
  ],
] as const
const analogies: Record<string, string> = {
  m1: 'Think of a tiffin seller checking past orders before deciding how much to cook.',
  m2: 'Plan a school fair stall. Pick a goal, try an idea, check the result and improve it.',
  m3: 'A timer waters every morning. A gardener changes the plan after checking the soil.',
  m4: 'A class survey answers only the questions you actually ask.',
  m5: 'A class register with duplicate names gives the wrong attendance total.',
  m6: 'Practising several worked examples helps you notice a rule for the next one.',
  m7: 'Check your practice with a fresh question you have never seen.',
  m8: 'After a missed shot, change one part of your technique and try again.',
  m9: 'A recipe tested at home still needs a plan before the canteen can serve it.',
  m10: 'A bus timetable needs checking again when traffic changes.',
  m11: 'Trace the project like a relay. Each stage hands its result to the next.',
}
export function CoachTools({
  mission,
  guided,
  onTier,
}: {
  mission: string
  guided: string
  onTier?: (level: number) => void
}) {
  const [level, setLevel] = useState(0)
  const [term, setTerm] = useState<number | null>(null)
  const id = useId()
  const hints = [
    'Read the goal above the activity. Find the picture, chart or label it mentions.',
    analogies[mission] ?? analogies.m1!,
    guided.replace(/<[^>]+>/g, ''),
  ]
  const labels = ['Visual nudge', 'Everyday analogy', 'Guided step']
  const show = (n: number) => {
    setLevel(n)
    if (n > 0) orbReact(n === 1 ? 'pointing' : n === 2 ? 'thinking' : 'encouraging')
    onTier?.(n)
  }
  return (
    <div className="coach-tools">
      {level > 0 && (
        <div className="coach-hint" role="status">
          <b>{labels[level - 1]}</b>
          <p>{hints[level - 1]}</p>
        </div>
      )}
      <button type="button" className="coach-action" onClick={() => show(level === 3 ? 0 : level + 1)}>
        <Lightbulb size={16} />
        {level === 3 ? 'Close hints' : labels[level] + ' · ' + (level + 1) + '/3'}
      </button>
      <details className="coach-gloss">
        <summary>
          <BookOpen size={15} /> AI glossary <ChevronDown size={13} />
        </summary>
        <div className="term-buttons">
          {terms.map(([name], i) => (
            <button
              key={name}
              type="button"
              aria-expanded={term === i}
              aria-describedby={term === i ? id : undefined}
              onClick={() => setTerm(i)}
              onFocus={() => setTerm(i)}
              onMouseEnter={() => setTerm(i)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setTerm(null)
              }}
            >
              {name}
            </button>
          ))}
        </div>
        {term !== null && (
          <div id={id} role="tooltip" className="term-tip">
            <b>English</b>
            <p>{terms[term]![1]}</p>
            <b>Hinglish</b>
            <p>{terms[term]![2]}</p>
          </div>
        )}
      </details>
    </div>
  )
}
