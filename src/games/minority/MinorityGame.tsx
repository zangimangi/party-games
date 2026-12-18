import { useCallback, useState } from 'react'
import DrinkerPopup from '../../components/DrinkerPopup'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { judgeMinority } from '../../lib/gameLogic'
import { pickMinorityTopic, type MinorityTopic } from './topics'
import { playerLabel, playerListLabel } from '../../lib/members'
import { sound } from '../../lib/sound'

type Vote = 'a' | 'b'

export default function MinorityGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const [topic, setTopic] = useState<MinorityTopic>(() => pickMinorityTopic())
  const [votes, setVotes] = useState<Vote[]>([])
  const [revealed, setRevealed] = useState(false)
  const [round, setRound] = useState(1)
  const [showPopup, setShowPopup] = useState(false)

  const startRound = useCallback((previous: MinorityTopic | null) => {
    setTopic(pickMinorityTopic(previous))
    setVotes([])
    setRevealed(false)
    setShowPopup(false)
  }, [])

  const resetAll = useCallback(() => {
    startRound(null)
    setRound(1)
  }, [startRound])


  const nextRound = () => {
    startRound(topic)
    setRound((value) => value + 1)
  }

  const aCount = votes.filter((vote) => vote === 'a').length
  const bCount = votes.length - aCount
  const result = revealed ? judgeMinority(aCount, bCount) : null
  const readyToReveal = votes.length === playerCount && !revealed
  const drinkerPlayers = result
    ? votes.flatMap((vote, i) => result.kind === 'tie' || (result.kind === 'minority' && vote === result.side) ? [i + 1] : [])
    : []

  return <GameLayout title="多数派ゲーム" playerCount={playerCount} onReset={resetAll}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>ROUND {String(round).padStart(2, '0')}</span>
        <span>{revealed ? 'RESULT' : readyToReveal ? 'READY' : 'VOTE'}</span>
      </div>
      <p className="instruction">少数派が飲む。同数なら全員飲む。<br />少数派が1人だけなら倍。</p>
      <div className="big-topic">{topic.a} <span style={{ color: 'var(--gold)' }}>VS</span> {topic.b}</div>

      {result ? <>
        <div className="tally">
          <div>{topic.a}<strong>{aCount}人</strong></div>
          <div>{topic.b}<strong>{bCount}人</strong></div>
        </div>
        <p className="result-text">
          {result.kind === 'tie'
            ? <>同数！<strong>全員{playerCount}人</strong>が飲む！<br /><strong>{playerListLabel(memberNames, drinkerPlayers)}</strong></>
            : result.kind === 'unanimous'
              ? <>全員同じ！少数派なし、飲む人なし！</>
              : <>少数派の<strong>「{result.side === 'a' ? topic.a : topic.b}」{playerListLabel(memberNames, drinkerPlayers)}</strong>が飲む{result.double ? '（倍！）' : '！'}</>}
        </p>
      </> : readyToReveal ? (
        <p className="turn-label">全員の回答がそろった</p>
      ) : <>
        <p className="turn-label"><b>{playerLabel(memberNames, votes.length + 1)}</b>の回答</p>
        <div className="vote-buttons">
          <button type="button" className="vote-button vote-cyan" onClick={() => { sound.vote(); setVotes((v) => [...v, 'a']) }}>{topic.a}</button>
          <button type="button" className="vote-button vote-pink" onClick={() => { sound.vote(); setVotes((v) => [...v, 'b']) }}>{topic.b}</button>
        </div>
      </>}
    </section>

    {showPopup && result && (
      <DrinkerPopup
        heading={result.kind === 'unanimous' ? '飲む人なし' : '飲むのは'}
        names={result.kind === 'unanimous' ? [] : result.kind === 'tie' ? ['全員'] : drinkerPlayers.map((player) => playerLabel(memberNames, player))}
        sub={result.kind === 'tie'
          ? playerListLabel(memberNames, drinkerPlayers)
          : result.kind === 'minority' && result.double ? '倍！' : undefined}
        onNext={nextRound}
        onClose={() => setShowPopup(false)}
      />
    )}
    {revealed
      ? <ResetButtonOnGame onClick={nextRound} />
      : <div className="actions">
          <button type="button" className="button button-primary" onClick={() => { setRevealed(true); setShowPopup(true); const judged = judgeMinority(aCount, bCount); if (judged.kind === 'unanimous') sound.fanfare(); else sound.miss() }} disabled={!readyToReveal}>
            結果を見る
          </button>
          <div className="actions-row">
            {votes.length > 0 && (
              <button type="button" className="button button-quiet" onClick={() => { sound.cursor(); setVotes((v) => v.slice(0, -1)) }}>1つ戻る</button>
            )}
            <button type="button" className="button button-quiet" onClick={() => { sound.cursor(); startRound(topic) }}>お題を引き直す</button>
          </div>
        </div>}
  </GameLayout>
}
