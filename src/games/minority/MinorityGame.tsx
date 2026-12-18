import { useCallback, useState } from 'react'
import DrinkerPopup from '../../components/DrinkerPopup'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { useDelayedPopup } from '../../hooks/useDelayedPopup'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { judgeMajority, type MajorityVote } from '../../lib/gameLogic'
import { playerLabel, playerListLabel } from '../../lib/members'
import { sound } from '../../lib/sound'
import { drawMinorityTopic } from './topics'

export default function MinorityGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const [alive, setAlive] = useState<number[]>(() => Array.from({ length: playerCount }, (_, i) => i + 1))
  const [eliminatedAll, setEliminatedAll] = useState<number[]>([])
  const [topicState, setTopicState] = useState(() => drawMinorityTopic([]))
  const [votes, setVotes] = useState<MajorityVote[]>([])
  const [revealed, setRevealed] = useState(false)
  const [round, setRound] = useState(1)
  const { showPopup, schedulePopup, hidePopup } = useDelayedPopup()
  const topic = topicState.topic

  const resetAll = useCallback(() => {
    setAlive(Array.from({ length: playerCount }, (_, i) => i + 1))
    setEliminatedAll([])
    setTopicState(drawMinorityTopic([]))
    setVotes([])
    setRevealed(false)
    setRound(1)
    hidePopup()
  }, [playerCount, hidePopup])

  const result = revealed ? judgeMajority(alive, votes) : null
  // The game ends once 2 players remain, after at least one question
  // (so a 2-player game still plays one round before both win).
  const finished = result !== null && result.survivors.length <= 2
  const readyToReveal = votes.length === alive.length && !revealed
  const eliminatedSoFar = result ? [...eliminatedAll, ...result.eliminated] : eliminatedAll
  const aliveNow = result ? result.survivors : alive

  const reveal = () => {
    const judged = judgeMajority(alive, votes)
    setRevealed(true)
    schedulePopup(() => {
      if (judged.survivors.length <= 2) sound.fanfare()
      else if (judged.eliminated.length > 0) sound.miss()
      else sound.reveal()
    })
  }

  const nextQuestion = () => {
    if (!result) return
    setAlive(result.survivors)
    setEliminatedAll(eliminatedSoFar)
    setTopicState((current) => drawMinorityTopic(current.used))
    setVotes([])
    setRevealed(false)
    hidePopup()
    setRound((value) => value + 1)
  }

  const redrawTopic = () => {
    sound.cursor()
    setTopicState((current) => drawMinorityTopic(current.used))
    setVotes([])
  }

  return <GameLayout title="マジョリティゲーム" playerCount={playerCount} onReset={resetAll}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>ROUND {String(round).padStart(2, '0')}</span>
        <span>{finished ? 'WINNER' : revealed ? 'RESULT' : readyToReveal ? 'READY' : 'VOTE'}</span>
      </div>
      <p className="instruction">多数側が残留、少数側は脱落して飲む。<br />最後の2人が優勝。</p>
      <div className="big-topic">
        <span className="topic-question">好きな方は？</span>
        {topic.a}<span className="topic-vs">vs</span>{topic.b}
      </div>
      <p className="player-list">
        残り{aliveNow.length}人: {playerListLabel(memberNames, aliveNow)}
        {eliminatedSoFar.length > 0 && <><br />脱落: {playerListLabel(memberNames, eliminatedSoFar)}</>}
      </p>

      {result ? <>
        <div className="tally">
          <div>{topic.a}<strong>{result.aCount}人</strong></div>
          <div>{topic.b}<strong>{result.bCount}人</strong></div>
        </div>
        {finished && <div className="result-banner is-win">YOU WIN</div>}
        <p className="result-text">
          {finished
            ? <>優勝は<strong>{playerListLabel(memberNames, result.survivors)}</strong>！
                {result.eliminated.length > 0 && <><br />飲む人は<strong>{playerListLabel(memberNames, result.eliminated)}</strong>（少数側・脱落）</>}
                <br /><small>ジャンケンで勝敗を決めてもOK</small></>
            : result.kind === 'tie'
              ? <>同数！飲む人なし（脱落なし）</>
              : result.kind === 'unanimous'
                ? <>全員同じ！飲む人なし（脱落なし）</>
                : <>飲む人は<strong>{playerListLabel(memberNames, result.eliminated)}</strong>（少数側・脱落）</>}
        </p>
      </> : readyToReveal ? (
        <p className="turn-label">全員の回答がそろった</p>
      ) : <>
        <p className="turn-label"><b>{playerLabel(memberNames, alive[votes.length])}</b>の回答</p>
        <div className="vote-buttons">
          <button type="button" className="vote-button vote-cyan" onClick={() => { sound.vote(); setVotes((v) => [...v, 'a']) }}>{topic.a}</button>
          <button type="button" className="vote-button vote-pink" onClick={() => { sound.vote(); setVotes((v) => [...v, 'b']) }}>{topic.b}</button>
        </div>
      </>}
    </section>

    {showPopup && result && (
      <DrinkerPopup
        heading={finished ? '優勝は' : result.eliminated.length > 0 ? '飲むのは' : '飲む人なし'}
        names={finished
          ? result.survivors.map((player) => playerLabel(memberNames, player))
          : result.eliminated.map((player) => playerLabel(memberNames, player))}
        sub={finished
          ? [result.eliminated.length > 0 ? `飲む人: ${playerListLabel(memberNames, result.eliminated)}` : null,
             'ジャンケンで勝敗を決めてもOK'].filter(Boolean).join('\n')
          : result.eliminated.length === 0 ? '脱落なし' : undefined}
        nextLabel={finished ? 'もう一度' : '次のお題へ'}
        onNext={finished ? resetAll : nextQuestion}
        onClose={hidePopup}
      />
    )}
    {revealed
      ? <ResetButtonOnGame label={finished ? 'もう一度' : '次のお題へ'} onClick={finished ? resetAll : nextQuestion} />
      : <div className="actions">
          <button type="button" className="button button-primary" onClick={reveal} disabled={!readyToReveal}>
            結果を見る
          </button>
          <div className="actions-row">
            {votes.length > 0 && (
              <button type="button" className="button button-quiet" onClick={() => { sound.cursor(); setVotes((v) => v.slice(0, -1)) }}>1つ戻る</button>
            )}
            <button type="button" className="button button-quiet" onClick={redrawTopic}>お題を引き直す</button>
          </div>
        </div>}
  </GameLayout>
}
