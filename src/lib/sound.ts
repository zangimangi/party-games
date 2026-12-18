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

function createContext(): AudioContext | null {
  try {
    if (!ctx) {
      const AC = window.AudioContext
        || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!AC) return null
      ctx = new AC()
      master = ctx.createGain()
      master.gain.value = 0.9
      // Compressor keeps stacked retro tones audible without clipping.
      const compressor = ctx.createDynamicsCompressor()
      master.connect(compressor)
      compressor.connect(ctx.destination)
    }
    return ctx
  } catch {
    return null
  }
}

/**
 * Create + resume the AudioContext inside a user-gesture handler and play a
 * silent buffer. Mobile browsers (iOS Safari / Android Chrome) only unlock
 * audio this way; without it the context stays suspended and stays silent.
 * Safe to call on every tap.
 */
export function unlockAudio() {
  const audio = createContext()
  if (!audio) return
  try {
    if (audio.state !== 'running') void audio.resume()
    const buffer = audio.createBuffer(1, 1, audio.sampleRate)
    const source = audio.createBufferSource()
    source.buffer = buffer
    source.connect(audio.destination)
    source.start(0)
  } catch { /* stay silent */ }
}

function ensureContext(): AudioContext | null {
  if (isMuted()) return null
  const audio = createContext()
  if (!audio) return null
  if (audio.state !== 'running') void audio.resume()
  return audio
}

type ToneOptions = { type?: OscillatorType; volume?: number; slideTo?: number }

function tone(freq: number, duration: number, delay = 0, options: ToneOptions = {}) {
  const audio = ensureContext()
  if (!audio || !master) return
  const schedule = () => {
    try {
      if (!master) return
      const start = audio.currentTime + delay
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      const peak = options.volume ?? 0.2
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
  if (audio.state === 'running') {
    schedule()
  } else {
    // Suspended (autoplay policy / iOS interruption): resume first, then
    // schedule, so the tone is not created into a frozen context and lost.
    audio.resume().then(schedule).catch(() => { /* stay silent */ })
  }
}

/** Avoid piling up the same short sound on rapid taps. */
function throttled(key: string, minIntervalMs: number): boolean {
  const now = performance.now()
  if (now - (lastPlayed.get(key) ?? 0) < minIntervalMs) return true
  lastPlayed.set(key, now)
  return false
}

export const sound = {
  unlock: unlockAudio,
  cursor() {
    if (throttled('cursor', 50)) return
    tone(880, 0.05, 0, { volume: 0.14 })
  },
  decide() {
    tone(660, 0.07)
    tone(990, 0.1, 0.07)
  },
  vote() {
    if (throttled('vote', 50)) return
    tone(520, 0.06, 0, { volume: 0.17 })
  },
  tick() {
    if (throttled('tick', 60)) return
    tone(1250, 0.03, 0, { volume: 0.1 })
  },
  reveal() {
    tone(784, 0.08)
    tone(1046, 0.12, 0.08)
  },
  /** Short ding when a result is shown (popup sound follows 1.5s later). */
  result() {
    tone(1046, 0.09, 0, { volume: 0.16 })
    tone(1568, 0.16, 0.09, { volume: 0.16 })
  },
  miss() {
    ;[392, 330, 262, 196].forEach((freq, i) => tone(freq, 0.14, i * 0.11, { volume: 0.2, type: 'triangle' }))
  },
  countdown() {
    tone(660, 0.09, 0, { volume: 0.18 })
  },
  go() {
    tone(990, 0.25, 0, { volume: 0.22 })
  },
}
