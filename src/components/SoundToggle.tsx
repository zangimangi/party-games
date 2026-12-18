import { useState } from 'react'
import { isMuted, setMuted, sound } from '../lib/sound'

export default function SoundToggle() {
  const [muted, setMutedState] = useState(isMuted)
  const toggle = () => {
    const next = !muted
    setMuted(next)
    setMutedState(next)
    if (!next) sound.decide()
  }
  return <button
    type="button"
    className="sound-toggle"
    aria-pressed={!muted}
    aria-label={muted ? '音を出す' : '音を消す'}
    onClick={toggle}
  >
    音 {muted ? 'OFF' : 'ON'}
  </button>
}
