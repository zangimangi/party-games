import { useCallback, useEffect, useRef, useState } from 'react'
import DrinkerPopup from '../../components/DrinkerPopup'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { useDelayedPopup } from '../../hooks/useDelayedPopup'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { usePlayerOrder } from '../../hooks/usePlayerOrder'
import { judgeHighLow, type HighLowVote } from '../../lib/gameLogic'
import { playerLabel, playerListLabel } from '../../lib/members'
import { sound } from '../../lib/sound'

// Keep the base away from the edges so both HIGH and LOW stay possible.
const randomBase = () => Math.floor(Math.random() * 81) + 10
const randomNext = () => Math.floor(Math.random() * 100) + 1
// Slot-style reveal: numbers cycle fast, then slow down and settle.
// After the number settles it stays emphasized for one extra second
// before the result (who drinks) is shown.
const REVEAL_STEPS_MS = [0, 70, 140, 210, 290, 380, 480, 600, 740, 900]
const REVEAL_SETTLE_MS = 1150
const SETTLED_WAIT_MS = 1000

export default function HighLowGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const order = usePlayerOrder(playerCount)
  const [base, setBase] = useState(randomBase)
  const [votes, setVotes] = useState<HighLowVote[]>([])
  const [next, setNext] = useState<number | null>(null)
  const [revealing, setRevealing] = useState(false)
  const [slotNumber, setSlotNumber] = useState<number | null>(null)
  // Settled number shown emphasized during the one-second wait,
  // before `next` (and therefore the result) is set.
  const [settled, setSettled] = useState<number | null>(null)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clearTimers, [])
  const [round, setRound] = useState(1)
  const { showPopup, schedulePopup, hidePopup } = useDelayedPopup()

  const resetAll = useCallback(() => {
    clearTimers()
    setRevealing(false)
    setSlotNumber(null)
    setSettled(null)
    setBase(randomBase())
    setVotes([])
    setNext(null)
    setRound(1)
    hidePopup()
  }, [])


  const nextRound = () => {
    clearTimers()
    setRevealing(false)
    setSlotNumber(null)
    setSettled(null)
    // The revealed number becomes the next base (clamped away from the edges).
    setBase(next === null ? randomBase() : Math.min(90, Math.max(10, next)))
    setVotes([])
    setNext(null)
    hidePopup()
    setRound((value) => value + 1)
  }

  const readyToReveal = votes.length === playerCount && next === null && settled === null
  const result = next === null ? null : judgeHighLow(base, next, votes)
  const highCount = votes.filter((vote) => vote === 'high').length
  const drinkerPlayers = result
    ? votes.flatMap((vote, i) => result.kind === 'same' || vote !== result.correct ? [order[i]] : [])
    : []

  const reveal = () => {
    if (revealing || !readyToReveal) return
    const value = randomNext()
    setRevealing(true)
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
      setRevealing(false)
      setSettled(value)
      sound.reveal()
      // Hold the settled number emphasized for one second,
      // then show the result and start the popup delay.
      timers.current.push(setTimeout(() => {
        setSettled(null)
        setNext(value)
        sound.result()
        const judged = judgeHighLow(base, value, votes)
        if (judged.drinkers > 0) schedulePopup(() => sound.miss())
      }, SETTLED_WAIT_MS))
    }, REVEAL_SETTLE_MS))
  }

  return <GameLayout title="ハイアンドロー" playerCount={playerCount} onReset={resetAll}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>ROUND {String(round).padStart(2, '0')}</span>
        <span>{next !== null ? 'RESULT' : revealing || settled !== null ? 'REVEALING' : readyToReveal ? 'READY' : 'HIGH OR LOW?'}</span>
      </div>
      <p className="instruction">次の数字はこの数字より高い？低い？<br />同じ数字なら全員飲む。</p>
      <div className={`big-number${revealing ? ' is-revealing' : settled !== null || next !== null ? ' is-revealed' : ''}`}>
        {revealing ? (slotNumber ?? base) : (settled ?? next ?? base)}
      </div>
      {(next !== null || revealing || settled !== null) && <p className="instruction">基準は {base}</p>}

      {result ? <>
        <div className="tally">
          <div>HIGH<strong>{highCount}人</strong></div>
          <div>LOW<strong>{votes.length - highCount}人</strong></div>
        </div>
        <p className="result-text">
          {result.kind === 'same'
            ? <>同じ数字！<strong>全員{result.drinkers}人</strong>が飲む！<br /><strong>{playerListLabel(memberNames, drinkerPlayers)}</strong></>
            : result.drinkers > 0
              ? <>{result.correct === 'high' ? 'HIGH' : 'LOW'} だった。外れた<strong>{playerListLabel(memberNames, drinkerPlayers)}</strong>が飲む！</>
              : <>全員的中！飲む人なし！</>}
        </p>
      </> : revealing || settled !== null ? (
        <p className="turn-label">{revealing ? '公開中…' : ' '}</p>
      ) : readyToReveal ? (
        <p className="turn-label">全員の予想がそろった</p>
      ) : <>
        <p className="turn-label"><b>{playerLabel(memberNames, order[votes.length])}</b>の予想</p>
        <div className="vote-buttons">
          <button type="button" className="vote-button vote-cyan" onClick={() => { sound.vote(); setVotes((v) => [...v, 'high']) }}>
            <span className="vote-sub">HIGH</span>▲ 高い
          </button>
          <button type="button" className="vote-button vote-pink" onClick={() => { sound.vote(); setVotes((v) => [...v, 'low']) }}>
            <span className="vote-sub">LOW</span>▼ 低い
          </button>
        </div>
      </>}
    </section>

    {showPopup && result && result.drinkers > 0 && (
      <DrinkerPopup
        heading="飲むのは"
        names={result.kind === 'same' || drinkerPlayers.length >= playerCount ? ['全員'] : drinkerPlayers.map((player) => playerLabel(memberNames, player))}
        onNext={nextRound}
        onClose={hidePopup}
      />
    )}
    {next !== null
      ? <ResetButtonOnGame onClick={nextRound} />
      : <div className="actions">
          <button type="button" className="button button-primary" onClick={reveal} disabled={!readyToReveal || revealing || settled !== null}>
            {revealing || settled !== null ? '公開中…' : '次の数字を公開'}
          </button>
        </div>}
  </GameLayout>
}
