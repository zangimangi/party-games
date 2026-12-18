import { useCallback, useEffect, useRef, useState } from 'react'
import DrinkerPopup from '../../components/DrinkerPopup'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { useDelayedPopup } from '../../hooks/useDelayedPopup'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import {
  ROULETTE_SECTORS,
  ROULETTE_SPIN_MS,
  rouletteColorAt,
  rouletteDelta,
  rouletteDrinkers,
  type RouletteColor,
} from '../../lib/gameLogic'
import { playerLabel, playerListLabel } from '../../lib/members'
import { sound } from '../../lib/sound'
import './roulette.css'

type Vote = 'red' | 'black'
const COLOR_LABEL: Record<RouletteColor, string> = { red: '赤', black: '黒', green: '緑の0' }

export default function RouletteGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const [votes, setVotes] = useState<Vote[]>([])
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState<RouletteColor | null>(null)
  const [rotation, setRotation] = useState(0)
  const [round, setRound] = useState(1)
  const { showPopup, schedulePopup, hidePopup } = useDelayedPopup()
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }
  useEffect(() => clearTimer, [])

  useEffect(() => {
    if (!spinning) return
    const id = setInterval(() => sound.tick(), 170)
    return () => clearInterval(id)
  }, [spinning])

  const resetRound = useCallback(() => {
    clearTimer()
    setVotes([])
    setSpinning(false)
    setResult(null)
    hidePopup()
  }, [hidePopup])

  const resetAll = useCallback(() => {
    resetRound()
    setRound(1)
  }, [resetRound])


  const nextRound = () => {
    resetRound()
    setRound((value) => value + 1)
  }

  const startSpin = () => {
    if (spinning || result || votes.length !== playerCount) return
    const slot = Math.floor(Math.random() * ROULETTE_SECTORS.length)
    const nextRotation = rotation + 360 * 5 + rouletteDelta(rotation, slot)
    sound.decide()
    setRotation(nextRotation)
    setSpinning(true)
    timer.current = setTimeout(() => {
      setSpinning(false)
      const color = rouletteColorAt(nextRotation)
      setResult(color)
      const drinkers = rouletteDrinkers(color, votes)
      schedulePopup(() => {
        if (drinkers === 0) sound.fanfare()
        else if (color === 'green') sound.miss()
        else sound.reveal()
      })
    }, ROULETTE_SPIN_MS)
  }

  const readyToSpin = votes.length === playerCount && !spinning && !result
  const drinkers = result ? rouletteDrinkers(result, votes) : 0
  const drinkerPlayers = result
    ? votes.flatMap((vote, i) => result === 'green' || vote !== result ? [i + 1] : [])
    : []
  const status = result ? 'RESULT' : spinning ? 'SPINNING' : readyToSpin ? 'PLACE YOUR BET' : 'VOTE'

  return <GameLayout title="ルーレット" playerCount={playerCount} onReset={resetAll}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>ROUND {String(round).padStart(2, '0')}</span>
        <span>{status}</span>
      </div>
      <p className="instruction">赤か黒か予想。外れた人が飲む。<br />緑の0が出たら全員飲む。</p>
      <div className="wheel-scene">
        <div className="wheel-pointer" aria-hidden="true">▼</div>
        <div className="wheel" style={{ transform: `rotate(${rotation}deg)` }} role="img" aria-label="赤・黒・緑のルーレット盤">
          <div className="wheel-hub" aria-hidden="true">0</div>
        </div>
      </div>

      {result ? <>
        <div className={`roulette-result ${result}`}>{COLOR_LABEL[result]}</div>
        <p className="result-text">
          {result === 'green'
            ? <>緑の0！<strong>全員{drinkers}人</strong>が飲む！<br /><strong>{playerListLabel(memberNames, drinkerPlayers)}</strong></>
            : drinkers > 0
              ? <>外れた<strong>{playerListLabel(memberNames, drinkerPlayers)}</strong>が飲む！</>
              : <>全員的中！飲む人なし！</>}
        </p>
      </> : spinning ? (
        <p className="turn-label">回転中<span className="blink">…</span></p>
      ) : readyToSpin ? (
        <p className="turn-label">全員の予想がそろった</p>
      ) : <>
        <p className="turn-label"><b>{playerLabel(memberNames, votes.length + 1)}</b>の予想</p>
        <div className="vote-buttons">
          <button type="button" className="vote-button vote-red" onClick={() => { sound.vote(); setVotes((v) => [...v, 'red']) }}>赤</button>
          <button type="button" className="vote-button vote-black" onClick={() => { sound.vote(); setVotes((v) => [...v, 'black']) }}>黒</button>
        </div>
      </>}
    </section>

    {showPopup && result && (
      <DrinkerPopup
        heading={drinkers === 0 ? '飲む人なし' : '飲むのは'}
        names={drinkers === 0 ? [] : result === 'green' ? ['全員'] : drinkerPlayers.map((player) => playerLabel(memberNames, player))}
        sub={result === 'green' ? playerListLabel(memberNames, drinkerPlayers) : undefined}
        onNext={nextRound}
        onClose={hidePopup}
      />
    )}
    {result
      ? <ResetButtonOnGame onClick={nextRound} />
      : <div className="actions">
          <button type="button" className="button button-primary" onClick={startSpin} disabled={!readyToSpin}>
            {spinning ? '回転中…' : 'ルーレットを回す'}
          </button>
          {votes.length > 0 && !spinning && (
            <button type="button" className="button button-quiet" onClick={() => { sound.cursor(); setVotes((v) => v.slice(0, -1)) }}>1つ戻る</button>
          )}
        </div>}
  </GameLayout>
}
