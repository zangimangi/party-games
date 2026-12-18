// Retro (bit-style) sound effects generated with the Web Audio API.
// No audio files. Everything is best-effort: if audio is unavailable or
// blocked, the game simply stays silent.

const MUTE_KEY = 'party-games-muted'

let ctx: AudioContext | null = null
let master: GainNode | null = null
const lastPlayed = new Map<string, number>()

export function isMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

export function setMuted(muted: boolean) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
  } catch { /* storage may be unavailable */ }
}

function ensureContext(): AudioContext | null {
  if (isMuted()) return null
  try {
    if (!ctx) {
      const AC = window.AudioContext
        || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      ctx = new AC()
      master = ctx.createGain()
      master.gain.value = 0.5
      master.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') void ctx.resume()
    return ctx
  } catch {
    return null
  }
}

type ToneOptions = { type?: OscillatorType; volume?: number; slideTo?: number }

function tone(freq: number, duration: number, delay = 0, options: ToneOptions = {}) {
  const audio = ensureContext()
  if (!audio || !master) return
  try {
    const start = audio.currentTime + delay
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    const peak = options.volume ?? 0.12
    osc.type = options.type ?? 'square'
    osc.frequency.setValueAtTime(freq, start)
    if (options.slideTo) osc.frequency.exponentialRampToValueAtTime(options.slideTo, start + duration)
    gain.gain.setValueAtTime(peak, start)
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration)
    osc.connect(gain)
    gain.connect(master)
    osc.start(start)
    osc.stop(start + duration + 0.02)
  } catch { /* stay silent */ }
}

/** Avoid piling up the same short sound on rapid taps. */
function throttled(key: string, minIntervalMs: number): boolean {
  const now = performance.now()
  if (now - (lastPlayed.get(key) ?? 0) < minIntervalMs) return true
  lastPlayed.set(key, now)
  return false
}

export const sound = {
  cursor() {
    if (throttled('cursor', 50)) return
    tone(880, 0.05, 0, { volume: 0.07 })
  },
  decide() {
    tone(660, 0.07)
    tone(990, 0.1, 0.07)
  },
  vote() {
    if (throttled('vote', 50)) return
    tone(520, 0.06, 0, { volume: 0.09 })
  },
  tick() {
    if (throttled('tick', 60)) return
    tone(1250, 0.03, 0, { volume: 0.05 })
  },
  reveal() {
    tone(784, 0.08)
    tone(1046, 0.12, 0.08)
  },
  fanfare() {
    ;[523, 659, 784, 1046].forEach((freq, i) => tone(freq, 0.12, i * 0.09, { volume: 0.13 }))
    tone(1318, 0.22, 0.38, { volume: 0.13 })
  },
  miss() {
    ;[392, 330, 262, 196].forEach((freq, i) => tone(freq, 0.14, i * 0.11, { volume: 0.11, type: 'triangle' }))
  },
  countdown() {
    tone(660, 0.09, 0, { volume: 0.1 })
  },
  go() {
    tone(990, 0.25, 0, { volume: 0.13 })
  },
}
