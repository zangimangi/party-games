import { useCallback, useEffect, useRef, useState } from 'react'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { usePlayerOrder } from '../../hooks/usePlayerOrder'
import { drawItoNumbers } from '../../lib/gameLogic'
import { playerLabel } from '../../lib/members'
import { sound } from '../../lib/sound'

// Slot-style reveal: numbers cycle fast, then slow down and settle
// (same pacing pattern as High-Low). The dealt number is never
// among the cycling faces, so the result cannot leak early.
const REVEAL_STEPS_MS = [0, 70, 140, 210, 290, 380, 480, 600, 740, 900]
const REVEAL_SETTLE_MS = 1150

type Phase = 'handover' | 'revealing' | 'shown' | 'arrange' | 'open'

export default function ItoNumberGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const dealOrder = usePlayerOrder(playerCount)
  const [round, setRound] = useState(1)
  const [deck, setDeck] = useState<number[]>(() => drawItoNumbers(playerCount))
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('handover')
  const [slotNumber, setSlotNumber] = useState<number | null>(null)
  // Arrangement of player numbers (who stands where), set when dealing ends.
  const [order, setOrder] = useState<number[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clearTimers, [])

  const tooFewPlayers = playerCount < 3
  const currentPlayer = dealOrder[index] ?? index + 1
  const currentNumber = deck[index]
  /** Number dealt to a player: the deck is dealt in the shuffled deal order. */
  const numberOf = (player: number) => deck[dealOrder.indexOf(player)]
  const isLast = index >= playerCount - 1

  const startRound = useCallback((nextRound: number) => {
    clearTimers()
    setDeck(drawItoNumbers(playerCount))
    setIndex(0)
    setSlotNumber(null)
    setOrder([])
    setSelected(null)
    setPhase('handover')
    setRound(nextRound)
  }, [playerCount])

  const resetAll = useCallback(() => startRound(1), [startRound])

  const reveal = () => {
    if (phase !== 'handover' || currentNumber === undefined) return
    const value = currentNumber
    setPhase('revealing')
    sound.tick()
    for (const at of REVEAL_STEPS_MS) {
      timers.current.push(setTimeout(() => {
        let face = Math.floor(Math.random() * 99) + 1
        if (face >= value) face += 1
        setSlotNumber(face)
        sound.tick()
      }, at))
    }
    timers.current.push(setTimeout(() => {
      setSlotNumber(null)
      setPhase('shown')
      sound.reveal()
    }, REVEAL_SETTLE_MS))
  }

  const hideAndNext = () => {
    sound.decide()
    if (isLast) {
      // Dealing is done: cards go face-down, each labelled with its owner,
      // in the order they were dealt. Numbers stay hidden until opened.
      setOrder([...dealOrder])
      setSelected(null)
      setPhase('arrange')
    } else {
      setIndex((value) => value + 1)
      setPhase('handover')
    }
  }

  const tapCard = (position: number) => {
    if (selected === null) {
      sound.cursor()
      setSelected(position)
    } else if (selected === position) {
      sound.cursor()
      setSelected(null)
    } else {
      sound.vote()
      setOrder((current) => {
        const next = [...current]
        ;[next[selected], next[position]] = [next[position], next[selected]]
        return next
      })
      setSelected(null)
    }
  }

  const moveCard = (position: number, delta: number) => {
    const target = position + delta
    if (target < 0 || target >= order.length) return
    sound.vote()
    setOrder((current) => {
      const next = [...current]
      ;[next[position], next[target]] = [next[target], next[position]]
      return next
    })
    setSelected(target)
  }

  const openCards = () => {
    setPhase('open')
    if (isAscending) sound.result()
    else sound.miss()
  }

  const arrangedNumbers = order.map((player) => numberOf(player))
  const isAscending = arrangedNumbers.every((value, i) => i === 0 || value > arrangedNumbers[i - 1])

  return <GameLayout title="ITO" playerCount={playerCount} onReset={resetAll}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>ROUND {String(round).padStart(2, '0')}</span>
        <span>{phase === 'arrange' ? 'ARRANGE' : phase === 'open' ? 'OPEN' : `${index + 1} / ${playerCount}人`}</span>
      </div>
      <p className="instruction">1〜100の数字を1人1つ受け取ろう。<br />自分の数字は他の人に見せないでね。</p>

      {tooFewPlayers ? (
        <p className="min-players-note">3人以上でプレイできます<br />設定で人数を3人以上にしてください</p>
      ) : <>

      {phase === 'handover' && <>
        <p className="turn-label"><b>{playerLabel(memberNames, currentPlayer)}</b>の番</p>
        <button type="button" className="ito-card" onClick={reveal} aria-label="タップで数字を出す">
          <span className="ito-card-mark" aria-hidden="true">?</span>
          <span className="ito-card-owner">{playerLabel(memberNames, currentPlayer)}</span>
        </button>
        <div className="tap-hint is-visible" aria-hidden="true">TAP!</div>
      </>}

      {phase === 'revealing' && <>
        <p className="turn-label"><b>{playerLabel(memberNames, currentPlayer)}</b>の数字は…</p>
        <div className="big-number is-revealing ito-number">{slotNumber ?? '?'}</div>
      </>}

      {phase === 'shown' && <>
        <p className="turn-label"><b>{playerLabel(memberNames, currentPlayer)}</b>の数字</p>
        <div className="big-number is-revealed ito-number">{currentNumber}</div>
        <p className="player-list">覚えたら隠して{isLast ? '並べ替えへ' : '次の人へ渡してね'}。</p>
      </>}

      {(phase === 'arrange' || phase === 'open') && <>
        <p className="turn-label">{phase === 'arrange' ? '小さい順に並べ替えよう' : 'カードを開いた！'}</p>
        <div className="ito-arrange">
          {order.map((player, position) => (
            <div key={player} className="ito-row">
              <span className="ito-position">{position + 1}</span>
              {phase === 'arrange' ? <>
                <button
                  type="button"
                  className={`ito-mini-card${selected === position ? ' is-selected' : ''}`}
                  aria-pressed={selected === position}
                  aria-label={`${playerLabel(memberNames, player)}のカード`}
                  onClick={() => tapCard(position)}
                >
                  <span className="ito-mini-mark" aria-hidden="true">?</span>
                  <span className="ito-mini-owner">{playerLabel(memberNames, player)}</span>
                </button>
                <span className="ito-move">
                  <button type="button" className="ito-move-button" aria-label="上へ" disabled={position === 0} onClick={() => moveCard(position, -1)}>▲</button>
                  <button type="button" className="ito-move-button" aria-label="下へ" disabled={position === order.length - 1} onClick={() => moveCard(position, 1)}>▼</button>
                </span>
              </> : (
                <div className={`ito-mini-card is-open${position > 0 && arrangedNumbers[position] < arrangedNumbers[position - 1] ? ' is-off' : ''}`}>
                  <span className="ito-mini-number">{numberOf(player)}</span>
                  <span className="ito-mini-owner">{playerLabel(memberNames, player)}</span>
                </div>
              )}
            </div>
          ))}
        </div>
        {phase === 'arrange'
          ? <p className="player-list">カードを2つタップすると入れ替え。▲▼でも動かせるよ。</p>
          : <p className="result-text">{isAscending ? '小さい順に並べられた！' : '小さい順になっていない…'}</p>}
      </>}

      </>}
    </section>

    {!tooFewPlayers && (phase === 'shown'
      ? <div className="actions">
          <button type="button" className="button button-primary" onClick={hideAndNext}>
            {isLast ? '隠して並べ替えへ' : '隠して次の人へ'}
          </button>
        </div>
      : phase === 'arrange'
        ? <div className="actions">
            <button type="button" className="button button-primary" onClick={openCards}>開く</button>
          </div>
        : phase === 'open'
          ? <>
              <ResetButtonOnGame onClick={() => startRound(round + 1)} label="もう一周" />
              <div className="actions">
                <button type="button" className="button button-quiet" onClick={() => { sound.cursor(); setSelected(null); setPhase('arrange') }}>並べ替えに戻る</button>
              </div>
            </>
          : phase === 'revealing'
            ? <div className="actions">
                <button type="button" className="button button-primary" disabled>抽選中…</button>
              </div>
            : null)}
  </GameLayout>
}
