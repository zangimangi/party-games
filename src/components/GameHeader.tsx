import PlayerCountSelector from './PlayerCountSelector'
import ResetButton from './ResetButton'
import SoundToggle from './SoundToggle'
import { sound } from '../lib/sound'

type Props = {
  title: string
  playerCount?: number
  onPlayerCountChange?: (count: number) => void
  onReset: () => void
}

export default function GameHeader({ title, playerCount, onPlayerCountChange, onReset }: Props) {
  return <header className="game-header">
    <div className="game-header-row">
      <a className="back-button" href="#/" aria-label="メニューへ" onClick={() => sound.cursor()}>◀</a>
      <h1 className="game-title">{title}</h1>
      <SoundToggle />
    </div>
    <div className="game-controls">
      {playerCount !== undefined && onPlayerCountChange
        ? <PlayerCountSelector value={playerCount} onChange={onPlayerCountChange} />
        : <span />}
      <ResetButton onClick={onReset} />
    </div>
    {playerCount !== undefined && <p className="controls-note">人数を変えるとこのゲームはリセットされます</p>}
  </header>
}
