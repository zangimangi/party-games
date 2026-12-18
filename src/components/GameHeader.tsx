import ResetButton from './ResetButton'
import SoundToggle from './SoundToggle'
import { sound } from '../lib/sound'

type Props = {
  title: string
  onReset: () => void
}

export default function GameHeader({ title, onReset }: Props) {
  return <header className="game-header">
    <div className="game-header-row">
      <a className="back-button" href="#/" aria-label="メニューへ" onClick={() => sound.cursor()}>◀</a>
      <h1 className="game-title">{title}</h1>
      <SoundToggle />
    </div>
    <div className="game-controls">
      <ResetButton onClick={onReset} />
    </div>
  </header>
}
