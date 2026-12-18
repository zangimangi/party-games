import { useEffect, useState } from 'react'
import Home from './pages/Home'
import DiceGame from './games/dice/DiceGame'
import HighLowGame from './games/high-low/HighLowGame'
import MinorityGame from './games/minority/MinorityGame'
import RouletteGame from './games/roulette/RouletteGame'
import HiraganaWordGame from './games/hiragana-word/HiraganaWordGame'
import BetrayalGame from './games/betrayal/BetrayalGame'

function readRoute() { return window.location.hash.replace(/^#\/?/, '') || 'home' }
export default function App() {
  const [route, setRoute] = useState(readRoute)
  useEffect(() => { const update = () => setRoute(readRoute()); window.addEventListener('hashchange', update); return () => window.removeEventListener('hashchange', update) }, [])
  if (route === 'dice') return <DiceGame />
  if (route === 'high-low') return <HighLowGame />
  if (route === 'minority') return <MinorityGame />
  if (route === 'roulette') return <RouletteGame />
  if (route === 'hiragana-word') return <HiraganaWordGame />
  if (route === 'betrayal') return <BetrayalGame />
  return <Home onOpenGame={(game) => { window.location.hash = `/${game}` }} />
}
