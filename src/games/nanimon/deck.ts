// Deck construction for ナニモンナンジャ.
// Species are capped at 12 (the ojisan photo set); longer games grow by
// adding copies per species instead of more species to memorise.

export type PresetId = 'auto' | 'quick' | 'normal' | 'long'

export type DeckSpec = {
  types: number
  copies: number
  total: number
  minutes: number
}

/** Rough pace used on the setup screen: about 9 seconds per card. */
export function estimatedMinutes(total: number): number {
  return Math.round((total * 9) / 60)
}

export function deckSpecFor(preset: PresetId, playerCount: number): DeckSpec {
  let types: number
  let copies: number
  switch (preset) {
    case 'quick':
      types = 8; copies = 4; break
    case 'normal':
      types = 12; copies = 5; break
    case 'long':
      types = 12; copies = 10; break
    case 'auto':
    default:
      if (playerCount <= 3) { types = 8; copies = 5 }
      else if (playerCount <= 6) { types = 12; copies = 5 }
      else if (playerCount <= 9) { types = 12; copies = 8 }
      else { types = 12; copies = 10 }
      break
  }
  const total = types * copies
  return { types, copies, total, minutes: estimatedMinutes(total) }
}

/** Shuffled deck of species ids (0-based), each species exactly `copies` times. */
export function buildDeck(types: number, copies: number, rng: () => number = Math.random): number[] {
  const deck: number[] = []
  for (let species = 0; species < types; species++) {
    for (let i = 0; i < copies; i++) deck.push(species)
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}
