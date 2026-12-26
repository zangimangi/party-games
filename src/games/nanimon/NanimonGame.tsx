import { useCallback, useMemo, useState } from 'react'
import DrinkerPopup from '../../components/DrinkerPopup'
import GameLayout from '../../components/GameLayout'
import { useDelayedPopup } from '../../hooks/useDelayedPopup'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { playerLabel, playerListLabel } from '../../lib/members'
import { sound } from '../../lib/sound'
import { buildDeck, deckSpecFor, type PresetId } from './deck'
import { OJISAN_IMAGES } from './ojisan'

// The app never judges who shouted first or correctly: the players at the
// table decide, and the app only flips cards and keeps score.

type Phase = 'setup' | 'play' | 'end'
type Awaiting = 'draw' | 'name' | 'claim'

const PRESETS: { id: PresetId; label: string }[] = [
  { id: 'auto', label: 'おまかせ' },
  { id: 'quick', label: 'サクッと' },
  { id: 'normal', label: 'ふつう' },
  { id: 'long', label: 'たっぷり' },
]

type LastClaim = { player: number; amount: number }

export default function NanimonGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const players = useMemo(
    () => Array.from({ length: playerCount }, (_, i) => i + 1),
    [playerCount],
  )

  const [phase, setPhase] = useState<Phase>('setup')
  const [preset, setPreset] = useState<PresetId>('auto')
  const [deck, setDeck] = useState<number[]>([])
  const [seen, setSeen] = useState<boolean[]>([])
  const [current, setCurrent] = useState<number | null>(null)
  const [awaiting, setAwaiting] = useState<Awaiting>('draw')
  const [pile, setPile] = useState(0)
  const [taken, setTaken] = useState<number[]>(() => Array(playerCount).fill(0))
  const [turnIndex, setTurnIndex] = useState(0)
  const [lastClaim, setLastClaim] = useState<LastClaim | null>(null)
  const { showPopup, schedulePopup, hidePopup } = useDelayedPopup()

  const selectedSpec = deckSpecFor(preset, playerCount)
  const flipper = players[turnIndex] ?? 1

  const drinkers = useMemo(() => {
    if (phase !== 'end') return []
    const min = Math.min(...taken)
    return players.filter((player) => taken[player - 1] === min)
  }, [phase, taken, players])

  const startGame = useCallback((nextPreset: PresetId) => {
    const spec = deckSpecFor(nextPreset, playerCount)
    setDeck(buildDeck(spec.types, spec.copies))
    setSeen(Array(OJISAN_IMAGES.length).fill(false))
    setCurrent(null)
    setAwaiting('draw')
    setPile(0)
    setTaken(Array(playerCount).fill(0))
    setTurnIndex(0)
    setLastClaim(null)
    hidePopup()
    setPhase('play')
  }, [playerCount, hidePopup])

  const resetAll = useCallback(() => {
    hidePopup()
    setPhase('setup')
    setDeck([])
    setCurrent(null)
    setPile(0)
    setTaken(Array(playerCount).fill(0))
    setLastClaim(null)
  }, [playerCount, hidePopup])

  const finishIfDone = useCallback((deckEmpty: boolean): boolean => {
    if (!deckEmpty) return false
    setPhase('end')
    schedulePopup(() => sound.miss())
    return true
  }, [schedulePopup])

  // After a card is resolved (named / claimed / carried over), either the
  // game ends (deck empty) or the turn passes to the next player.
  const resolveCard = useCallback(() => {
    if (finishIfDone(deck.length === 0)) return
    setCurrent(null)
    setAwaiting('draw')
    setTurnIndex((value) => (value + 1) % playerCount)
  }, [deck.length, finishIfDone, playerCount])

  const draw = () => {
    if (phase !== 'play' || awaiting !== 'draw' || deck.length === 0) return
    sound.reveal()
    const [card, ...rest] = deck
    setDeck(rest)
    setCurrent(card)
    setPile((value) => value + 1)
    setLastClaim(null)
    if (seen[card]) {
      setAwaiting('claim')
    } else {
      setSeen((value) => value.map((flag, i) => (i === card ? true : flag)))
      setAwaiting('name')
    }
  }

  const nameDone = () => {
    sound.decide()
    resolveCard()
  }

  const claim = (player: number) => {
    sound.decide()
    setTaken((value) => value.map((count, i) => (i === player - 1 ? count + pile : count)))
    setLastClaim({ player, amount: pile })
    setPile(0)
    resolveCard()
  }

  const noTake = () => {
    sound.cursor()
    setLastClaim(null)
    resolveCard()
  }

  const undoClaim = () => {
    if (!lastClaim) return
    sound.cursor()
    setTaken((value) => value.map((count, i) => (i === lastClaim.player - 1 ? count - lastClaim.amount : count)))
    setPile((value) => value + lastClaim.amount)
    setLastClaim(null)
  }

  const statusBar = (
    <div className="nanimon-status">
      <div className="nanimon-counts">
        <span>残りカード <b>{phase === 'setup' ? selectedSpec.total : deck.length}</b></span>
        <span>場の山 <b>{pile}</b></span>
      </div>
      <div className="nanimon-scores">
        {players.map((player) => (
          <div key={player} className="nanimon-score">
            <span className="nanimon-score-name">{playerLabel(memberNames, player)}</span>
            <span className="nanimon-score-num">{taken[player - 1] ?? 0}</span>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <GameLayout title="ナニモンナンジャ" playerCount={playerCount} onReset={resetAll}>
      {statusBar}

      <section className="stage" aria-live="polite">
        {phase === 'setup' && <>
          <p className="instruction">カードの枚数を選んでね。<br />同じおじさんがまた出たら、つけた名前を一番早く言えた人が場のカードを全部取れるよ。</p>
          <div className="nanimon-presets">
            {PRESETS.map((item) => {
              const spec = deckSpecFor(item.id, playerCount)
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nanimon-preset${preset === item.id ? ' is-selected' : ''}`}
                  onClick={() => { sound.cursor(); setPreset(item.id) }}
                >
                  <span className="nanimon-preset-label">{item.label}</span>
                  <span className="nanimon-preset-detail">{spec.types}種 × {spec.copies}枚 = {spec.total}枚・約{spec.minutes}分</span>
                </button>
              )
            })}
          </div>
        </>}

        {phase === 'play' && <>
          <div className="stage-status">
            <span>{playerLabel(memberNames, flipper)}の番</span>
            <span>{awaiting === 'draw' ? 'DRAW' : awaiting === 'name' ? 'NEW!' : 'AGAIN!'}</span>
          </div>

          {awaiting === 'draw' && <>
            <p className="turn-label"><b>{playerLabel(memberNames, flipper)}</b>さん、山札をタップして1枚めくってね</p>
            <button type="button" className="nanimon-deck" onClick={draw} aria-label="山札をめくる">
              <span className="nanimon-deck-mark" aria-hidden="true">?</span>
              <span className="nanimon-deck-count">{deck.length}枚</span>
            </button>
            <div className="tap-hint is-visible" aria-hidden="true">TAP!</div>
            {lastClaim && (
              <div className="actions">
                <button type="button" className="button button-quiet nanimon-undo-button" onClick={undoClaim}>
                  さっきの振り分けをもどす（{playerLabel(memberNames, lastClaim.player)} −{lastClaim.amount}枚）
                </button>
              </div>
            )}
          </>}

          {current !== null && awaiting !== 'draw' && (
            <img className="nanimon-card" src={OJISAN_IMAGES[current]} alt="おじさんのカード" />
          )}

          {awaiting === 'name' && <>
            <p className="turn-label">はじめてのおじさん！</p>
            <p className="instruction"><b>{playerLabel(memberNames, flipper)}</b>さんが声で名前をつけてね</p>
            <div className="actions">
              <button type="button" className="button button-primary" onClick={nameDone}>つけた</button>
            </div>
          </>}

          {awaiting === 'claim' && <>
            <p className="turn-label">また出た！名前を一番早く言えた人は？</p>
            <div className="nanimon-claim">
              {players.map((player) => (
                <button key={player} type="button" className="nanimon-claim-button" onClick={() => claim(player)}>
                  {playerLabel(memberNames, player)}が取った
                </button>
              ))}
              <button type="button" className="nanimon-claim-button is-none" onClick={noTake}>
                誰も取れなかった
              </button>
            </div>
          </>}
        </>}

        {phase === 'end' && <>
          <p className="turn-label">山札がなくなった！</p>
          <p className="result-text">
            飲むのは<strong>{drinkers.length >= playerCount ? '全員' : playerListLabel(memberNames, drinkers)}</strong>
          </p>
          <div className="actions">
            <button type="button" className="button button-primary" onClick={() => { sound.decide(); startGame(preset) }}>もう1回</button>
          </div>
        </>}
      </section>

      {phase === 'setup' && (
        <div className="actions">
          <button type="button" className="button button-primary" onClick={() => { sound.decide(); startGame(preset) }}>スタート</button>
        </div>
      )}

      {showPopup && phase === 'end' && drinkers.length > 0 && (
        <DrinkerPopup
          heading="飲むのは"
          names={drinkers.length >= playerCount ? ['全員'] : drinkers.map((player) => playerLabel(memberNames, player))}
          nextLabel="もう1回"
          onNext={() => startGame(preset)}
          onClose={hidePopup}
        />
      )}
    </GameLayout>
  )
}
