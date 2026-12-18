import { useState } from 'react'
import { loadMemberNames, saveMemberNames } from '../lib/members'

/** Member names (12 slots). Editing happens on the home screen; games read them. */
export function useMemberNames() {
  const [names, setNames] = useState<string[]>(loadMemberNames)

  const updateName = (index: number, value: string) => {
    setNames((current) => {
      const next = [...current]
      next[index] = value.slice(0, 10)
      saveMemberNames(next)
      return next
    })
  }

  return [names, updateName] as const
}
