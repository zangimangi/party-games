import { useCallback, useState } from 'react'
import DrinkerPopup from '../../components/DrinkerPopup'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { useDelayedPopup } from '../../hooks/useDelayedPopup'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { judgeHighLow, type HighLowVote } from '../../lib/gameLogic'
import { playerLabel, playerListLabel } from '../../lib/members'
import { sound } from '../../lib/sound'

// Keep the base away from the edges so both HIGH and LOW stay possible.
const randomBase = () => Math.floor(Math.random() * 81) + 10
const randomNext = () => Math.floor(Math.random() * 100) + 1

export default function HighLowGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const [base, setBase] = useState(randomBase)
  const [votes, setVotes] = useState<HighLowVote[]>([])
  const [next, setNext] = useState<number | null>(null)
  const [round, setRound] = useState(1)
  const { showPopup, schedulePopup, hidePopup } = useDelayedPopup()

  const resetAll = useCallback(() => {
    setBase(randomBase())
    setVotes([])
    setNext(null)
    setRound(1)
    hidePopup()
  }, [])


  const nextRound = () => {
    // The revealed number becomes the next base (clamped away from the edges).
    setBase(next === null ? randomBase() : Math.min(90, Math.max(10, next)))
    setVotes([])
    setNext(null)
    hidePopup()
    setRound((value) => value + 1)
  }

  const readyToReveal = votes.length === playerCount && next === null
  const result = next === null ? null : judgeHighLow(base, next, votes)
  const highCount = votes.filter((vote) => vote === 'high').length
  const drinkerPlayers = result
    ? votes.flatMap((vote, i) => result.kind === 'same' || vote !== result.correct ? [i + 1] : [])
    : []

  return <GameLayout title="ハイアンドロー" playerCount={playerCount} onReset={resetAll}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>ROUND {String(round).padStart(2, '0')}</span>
        <span>{next !== null ? 'RESULT' : readyToReveal ? 'READY' : 'HIGH OR LOW?'}</span>
      </div>
      <p className="instruction">次の数字はこの数字より高い？低い？<br />同じ数字なら全員飲む。</p>
      <div className="big-number">{next ?? base}</div>
      {next !== null && <p className="instruction">基準は {base} だった</p>}

      {result ? <>
        <div className="tally">
          <div>HIGH<strong>{highCount}人</strong></div>
          <div>LOW<strong>{votes.length - highCount}人</strong></div>
        </div>
        <p className="result-text">
          {result.kind === 'same'
            ? <>同じ数字！<strong>全員{result.drinkers}人</strong>が飲む！<br /><strong>{playerListLabel(memberNames, drinkerPlayers)}</strong></>
            : result.drinkers > 0
              ? <>{result.correct === 'high' ? 'HIGH' : 'LOW'} の勝ち。外れた<strong>{playerListLabel(memberNames, drinkerPlayers)}</strong>が飲む！</>
              : <>全員的中！飲む人なし！</>}
        </p>
      </> : readyToReveal ? (
        <p className="turn-label">全員の予想がそろった</p>
      ) : <>
        <p className="turn-label"><b>{playerLabel(memberNames, votes.length + 1)}</b>の予想</p>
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

    {showPopup && result && (
      <DrinkerPopup
        heading={result.drinkers === 0 ? '飲む人なし' : '飲むのは'}
        names={result.drinkers === 0 ? [] : result.kind === 'same' ? ['全員'] : drinkerPlayers.map((player) => playerLabel(memberNames, player))}
        sub={result.kind === 'same' ? playerListLabel(memberNames, drinkerPlayers) : undefined}
        onNext={nextRound}
        onClose={hidePopup}
      />
    )}
    {next !== null
      ? <ResetButtonOnGame onClick={nextRound} />
      : <div className="actions">
          <button type="button" className="button button-primary" onClick={() => { const value = randomNext(); setNext(value); const judged = judgeHighLow(base, value, votes); schedulePopup(() => { if (judged.drinkers === 0) sound.fanfare(); else sound.miss() }) }} disabled={!readyToReveal}>
            次の数字を公開
          </button>
          {votes.length > 0 && (
            <button type="button" className="button button-quiet" onClick={() => { sound.cursor(); setVotes((v) => v.slice(0, -1)) }}>1つ戻る</button>
          )}
        </div>}
  </GameLayout>
}
