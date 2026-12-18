import { useCallback, useEffect, useRef, useState } from 'react'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { DICE_PASS_THRESHOLD, diceInitial } from '../../lib/gameLogic'
import { sound } from '../../lib/sound'

type Result = { type: 'over' | 'exact'; player: number }
const PIPS: Record<number, number[]> = {
  1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8],
}

export default function DiceGame() {
  const [playerCount, setPlayerCount] = usePlayerCount()
  const [remaining, setRemaining] = useState(() => diceInitial(playerCount))
  const [currentPlayer, setCurrentPlayer] = useState(1)
  const [die, setDie] = useState(5)
  const [rolling, setRolling] = useState(false)
  const [result, setResult] = useState<Result | null>(null)
  const [lastRoll, setLastRoll] = useState<{ player: number; value: number } | null>(null)
  const [passedPlayers, setPassedPlayers] = useState<number[]>([])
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
    setPassedPlayers([])
  }, [])

  const changePlayers = (count: number) => {
    setPlayerCount(count)
    reset(count)
  }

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
      if (next < 0) { setResult({ type: 'over', player: currentPlayer }); sound.miss() }
      else if (next === 0) { setResult({ type: 'exact', player: currentPlayer }); sound.fanfare() }
      else { setCurrentPlayer(nextPlayer(currentPlayer)); sound.reveal() }
    }, 850))
  }

  const pass = () => {
    if (busyRef.current || result || remaining > DICE_PASS_THRESHOLD) return
    if (passedPlayers.includes(currentPlayer)) return
    sound.cursor()
    setPassedPlayers((players) => [...players, currentPlayer])
    setLastRoll(null)
    setCurrentPlayer(nextPlayer(currentPlayer))
  }

  const initialValue = diceInitial(playerCount)
  const canPass = !result && remaining <= DICE_PASS_THRESHOLD && remaining > 0
  const passUsed = passedPlayers.includes(currentPlayer)

  return <GameLayout title="サイコロブラックジャック" playerCount={playerCount} onPlayerCountChange={changePlayers} onReset={() => reset(playerCount)}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>DICE BJ</span>
        <span>{result ? 'RESULT' : rolling ? 'ROLLING' : 'YOUR TURN'}</span>
      </div>
      <div className="remaining-label">のこり</div>
      <div className={`remaining-number ${remaining < 0 ? 'is-negative' : remaining === 0 ? 'is-zero' : ''}`}>
        {remaining}<small> / {initialValue}</small>
      </div>
      <div className="meter" aria-hidden="true">
        <span style={{ width: `${Math.max(0, Math.min(100, remaining / initialValue * 100))}%` }} />
      </div>

      <div className="die" role="img" aria-label={`サイコロ ${die}の目`}>
        {Array.from({ length: 9 }, (_, i) => (
          <span key={i} className={`pip${PIPS[die].includes(i) ? (die === 1 ? ' red' : '') : ' off'}`} />
        ))}
      </div>
      <p className="last-roll">
        {lastRoll && !rolling ? <><strong>{lastRoll.player}人目</strong>が {lastRoll.value} を出した</> : ' '}
      </p>

      {result ? (
        <p className="result-text">
          {result.type === 'exact'
            ? <><strong>{result.player}人目</strong>ぴったり！飲む人を指名できる！</>
            : <><strong>{result.player}人目</strong>が超えた！{result.player}人目が飲む！</>}
        </p>
      ) : (
        <p className="turn-label"><b>{currentPlayer}人目</b>の番</p>
      )}
      {!result && <p className="instruction">超えたら飲む。ぴったりなら指名。<br />残り{DICE_PASS_THRESHOLD}以下は1回だけパスできる。</p>}
    </section>

    {result
      ? <ResetButtonOnGame onClick={() => reset(playerCount)} />
      : <div className="actions">
          <div className="actions-row">
            <button type="button" className="button button-primary" onClick={roll} disabled={rolling}>
              {rolling ? '回転中…' : 'サイコロを振る'}
            </button>
            {canPass && (
              <button type="button" className="button button-cyan" onClick={pass} disabled={rolling || passUsed}>
                {passUsed ? 'パス済み' : 'パス'}
              </button>
            )}
          </div>
        </div>}
  </GameLayout>
}
