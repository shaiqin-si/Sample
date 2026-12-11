import { useEffect, useId, useReducer, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'

export function useClock(interval = 1000, until = Infinity) {
  const [, tick] = useReducer((value: number) => value + 1, 0)
  useEffect(() => {
    if (Date.now() >= until) return
    const timer = window.setInterval(() => {
      tick()
      if (Date.now() >= until) clearInterval(timer)
    }, interval)
    return () => clearInterval(timer)
  }, [interval, until])
  return Date.now()
}
export function Sheet({
  title,
  close,
  children,
}: {
  title: string
  close?: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const id = useId()
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="class-sheet"
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        close?.()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close?.()
      }}
    >
      <section>
        <header>
          <h2 id={id}>{title}</h2>
          {close && (
            <button className="icon-btn" aria-label="Close dialog" onClick={close}>
              <X size={20} />
            </button>
          )}
        </header>
        {children}
      </section>
    </dialog>
  )
}
export function SaveNotice() {
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    const show = () => setFailed(true)
    window.addEventListener('oathwell-save-error', show)
    return () => window.removeEventListener('oathwell-save-error', show)
  }, [])
  return (
    failed && (
      <div className="class-toast" role="alert">
        This change could not be saved. Check browser storage and try again.{' '}
        <button onClick={() => setFailed(false)}>Dismiss</button>
      </div>
    )
  )
}
