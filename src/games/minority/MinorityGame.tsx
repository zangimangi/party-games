import { useCallback, useState } from 'react'
import DrinkerPopup from '../../components/DrinkerPopup'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { useDelayedPopup } from '../../hooks/useDelayedPopup'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { usePlayerOrder } from '../../hooks/usePlayerOrder'
import { judgeMajority, type MajorityVote } from '../../lib/gameLogic'
import { playerLabel, playerListLabel } from '../../lib/members'
import { sound } from '../../lib/sound'
import { drawMinorityTopic } from './topics'

export default function MinorityGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const players = usePlayerOrder(playerCount)
  const [topicState, setTopicState] = useState(() => drawMinorityTopic([]))
  const [votes, setVotes] = useState<MajorityVote[]>([])
  const [revealed, setRevealed] = useState(false)
  const [round, setRound] = useState(1)
  const { showPopup, schedulePopup, hidePopup } = useDelayedPopup()
  const topic = topicState.topic

  const resetAll = useCallback(() => {
    setTopicState(drawMinorityTopic([]))
    setVotes([])
    setRevealed(false)
    setRound(1)
    hidePopup()
  }, [hidePopup])

  const tooFewPlayers = playerCount < 3
  const result = revealed ? judgeMajority(players, votes) : null
  const readyToReveal = !tooFewPlayers && votes.length === players.length && !revealed
  const majoritySide = result?.kind === 'decided' ? (result.aCount > result.bCount ? 'a' : 'b') : null
  const choiceClass = (side: 'a' | 'b') =>
    !result ? '' : result.kind === 'tie' ? ' is-even'
      : majoritySide === side || (result.kind === 'unanimous' && (side === 'a' ? result.aCount : result.bCount) > 0)
        ? ' is-majority' : ' is-minority'

  const reveal = () => {
    const judged = judgeMajority(players, votes)
    setRevealed(true)
    if (judged.kind === 'decided') sound.result()
    else sound.reveal()
    if (judged.drinkers.length > 0) schedulePopup(() => sound.miss())
  }

  const nextQuestion = () => {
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
        <span>{revealed ? 'RESULT' : readyToReveal ? 'READY' : 'VOTE'}</span>
      </div>
      <p className="instruction">多数側は飲まない。少数側が飲む。</p>
      <div className="big-topic">
        <span className="topic-question">どっち派？</span>
        <span className={`topic-choice${choiceClass('a')}`}>{topic.a}</span>
        <span className="topic-vs">vs</span>
        <span className={`topic-choice${choiceClass('b')}`}>{topic.b}</span>
      </div>

      {tooFewPlayers ? (
        <p className="min-players-note">3人以上でプレイできます<br />設定で人数を3人以上にしてください</p>
      ) : result ? <>
        <div className="tally">
          <div className={`tally-choice${choiceClass('a')}`}>{topic.a}<strong>{result.aCount}人</strong></div>
          <div className={`tally-choice${choiceClass('b')}`}>{topic.b}<strong>{result.bCount}人</strong></div>
        </div>
        <p className="result-text">
          {result.kind === 'tie'
              ? <>同数！飲む人なし</>
              : result.kind === 'unanimous'
                ? <>全員同じ！飲む人なし</>
                : <>多数派は<strong>{majoritySide === 'a' ? topic.a : topic.b}</strong>。飲む人は<strong>{playerListLabel(memberNames, result.drinkers)}</strong>（少数側）</>}
        </p>
      </> : readyToReveal ? (
        <p className="turn-label">全員の回答がそろった</p>
      ) : <>
        <p className="turn-label"><b>{playerLabel(memberNames, players[votes.length])}</b>の回答</p>
        <div className="vote-buttons">
          <button type="button" className="vote-button vote-cyan" onClick={() => { sound.vote(); setVotes((v) => [...v, 'a']) }}>{topic.a}</button>
          <button type="button" className="vote-button vote-pink" onClick={() => { sound.vote(); setVotes((v) => [...v, 'b']) }}>{topic.b}</button>
        </div>
      </>}
    </section>

    {showPopup && result && result.drinkers.length > 0 && (
      <DrinkerPopup
        heading="飲むのは"
        names={result.drinkers.map((player) => playerLabel(memberNames, player))}
        nextLabel="次のお題へ"
        onNext={nextQuestion}
        onClose={hidePopup}
      />
    )}
    {revealed
      ? <ResetButtonOnGame label="次のお題へ" onClick={nextQuestion} />
      : <div className="actions">
          <button type="button" className="button button-primary" onClick={reveal} disabled={!readyToReveal}>
            結果を見る
          </button>
          <div className="actions-row">
            <button type="button" className="button button-quiet" onClick={redrawTopic}>お題を引き直す</button>
          </div>
        </div>}
  </GameLayout>
}
