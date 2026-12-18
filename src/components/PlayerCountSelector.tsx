import { sound } from '../lib/sound'

type Props = { value: number; onChange: (value: number) => void }

const MIN = 2
const MAX = 12

/** Player-count stepper (2–12), shown on the menu screen. Stored by usePlayerCount. */
export default function PlayerCountSelector({ value, onChange }: Props) {
  const set = (count: number) => {
    const next = Math.min(MAX, Math.max(MIN, count))
    if (next !== value) { sound.cursor(); onChange(next) }
  }
  return <div className="player-count-control">
    <span className="player-count-label">参加人数</span>
    <div className="stepper" role="group" aria-label="参加人数">
      <button
        type="button"
        className="stepper-button"
        aria-label="参加人数を減らす"
        disabled={value <= MIN}
        onClick={() => set(value - 1)}
      >−</button>
      <span className="stepper-value" aria-live="polite">{value}<small>人</small></span>
      <button
        type="button"
        className="stepper-button"
        aria-label="参加人数を増やす"
        disabled={value >= MAX}
        onClick={() => set(value + 1)}
      >＋</button>
    </div>
  </div>
}
