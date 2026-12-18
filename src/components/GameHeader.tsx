import ResetButton from './ResetButton'
import SoundToggle from './SoundToggle'
import { sound } from '../lib/sound'

type Props = {
  title: string
  playerCount: number
  onReset: () => void
}

export default function GameHeader({ title, playerCount, onReset }: Props) {
  return <header className="game-header">
    <div className="game-header-row">
      <a className="back-button" href="#/" aria-label="メニューへ" onClick={() => sound.cursor()}>◀</a>
      <h1 className="game-title">{title}</h1>
      <SoundToggle />
    </div>
    <div className="game-controls">
      <span className="player-display">PLAYER <b>{playerCount}</b></span>
      <ResetButton onClick={onReset} />
    </div>
  </header>
}
