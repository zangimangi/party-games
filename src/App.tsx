import { useEffect, useState, type ReactNode } from 'react'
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
import UpdateBanner from './components/UpdateBanner'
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
  // The update check and banner live above every route (home, games,
  // settings), so an update is announced wherever the app was opened.
  let page: ReactNode
  if (route === 'dice') page = <DiceGame />
  else if (route === 'high-low') page = <HighLowGame />
  else if (route === 'minority') page = <MinorityGame />
  else if (route === 'roulette') page = <RouletteGame />
  else if (route === 'hiragana-word') page = <HiraganaWordGame />
  else if (route === 'betrayal') page = <BetrayalGame />
  else if (route === 'sanrentan') page = <SanrentanGame />
  else if (route === 'ito') page = <ItoNumberGame />
  else if (route === 'word-wolf') page = <WordWolfGame />
  else if (route === 'nanimon') page = <NanimonGame />
  else if (route === 'settings') page = <Settings />
  else page = <Home onOpenGame={(game) => { window.location.hash = `/${game}` }} />
  return <><UpdateBanner />{page}</>
}
