import { useEffect, useState } from 'react'
import Home from './pages/Home'
import DiceGame from './games/dice/DiceGame'
import HighLowGame from './games/high-low/HighLowGame'
import MinorityGame from './games/minority/MinorityGame'
import RouletteGame from './games/roulette/RouletteGame'
import HiraganaWordGame from './games/hiragana-word/HiraganaWordGame'
import BetrayalGame from './games/betrayal/BetrayalGame'
import SanrentanGame from './games/sanrentan/SanrentanGame'
import ItoNumberGame from './games/ito-number/ItoNumberGame'
import WordWolfGame from './games/word-wolf/WordWolfGame'
import NanimonGame from './games/nanimon/NanimonGame'
import Settings from './pages/Settings'
import { unlockAudio } from './lib/sound'

function readRoute() { return window.location.hash.replace(/^#\/?/, '') || 'home' }
export default function App() {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => { const update = () => setRoute(readRoute()); window.addEventListener('hashchange', update); return () => window.removeEventListener('hashchange', update) }, [])
  // Mobile browsers only unlock audio inside a user gesture: create/resume
  // the AudioContext synchronously on the first tap (and keep it unlocked).
  useEffect(() => {
    const unlock = () => unlockAudio()
    window.addEventListener('pointerdown', unlock)
    window.addEventListener('touchend', unlock)
    window.addEventListener('keydown', unlock)
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('touchend', unlock)
      window.removeEventListener('keydown', unlock)
    }
  }, [])
  if (route === 'dice') return <DiceGame />
  if (route === 'high-low') return <HighLowGame />
  if (route === 'minority') return <MinorityGame />
  if (route === 'roulette') return <RouletteGame />
  if (route === 'hiragana-word') return <HiraganaWordGame />
  if (route === 'betrayal') return <BetrayalGame />
  if (route === 'sanrentan') return <SanrentanGame />
  if (route === 'ito') return <ItoNumberGame />
  if (route === 'word-wolf') return <WordWolfGame />
  if (route === 'nanimon') return <NanimonGame />
  if (route === 'settings') return <Settings />
  return <Home onOpenGame={(game) => { window.location.hash = `/${game}` }} />
}
