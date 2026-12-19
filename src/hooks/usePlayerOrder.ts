import { useState } from 'react'
import { shufflePlayers } from '../lib/gameLogic'

/**
 * Turn order for one game session: the player numbers shuffled once
 * when the game screen is entered. Rounds inside the game keep this
 * order; leaving and re-entering the game shuffles again.
 */
export function usePlayerOrder(playerCount: number): number[] {
  const [order] = useState<number[]>(() => shufflePlayers(playerCount))
  return order
}
