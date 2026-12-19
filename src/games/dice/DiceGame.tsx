import { useCallback, useEffect, useRef, useState } from 'react'
import DrinkerPopup from '../../components/DrinkerPopup'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { useDelayedPopup } from '../../hooks/useDelayedPopup'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { usePlayerOrder } from '../../hooks/usePlayerOrder'
import { diceInitial } from '../../lib/gameLogic'
import { playerLabel } from '../../lib/members'
import { sound } from '../../lib/sound'

type Result = { type: 'over' | 'exact'; player: number }
// Roll animation length; keep in sync with the .die.is-rolling animation in games.css.
const ROLL_MS = 900
// Beat after the die stops before the remaining count / result update,
// so the result never appears while the die is still rolling.
const SETTLE_MS = 250
const PIPS: Record<number, number[]> = {
  1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8],
}

export default function DiceGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const order = usePlayerOrder(playerCount)
  const [remaining, setRemaining] = useState(() => diceInitial(playerCount))
  const [turnIndex, setTurnIndex] = useState(0)
  const currentPlayer = order[turnIndex] ?? 1
  const [die, setDie] = useState(5)
  const [rolling, setRolling] = useState(false)
  const [settling, setSettling] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [lastRoll, setLastRoll] = useState<{ player: number; value: number } | null>(null)
  // Drinker popup delay is 1.5s for every game (the hook default).
  const { showPopup, schedulePopup, hidePopup } = useDelayedPopup()
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const busyRef = useRef(false)

  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }
  useEffect(() => clearTimers, [])

  const reset = useCallback((count: number) => {
    clearTimers()
    busyRef.current = false
    setRolling(false)
    setSettling(false)
    setRemaining(diceInitial(count))
    setTurnIndex(0)
    setDie(5)
    setResult(null)
    setLastRoll(null)
    hidePopup()
  }, [hidePopup])


  const nextTurn = () => setTurnIndex((index) => (index + 1) % playerCount)

  const roll = () => {
    if (busyRef.current || result) return
    busyRef.current = true
    setRolling(true)
    sound.tick()
    const value = Math.floor(Math.random() * 6) + 1
    // Cycle faces in steps while rolling. The final face is excluded so the
    // result face never shows during the animation.
    for (let i = 0; i < 8; i++) {
      timers.current.push(setTimeout(() => {
        let face = Math.floor(Math.random() * 5) + 1
        if (face >= value) face += 1
        setDie(face)
        sound.tick()
      }, i * 110))
    }
    // Animation ends: stop rolling and show the final face only.
    // Remaining count, meter and result update after a short beat, and the
    // drinker popup delay (1.5s) counts from that result display.
    timers.current.push(setTimeout(() => {
      setDie(value)
      setRolling(false)
      setSettling(true)
      timers.current.push(setTimeout(() => {
        setSettling(false)
        busyRef.current = false
        setLastRoll({ player: currentPlayer, value })
        const next = remaining - value
        setRemaining(next)
        if (next < 0) { setResult({ type: 'over', player: currentPlayer }); sound.result(); schedulePopup(() => sound.miss()) }
        else if (next === 0) { setResult({ type: 'exact', player: currentPlayer }); sound.result() }
        else { nextTurn(); sound.result() }
      }, SETTLE_MS))
    }, ROLL_MS))
  }


  const initialValue = diceInitial(playerCount)

  return <GameLayout title="サイコロブラックジャック" playerCount={playerCount} onReset={() => reset(playerCount)}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>DICE BJ</span>
        <span>{result ? 'RESULT' : rolling ? 'ROLLING' : 'YOUR TURN'}</span>
      </div>
      <div className="remaining-label">のこり</div>
      <div className={`remaining-number ${remaining < 0 ? 'is-negative' : remaining === 0 ? 'is-zero' : ''}`}>
        {remaining}<small> / {initialValue}</small>
      </div>
      <div
        className={`meter ${remaining < 0 ? 'is-negative' : remaining === 0 ? 'is-zero' : remaining / initialValue <= 0.25 ? 'is-low' : ''}`}
        role="meter"
        aria-label="のこり"
        aria-valuemin={0}
        aria-valuemax={initialValue}
        aria-valuenow={Math.max(0, remaining)}
      >
        <span
          className="meter-fill"
          style={{ width: `${Math.max(0, Math.min(100, remaining / initialValue * 100))}%` }}
        />
      </div>

      <div className={`tap-hint${!rolling && !settling && !result ? ' is-visible' : ''}`} aria-hidden="true">TAP!</div>
      <button
        type="button"
        className={`die${rolling ? ' is-rolling' : ''}`}
        onClick={roll}
        disabled={rolling || settling || !!result}
        aria-label={rolling ? 'サイコロ回転中' : settling || result ? `サイコロ ${die}の目` : 'サイコロを振る'}
      >
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={`pip${PIPS[die].includes(i) ? (die === 1 ? ' red' : '') : ' off'}`} />
        ))}
      </button>
      <p className="last-roll">
        {lastRoll && !rolling ? <><strong>{playerLabel(memberNames, lastRoll.player)}</strong>が {lastRoll.value} を出した</> : ' '}
      </p>

      {result ? (
        <p className="result-text">
          {result.type === 'exact'
            ? <><strong>{playerLabel(memberNames, result.player)}</strong>ぴったり！飲む人を指名できる！</>
            : <><strong>{playerLabel(memberNames, result.player)}</strong>が超えた！{playerLabel(memberNames, result.player)}が飲む！</>}
        </p>
      ) : (
        <p className="turn-label"><b>{playerLabel(memberNames, currentPlayer)}</b>の番</p>
      )}
      {!result && <p className="instruction">超えたら飲む。ぴったりなら指名。</p>}
    </section>

    {showPopup && result && result.type === 'over' && (
      <DrinkerPopup
        heading="飲むのは"
        names={[playerLabel(memberNames, result.player)]}
        onNext={() => reset(playerCount)}
        onClose={hidePopup}
      />
    )}
    {result && <ResetButtonOnGame onClick={() => reset(playerCount)} />}
  </GameLayout>
}
