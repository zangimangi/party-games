import type { ReactNode } from 'react'
import GameHeader from './GameHeader'

type Props = {
  title: string
  playerCount: number
  onReset: () => void
  children: ReactNode
}

export default function GameLayout({ title, playerCount, onReset, children }: Props) {
  return <>
    <div className="bulbs" aria-hidden="true" />
    <main className="game-page">
      <GameHeader title={title} playerCount={playerCount} onReset={onReset} />
      {children}
    </main>
  </>
}
