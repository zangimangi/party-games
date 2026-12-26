// Pure game rules, kept separate from the screens so they can be checked directly.

/** Fisher-Yates shuffle of the 1-based player numbers [1..count]. */
export function shufflePlayers(count: number, random: () => number = Math.random): number[] {
  const players = Array.from({ length: Math.max(0, count) }, (_, i) => i + 1)
  for (let i = players.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[players[i], players[j]] = [players[j], players[i]]
  }
  return players
}

export type RouletteColor = 'red' | 'black' | 'white'

/** 13 sectors: white sector once, then red/black alternating. Sector 0 is centred on the pointer at rotation 0. */
export const ROULETTE_SECTORS: RouletteColor[] = [
  'white', 'red', 'black', 'red', 'black', 'red', 'black',
  'red', 'black', 'red', 'black', 'red', 'black',
]
export const ROULETTE_SECTOR_DEG = 360 / ROULETTE_SECTORS.length
export const ROULETTE_SPIN_MS = 3500

/** Extra clockwise rotation needed to bring `slot`'s centre back under the pointer. */
export function rouletteDelta(currentRotation: number, slot: number): number {
  const targetPhase = ((-slot * ROULETTE_SECTOR_DEG) % 360 + 360) % 360
  const currentPhase = ((currentRotation % 360) + 360) % 360
  return (targetPhase - currentPhase + 360) % 360
}

/** Which sector sits under the pointer for a given wheel rotation. */
export function rouletteColorAt(rotation: number): RouletteColor {
  const pointerAngle = ((-rotation % 360) + 360) % 360
  const slot = Math.round(pointerAngle / ROULETTE_SECTOR_DEG) % ROULETTE_SECTORS.length
  return ROULETTE_SECTORS[slot]
}

export function rouletteDrinkers(color: RouletteColor, votes: ('red' | 'black')[]): number {
  if (color === 'white') return votes.length
  return votes.filter((vote) => vote !== color).length
}

export function diceInitial(playerCount: number): number {
  return Math.min(playerCount * 5, 35)
}


export type HighLowVote = 'high' | 'low'
export type HighLowResult =
  | { kind: 'same'; drinkers: number }
  | { kind: 'decided'; correct: HighLowVote; drinkers: number }

export function judgeHighLow(base: number, next: number, votes: HighLowVote[]): HighLowResult {
  if (next === base) return { kind: 'same', drinkers: votes.length }
  const correct: HighLowVote = next > base ? 'high' : 'low'
  return { kind: 'decided', correct, drinkers: votes.filter((vote) => vote !== correct).length }
}

export type MajorityVote = 'a' | 'b'
export type MajorityResult = {
  kind: 'tie' | 'unanimous' | 'decided'
  /** Minority side: drinks this round. Empty on tie / unanimous. */
  drinkers: number[]
  aCount: number
  bCount: number
}

/**
 * Majority game round: everyone votes each round, the majority side
 * does not drink and the minority side drinks. No elimination; the
 * next question starts fresh with everyone. Ties and unanimous
 * rounds have no drinkers. `players` holds 1-based player numbers,
 * `votes` aligns with it.
 */
export function judgeMajority(players: number[], votes: MajorityVote[]): MajorityResult {
  const aPlayers = players.filter((_, i) => votes[i] === 'a')
  const bPlayers = players.filter((_, i) => votes[i] === 'b')
  const base = { aCount: aPlayers.length, bCount: bPlayers.length }
  if (aPlayers.length === bPlayers.length) {
    return { ...base, kind: 'tie', drinkers: [] }
  }
  if (aPlayers.length === 0 || bPlayers.length === 0) {
    return { ...base, kind: 'unanimous', drinkers: [] }
  }
  const aWins = aPlayers.length > bPlayers.length
  return { ...base, kind: 'decided', drinkers: aWins ? bPlayers : aPlayers }
}

export type BetrayalVote = 'cooperate' | 'betray'
export type BetrayalResult = {
  kind: 'all-cooperate' | 'solo-betray' | 'multi-betray'
  cooperators: number[]
  betrayers: number[]
  drinkers: number[]
}

/** `players` holds 1-based player numbers in turn order, `votes` aligns with it. */
export function judgeBetrayal(players: number[], votes: BetrayalVote[]): BetrayalResult {
  const cooperators = votes.flatMap((vote, i) => vote === 'cooperate' ? [players[i]] : [])
  const betrayers = votes.flatMap((vote, i) => vote === 'betray' ? [players[i]] : [])
  if (betrayers.length === 0) return { kind: 'all-cooperate', cooperators, betrayers, drinkers: cooperators }
  if (betrayers.length === 1) return { kind: 'solo-betray', cooperators, betrayers, drinkers: cooperators }
  return { kind: 'multi-betray', cooperators, betrayers, drinkers: betrayers }
}

export type SanrentanKind = 'sanrentan' | 'sanrenpuku' | 'nirentan' | 'pukpuku' | 'tan'

export const SANRENTAN_LABELS: Record<SanrentanKind, string> = {
  sanrentan: 'サンレンタン',
  sanrenpuku: 'サンレンプク',
  nirentan: 'ニレンタン',
  pukpuku: 'プクプク',
  tan: 'タン',
}

/**
 * Sanrentan hit check. `answer` and `guess` are ranked choice indexes
 * ([1st, 2nd, 3rd]). Returns the highest matching kind, or null on a miss.
 * Priority: sanrentan > sanrenpuku > nirentan > pukpuku > tan.
 */
export function judgeSanrentan(answer: number[], guess: number[]): SanrentanKind | null {
  if (answer.length !== 3 || guess.length !== 3) return null
  if (answer.every((choice, i) => guess[i] === choice)) return 'sanrentan'
  const overlap = guess.filter((choice) => answer.includes(choice)).length
  if (overlap === 3) return 'sanrenpuku'
  if (guess[0] === answer[0] && guess[1] === answer[1]) return 'nirentan'
  if (overlap === 2) return 'pukpuku'
  if (guess[0] === answer[0]) return 'tan'
  return null
}

export type SanrentanGuess = { player: number; picks: number[] }
export type SanrentanRoundResult = {
  results: { player: number; kind: SanrentanKind | null }[]
  /** True only when at least one guesser scored a full sanrentan. */
  anyHit: boolean
  /** Guessers who did not score sanrentan, plus the questioner when anyone did. */
  drinkers: number[]
}

/**
 * Round result for this app's drinking rule: guessers who hit nothing
 * drink, and if even one guesser hit, the questioner drinks too. The
 * questioner only stays safe when every guesser missed.
 */
export function judgeSanrentanRound(answer: number[], guesses: SanrentanGuess[], questioner: number): SanrentanRoundResult {
  const results = guesses.map((guess) => ({ player: guess.player, kind: judgeSanrentan(answer, guess.picks) }))
  // Only a full sanrentan (1st-2nd-3rd in exact order) counts as a hit;
  // sanrenpuku / nirentan / pukpuku / tan are shown as kinds but are misses.
  const anyHit = results.some((result) => result.kind === 'sanrentan')
  const drinkers = results.filter((result) => result.kind !== 'sanrentan').map((result) => result.player)
  if (anyHit) drinkers.push(questioner)
  return { results, anyHit, drinkers }
}

// Easy-to-answer kana only: no ゔ・ぢ・づ・ん・を.
export const HIRAGANA = [
  'あ', 'い', 'う', 'え', 'お',
  'か', 'き', 'く', 'け', 'こ', 'が', 'ぎ', 'ぐ', 'げ', 'ご',
  'さ', 'し', 'す', 'せ', 'そ', 'ざ', 'じ', 'ず', 'ぜ', 'ぞ',
  'た', 'ち', 'つ', 'て', 'と', 'だ', 'で', 'ど',
  'な', 'に', 'ぬ', 'ね', 'の',
  'は', 'ひ', 'ふ', 'へ', 'ほ', 'ば', 'び', 'ぶ', 'べ', 'ぼ', 'ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ',
  'ま', 'み', 'む', 'め', 'も',
  'や', 'ゆ', 'よ',
  'ら', 'り', 'る', 'れ', 'ろ',
  'わ',
]
const LENGTH_WEIGHTS = [3, 3, 4, 4, 4, 5, 5, 6]

/** ITO: deal `count` unique numbers from 1..100 (Fisher-Yates shuffle). */
export function drawItoNumbers(count: number, random: () => number = Math.random): number[] {
  const pool = Array.from({ length: 100 }, (_, i) => i + 1)
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  return pool.slice(0, Math.max(0, Math.min(100, count)))
}

/**
 * Word Wolf: pick two different words from one table of 8 close words.
 * Returns [majorityWord, wolfWord].
 */
export function pickWordWolfWords(words: string[], random: () => number = Math.random): [string, string] {
  const first = Math.floor(random() * words.length)
  let second = Math.floor(random() * (words.length - 1))
  if (second >= first) second += 1
  return [words[first], words[second]]
}

export type WordWolfResult = {
  /** Votes received per player number. */
  counts: Map<number, number>
  /** Players with the most votes (all of them on a tie). */
  topGetters: number[]
  topCount: number
  /** True when the wolf is among the top getters. */
  wolfCaught: boolean
  /** Wolf alone when caught; otherwise every citizen (all but the wolf). */
  drinkers: number[]
}

/**
 * Word Wolf judgement. `players` holds 1-based player numbers in turn
 * order, `votes` aligns with it and holds the player number each voter
 * picked. If the most-voted player is the wolf, the wolf drinks. If a
 * citizen was voted out instead, every citizen drinks and the wolf
 * stays safe.
 */
export function judgeWordWolf(players: number[], votes: number[], wolf: number): WordWolfResult {
  const counts = new Map<number, number>()
  for (const target of votes) counts.set(target, (counts.get(target) ?? 0) + 1)
  const topCount = players.reduce((max, player) => Math.max(max, counts.get(player) ?? 0), 0)
  const topGetters = players.filter((player) => (counts.get(player) ?? 0) === topCount && topCount > 0)
  const wolfCaught = topGetters.includes(wolf)
  const drinkers = wolfCaught ? [wolf] : players.filter((player) => player !== wolf)
  return { counts, topGetters, topCount, wolfCaught, drinkers }
}

export function pickHiraganaPrompt(random: () => number = Math.random): { hiragana: string; length: number } {
  return {
    hiragana: HIRAGANA[Math.floor(random() * HIRAGANA.length)],
    length: LENGTH_WEIGHTS[Math.floor(random() * LENGTH_WEIGHTS.length)],
  }
}
