import type { ReactNode } from 'react'
import GameHeader from './GameHeader'

type Props = {
  title: string
  onReset: () => void
  children: ReactNode
}

export default function GameLayout({ title, onReset, children }: Props) {
  return <>
    <div className="bulbs" aria-hidden="true" />
    <main className="game-page">
      <GameHeader title={title} onReset={onReset} />
      {children}
    </main>
  </>
}
