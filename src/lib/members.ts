// Optional member names, edited on the home (menu) screen only.
// Stored as a fixed 12-slot array so shrinking the player count keeps
// the hidden names, and growing it brings them back.

export const MEMBER_NAMES_KEY = 'party-games-member-names'
export const MAX_PLAYERS = 12
export const MAX_NAME_LENGTH = 10

function normalize(names: unknown): string[] {
  const list = Array.isArray(names) ? names : []
  return Array.from({ length: MAX_PLAYERS }, (_, i) => {
    const value = typeof list[i] === 'string' ? list[i] : ''
    return value.trim().slice(0, MAX_NAME_LENGTH)
  })
}

export function loadMemberNames(): string[] {
  try {
    const raw = localStorage.getItem(MEMBER_NAMES_KEY)
    return normalize(raw ? JSON.parse(raw) : [])
  } catch {
    return normalize([])
  }
}

export function saveMemberNames(names: string[]) {
  try {
    localStorage.setItem(MEMBER_NAMES_KEY, JSON.stringify(normalize(names)))
  } catch { /* storage may be unavailable */ }
}

/** Display name for a 1-based player number: the registered name, or 「○人目」. */
export function playerLabel(names: string[], player: number): string {
  const name = names[player - 1]?.trim()
  return name ? name : `${player}人目`
}

/** 「A・B・3人目」 style list, or 「なし」 when empty. */
export function playerListLabel(names: string[], players: number[]): string {
  return players.length ? players.map((player) => playerLabel(names, player)).join('・') : 'なし'
}
