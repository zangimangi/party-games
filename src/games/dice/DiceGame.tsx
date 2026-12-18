import { useCallback, useEffect, useRef, useState } from 'react'
import DrinkerPopup from '../../components/DrinkerPopup'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { useDelayedPopup } from '../../hooks/useDelayedPopup'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { diceInitial } from '../../lib/gameLogic'
import { playerLabel } from '../../lib/members'
import { sound } from '../../lib/sound'

type Result = { type: 'over' | 'exact'; player: number }
const PIPS: Record<number, number[]> = {
  1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8],
}

export default function DiceGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const [remaining, setRemaining] = useState(() => diceInitial(playerCount))
  const [currentPlayer, setCurrentPlayer] = useState(1)
  const [die, setDie] = useState(5)
  const [rolling, setRolling] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [lastRoll, setLastRoll] = useState<{ player: number; value: number } | null>(null)
  // Dice BJ waits a longer beat (2.5s) before the drinker popup; other games use 1.5s.
  const { showPopup, schedulePopup, hidePopup } = useDelayedPopup(2500)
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
    setRemaining(diceInitial(count))
    setCurrentPlayer(1)
    setDie(5)
    setResult(null)
    setLastRoll(null)
    hidePopup()
  }, [hidePopup])


  const nextPlayer = (player: number) => player % playerCount + 1

  const roll = () => {
    if (busyRef.current || result) return
    busyRef.current = true
    setRolling(true)
    sound.tick()
    const value = Math.floor(Math.random() * 6) + 1
    // Cycle faces in steps while rolling, then settle on the result.
    for (let i = 0; i < 7; i++) {
      timers.current.push(setTimeout(() => { setDie(Math.floor(Math.random() * 6) + 1); sound.tick() }, i * 110))
    }
    timers.current.push(setTimeout(() => {
      setDie(value)
      setRolling(false)
      busyRef.current = false
      setLastRoll({ player: currentPlayer, value })
      const next = remaining - value
      setRemaining(next)
      if (next < 0) { setResult({ type: 'over', player: currentPlayer }); schedulePopup(() => sound.miss()) }
      else if (next === 0) { setResult({ type: 'exact', player: currentPlayer }); sound.reveal() }
      else { setCurrentPlayer(nextPlayer(currentPlayer)); sound.reveal() }
    }, 850))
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

      <div className="die" role="img" aria-label={`サイコロ ${die}の目`}>
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={`pip${PIPS[die].includes(i) ? (die === 1 ? ' red' : '') : ' off'}`} />
        ))}
      </div>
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
    {result
      ? <ResetButtonOnGame onClick={() => reset(playerCount)} />
      : <div className="actions">
          <div className="actions-row">
            <button type="button" className="button button-primary" onClick={roll} disabled={rolling}>
              {rolling ? '回転中…' : 'サイコロを振る'}
            </button>
          </div>
        </div>}
  </GameLayout>
}
