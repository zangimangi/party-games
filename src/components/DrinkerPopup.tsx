import { useEffect } from 'react'
import { sound } from '../lib/sound'

type Props = {
  /** Big pixel heading, e.g. 飲むのは / 飲む人なし / 指名できるのは */
  heading: string
  /** Names to show big (already resolved: registered name or ○人目). */
  names: string[]
  /** Optional small line under the names, e.g. the full member list. */
  sub?: string
  onNext: () => void
  nextLabel?: string
  onClose: () => void
}

/** Arcade-style modal that emphasises who drinks when a result is decided. */
export default function DrinkerPopup({ heading, names, sub, onNext, nextLabel = '次のラウンドへ', onClose }: Props) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="popup-overlay" onClick={onClose} role="presentation">
      <div
        className="popup-panel"
        role="dialog"
        aria-modal="true"
        aria-label={heading}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="popup-heading">{heading}</div>
        {names.length > 0 && (
          <div className="popup-names">
            {names.map((name, i) => (
              <div key={i} className="popup-name">{name}</div>
            ))}
          </div>
        )}
        {sub && <p className="popup-sub">{sub}</p>}
        <button
          type="button"
          className="button button-primary popup-next"
          onClick={() => { sound.decide(); onNext() }}
        >
          {nextLabel}
        </button>
        <button
          type="button"
          className="button button-quiet popup-close"
          onClick={() => { sound.cursor(); onClose() }}
        >
          とじる
        </button>
      </div>
    </div>
  )
}
