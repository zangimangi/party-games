import type { ReactElement } from 'react'

// Original pixel-style game icons, drawn as SVG (no emoji, no borrowed art).
// Each icon shares the same 48x48 grid, black outline and arcade palette.

const INK = '#000'
const GOLD = '#f8c832'
const RED = '#e83a30'
const CYAN = '#38e1e1'
const PINK = '#f85898'
const GREEN = '#58c858'
const WHITE = '#f8f8f8'
const DARK = '#181820'

function RouletteIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <polygon points="24,1 19,8 29,8" fill={GOLD} stroke={INK} strokeWidth="2" />
      <circle cx="24" cy="26" r="18" fill={DARK} stroke={INK} strokeWidth="3" />
      <path d="M24 26 L24 8 A18 18 0 0 1 37 14 Z" fill={WHITE} />
      <path d="M24 26 L37 14 A18 18 0 0 1 42 26 Z" fill={RED} />
      <path d="M24 26 L42 26 A18 18 0 0 1 37 38 Z" fill={DARK} />
      <path d="M24 26 L37 38 A18 18 0 0 1 24 44 Z" fill={RED} />
      <path d="M24 26 L24 44 A18 18 0 0 1 11 38 Z" fill={DARK} />
      <path d="M24 26 L11 38 A18 18 0 0 1 6 26 Z" fill={RED} />
      <path d="M24 26 L6 26 A18 18 0 0 1 11 14 Z" fill={DARK} />
      <path d="M24 26 L11 14 A18 18 0 0 1 24 8 Z" fill={RED} />
      <circle cx="24" cy="26" r="6" fill={GOLD} stroke={INK} strokeWidth="2" />
    </svg>
  )
}

function DiceIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="7" y="7" width="34" height="34" fill={WHITE} stroke={INK} strokeWidth="3" />
      <rect x="7" y="34" width="34" height="7" fill="#cfd2dc" />
      <rect x="13" y="13" width="6" height="6" fill={DARK} />
      <rect x="29" y="13" width="6" height="6" fill={DARK} />
      <rect x="21" y="21" width="6" height="6" fill={RED} />
      <rect x="13" y="29" width="6" height="6" fill={DARK} />
      <rect x="29" y="29" width="6" height="6" fill={DARK} />
    </svg>
  )
}

function HighLowIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <polygon points="14,5 24,18 18,18 18,34 10,34 10,18 4,18" fill={CYAN} stroke={INK} strokeWidth="2.5" />
      <polygon points="34,43 24,30 30,30 30,14 38,14 38,30 44,30" fill={PINK} stroke={INK} strokeWidth="2.5" />
    </svg>
  )
}

function MajorityIcon() {
  // Balance scale: the heavier (majority) side sinks.
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="22" y="10" width="4" height="26" fill={GOLD} stroke={INK} strokeWidth="1.5" />
      <rect x="14" y="38" width="20" height="5" fill={GOLD} stroke={INK} strokeWidth="2" />
      <polygon points="4,14 44,8 44,13 4,19" fill={GOLD} stroke={INK} strokeWidth="2" />
      <circle cx="24" cy="12" r="4" fill={RED} stroke={INK} strokeWidth="2" />
      <path d="M8 17 L3 28 M8 17 L13 28" stroke={WHITE} strokeWidth="2.5" />
      <polygon points="1,28 15,28 11,35 5,35" fill={CYAN} stroke={INK} strokeWidth="2" />
      <path d="M40 11 L35 20 M40 11 L45 20" stroke={WHITE} strokeWidth="2.5" />
      <polygon points="33,20 47,20 43,27 37,27" fill={PINK} stroke={INK} strokeWidth="2" />
    </svg>
  )
}

function HiraganaIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <polygon points="14,36 14,44 24,36" fill={WHITE} stroke={INK} strokeWidth="2.5" />
      <rect x="5" y="6" width="38" height="31" fill={WHITE} stroke={INK} strokeWidth="3" />
      <rect x="5" y="31" width="38" height="6" fill="#cfd2dc" />
      <text x="24" y="31" textAnchor="middle" fontSize="24" fill={INK} fontFamily="'DotGothic16', sans-serif">あ</text>
      <rect x="36" y="2" width="5" height="5" fill={GREEN} stroke={INK} strokeWidth="1.5" />
    </svg>
  )
}

function BetrayalIcon() {
  // Cracked heart with a dagger through it.
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path
        d="M24 42 L8 27 A8 8 0 0 1 24 15 A8 8 0 0 1 40 27 Z"
        fill={RED} stroke={INK} strokeWidth="2.5"
      />
      <polyline points="24,16 20,23 27,28 22,36" fill="none" stroke={INK} strokeWidth="2.5" />
      <polygon points="38,3 33,16 29,13" fill="#dfe6f2" stroke={INK} strokeWidth="2" />
      <rect x="36" y="2" width="7" height="5" transform="rotate(38 39 4)" fill="#8a5a2a" stroke={INK} strokeWidth="1.5" />
    </svg>
  )
}

function SanrentanIcon() {
  // Podium with 1st / 2nd / 3rd places.
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="18" y="18" width="12" height="24" fill={GOLD} stroke={INK} strokeWidth="2.5" />
      <rect x="4" y="26" width="14" height="16" fill={CYAN} stroke={INK} strokeWidth="2.5" />
      <rect x="30" y="32" width="14" height="10" fill={PINK} stroke={INK} strokeWidth="2.5" />
      <text x="24" y="35" textAnchor="middle" fontSize="13" fill={INK} fontFamily="'Press Start 2P', monospace">1</text>
      <text x="11" y="40" textAnchor="middle" fontSize="11" fill={INK} fontFamily="'Press Start 2P', monospace">2</text>
      <text x="37" y="41" textAnchor="middle" fontSize="9" fill={INK} fontFamily="'Press Start 2P', monospace">3</text>
      <polygon points="24,2 26,8 32,8 27,12 29,18 24,14 19,18 21,12 16,8 22,8" fill={GOLD} stroke={INK} strokeWidth="1.5" />
    </svg>
  )
}

function ItoIcon() {
  // Number card: a dealt card showing 100 (numbers run 1-100).
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="12" y="6" width="32" height="24" fill={PINK} stroke={INK} strokeWidth="2.5" transform="rotate(8 28 18)" />
      <rect x="5" y="14" width="34" height="27" fill={WHITE} stroke={INK} strokeWidth="3" />
      <rect x="5" y="35" width="34" height="6" fill="#cfd2dc" />
      <text x="22" y="32" textAnchor="middle" fontSize="11" fill={INK} fontFamily="'Press Start 2P', monospace">100</text>
    </svg>
  )
}

function WordWolfIcon() {
  // Pixel wolf face with a speech bubble.
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <polygon points="30,20 30,30 38,30" fill={WHITE} stroke={INK} strokeWidth="2.5" />
      <rect x="24" y="3" width="21" height="19" fill={WHITE} stroke={INK} strokeWidth="2.5" />
      <rect x="29" y="9" width="4" height="4" fill={DARK} />
      <rect x="37" y="9" width="4" height="4" fill={DARK} />
      <polygon points="6,16 10,4 18,10" fill="#8a93a6" stroke={INK} strokeWidth="2.5" />
      <polygon points="30,16 26,4 18,10" fill="#8a93a6" stroke={INK} strokeWidth="2.5" />
      <polygon points="6,16 30,16 28,34 24,42 12,42 8,34" fill="#aab3c5" stroke={INK} strokeWidth="2.5" />
      <polygon points="12,30 24,30 24,42 12,42" fill={WHITE} />
      <polygon points="24,30 28,34 24,42" fill={WHITE} />
      <rect x="15" y="19" width="5" height="6" fill={DARK} />
      <rect x="24" y="19" width="5" height="6" fill={DARK} />
      <polygon points="18,31 24,31 21,36" fill={DARK} />
      <rect x="19" y="38" width="2.5" height="3" fill={DARK} />
      <rect x="23" y="38" width="2.5" height="3" fill={DARK} />
    </svg>
  )
}

function NanimonIcon() {
  // Pixel ojisan face: bald head, round glasses, white mustache.
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="10" y="5" width="28" height="34" fill="#f0c8a0" stroke={INK} strokeWidth="2.5" />
      <rect x="10" y="5" width="28" height="7" fill="#d8d8e0" stroke={INK} strokeWidth="2" />
      <circle cx="17" cy="22" r="5.5" fill="none" stroke={INK} strokeWidth="2.5" />
      <circle cx="31" cy="22" r="5.5" fill="none" stroke={INK} strokeWidth="2.5" />
      <rect x="22.5" y="21" width="3" height="2" fill={INK} />
      <rect x="18.5" y="20.5" width="3" height="3" fill={INK} />
      <rect x="29.5" y="20.5" width="3" height="3" fill={INK} />
      <path d="M16 31 Q24 27 32 31 Q30 36 24 35 Q18 36 16 31 Z" fill={WHITE} stroke={INK} strokeWidth="2" />
      <rect x="14" y="39" width="20" height="5" fill={RED} stroke={INK} strokeWidth="2" />
    </svg>
  )
}

const ICONS: Record<string, () => ReactElement> = {
  roulette: RouletteIcon,
  dice: DiceIcon,
  'high-low': HighLowIcon,
  minority: MajorityIcon,
  'hiragana-word': HiraganaIcon,
  betrayal: BetrayalIcon,
  sanrentan: SanrentanIcon,
  ito: ItoIcon,
  'word-wolf': WordWolfIcon,
  nanimon: NanimonIcon,
}

export default function GameIcon({ id }: { id: string }) {
  const Icon = ICONS[id]
  return Icon ? <Icon /> : null
}
