import { useCallback, useState } from 'react'
import DrinkerPopup from '../../components/DrinkerPopup'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { useDelayedPopup } from '../../hooks/useDelayedPopup'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { judgeBetrayal, type BetrayalVote } from '../../lib/gameLogic'
import { playerLabel, playerListLabel } from '../../lib/members'
import { sound } from '../../lib/sound'

export default function BetrayalGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const [votes, setVotes] = useState<BetrayalVote[]>([])
  const [revealed, setRevealed] = useState(false)
  const [round, setRound] = useState(1)
  const { showPopup, schedulePopup, hidePopup } = useDelayedPopup()

  const resetAll = useCallback(() => {
    setVotes([])
    setRevealed(false)
    setRound(1)
    hidePopup()
  }, [])


  const nextRound = () => {
    setVotes([])
    setRevealed(false)
    hidePopup()
    setRound((value) => value + 1)
  }

  const result = revealed ? judgeBetrayal(votes) : null
  const readyToReveal = votes.length === playerCount && !revealed

  const reveal = () => {
    const judged = judgeBetrayal(votes)
    setRevealed(true)
    schedulePopup(() => {
      if (judged.kind === 'all-cooperate') sound.fanfare()
      else if (judged.kind === 'solo-betray') sound.reveal()
      else sound.miss()
    })
  }

  return <GameLayout title="裏切りゲーム" playerCount={playerCount} onReset={resetAll}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>ROUND {String(round).padStart(2, '0')}</span>
        <span>{revealed ? 'RESULT' : readyToReveal ? 'READY' : 'VOTE'}</span>
      </div>
      <p className="instruction">1人だけ裏切れば勝ち。2人以上は飲む。<br />全員協力なら飲む人なし。</p>

      {result ? <>
        <div className={`result-banner ${result.kind === 'multi-betray' ? 'is-over' : 'is-win'}`}>
          {result.kind === 'multi-betray' ? 'GAME OVER' : 'YOU WIN'}
        </div>
        <div className="tally">
          <div>協力<strong>{result.cooperators.length}人</strong></div>
          <div>裏切り<strong>{result.betrayers.length}人</strong></div>
        </div>
        <p className="result-text">
          {result.kind === 'all-cooperate'
            ? <>全員協力！飲む人なし！</>
            : result.kind === 'solo-betray'
              ? <><strong>{playerLabel(memberNames, result.betrayers[0])}</strong>だけ裏切り成功！<br /><strong>{playerListLabel(memberNames, result.drinkers)}</strong>が飲む！</>
              : <>裏切り{result.betrayers.length}人で失敗！<br /><strong>{playerListLabel(memberNames, result.drinkers)}</strong>が飲む！</>}
        </p>
        <p className="player-list">協力: {playerListLabel(memberNames, result.cooperators)}<br />裏切り: {playerListLabel(memberNames, result.betrayers)}</p>
      </> : readyToReveal ? (
        <p className="turn-label">全員の投票がそろった</p>
      ) : <>
        <p className="turn-label"><b>{playerLabel(memberNames, votes.length + 1)}</b>の投票</p>
        <div className="vote-buttons">
          <button type="button" className="vote-button vote-green" onClick={() => { sound.vote(); setVotes((v) => [...v, 'cooperate']) }}>
            協力<span className="vote-sub">COOP</span>
          </button>
          <button type="button" className="vote-button vote-red" onClick={() => { sound.vote(); setVotes((v) => [...v, 'betray']) }}>
            裏切り<span className="vote-sub">BETRAY</span>
          </button>
        </div>
      </>}
    </section>

    {showPopup && result && (
      <DrinkerPopup
        heading={result.kind === 'all-cooperate' ? '飲む人なし' : '飲むのは'}
        names={result.drinkers.map((player) => playerLabel(memberNames, player))}
        onNext={nextRound}
        onClose={hidePopup}
      />
    )}
    {revealed
      ? <ResetButtonOnGame onClick={nextRound} />
      : <div className="actions">
          <button type="button" className="button button-primary" onClick={reveal} disabled={!readyToReveal}>
            結果を見る
          </button>
          {votes.length > 0 && (
            <div className="actions-row">
              <button type="button" className="button button-quiet" onClick={() => { sound.cursor(); setVotes((v) => v.slice(0, -1)) }}>1つ戻る</button>
            </div>
          )}
        </div>}
  </GameLayout>
}
