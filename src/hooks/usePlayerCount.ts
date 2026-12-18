import { useCallback, useEffect, useState } from 'react'
import { MAX_PLAYERS } from '../lib/members'

const STORAGE_KEY = 'party-games-player-count'
const MIN_PLAYERS = 2

function clampCount(value: number): number {
  return Math.min(MAX_PLAYERS, Math.max(MIN_PLAYERS, Math.round(value)))
}

export function usePlayerCount() {
  const [playerCount, setPlayerCountState] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_KEY))
      return Number.isInteger(saved) && saved >= MIN_PLAYERS ? clampCount(saved) : 4
    } catch { return 4 }
  })

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, String(playerCount)) } catch { /* storage may be unavailable */ }
  }, [playerCount])

  const setPlayerCount = useCallback((count: number) => {
    setPlayerCountState(clampCount(count))
  }, [])

  return [playerCount, setPlayerCount] as const
}
