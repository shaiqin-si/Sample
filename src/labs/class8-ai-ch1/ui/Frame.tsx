import type { ReactNode } from 'react'
import { Compass, Star } from 'lucide-react'
import { useProgress } from '../core/store'
import { MISSIONS, TOTAL_STARS } from '../missions'
import css from './frame.module.css'

export function Frame({ title, children }: { title: string; children: ReactNode }) {
  const progress = useProgress()
  const done = MISSIONS.filter(m => progress.done[m.id]).length
  const stars = MISSIONS.reduce((sum, m) => sum + (progress.stars[m.id] ?? 0), 0)
  return <div className={css.frame}>
    <header className={css.bar} data-keep-pick="">
      <Compass size={26} /><div className={css.title}><small>Class 8 · AI Lifecycle Lab</small><h1>{title}</h1></div>
      <span>{done} of {MISSIONS.length} missions</span><progress value={done} max={MISSIONS.length} aria-label="Missions completed" />
      <b><Star size={16} /> {stars} / {TOTAL_STARS}</b>
    </header>
    <main className={css.content}>{children}</main>
  </div>
}
