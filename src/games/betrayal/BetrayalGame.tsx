import { useCallback, useEffect, useRef, useState } from 'react'
import DrinkerPopup from '../../components/DrinkerPopup'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { useDelayedPopup } from '../../hooks/useDelayedPopup'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { usePlayerOrder } from '../../hooks/usePlayerOrder'
import { judgeBetrayal, type BetrayalVote } from '../../lib/gameLogic'
import { playerLabel, playerListLabel } from '../../lib/members'
import { sound } from '../../lib/sound'

// Result kind is announced with an animation first; details and the
// drinker popup (1.5s after the details) follow.
const ANNOUNCE_MS = 2100
const ANNOUNCE_TEXT = {
  'solo-betray': '裏切り成功',
  'multi-betray': '裏切り失敗',
  'all-cooperate': '全員協力',
} as const

export default function BetrayalGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const order = usePlayerOrder(playerCount)
  const [votes, setVotes] = useState<BetrayalVote[]>([])
  const [revealed, setRevealed] = useState(false)
  const [announcing, setAnnouncing] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clearTimers, [])
  const [round, setRound] = useState(1)
  const { showPopup, schedulePopup, hidePopup } = useDelayedPopup()

  const resetAll = useCallback(() => {
    clearTimers()
    setAnnouncing(false)
    setVotes([])
    setRevealed(false)
    setRound(1)
    hidePopup()
  }, [])


  const nextRound = () => {
    clearTimers()
    setAnnouncing(false)
    setVotes([])
    setRevealed(false)
    hidePopup()
    setRound((value) => value + 1)
  }

  const tooFewPlayers = playerCount < 3
  const judged = judgeBetrayal(order, votes)
  const result = revealed ? judged : null
  const readyToReveal = !tooFewPlayers && votes.length === playerCount && !revealed && !announcing

  const reveal = () => {
    if (!readyToReveal) return
    setAnnouncing(true)
    if (judged.kind === 'solo-betray') sound.reveal()
    else if (judged.kind === 'multi-betray') sound.miss()
    else sound.go()
    timers.current.push(setTimeout(() => {
      setAnnouncing(false)
      setRevealed(true)
      if (judged.drinkers.length > 0) schedulePopup(() => sound.miss())
    }, ANNOUNCE_MS))
  }

  return <GameLayout title="裏切りゲーム" playerCount={playerCount} onReset={resetAll}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>ROUND {String(round).padStart(2, '0')}</span>
        <span>{revealed ? 'RESULT' : announcing ? 'RESULT' : readyToReveal ? 'READY' : 'VOTE'}</span>
      </div>
      <p className="instruction">1人だけ裏切れば他の全員が飲む。2人以上は裏切り者が飲む。<br />全員協力なら全員が飲む。</p>

      {tooFewPlayers ? (
        <p className="min-players-note">3人以上でプレイできます<br />設定で人数を3人以上にしてください</p>
      ) : announcing ? (
        <div className={`betrayal-announce is-${judged.kind}`}>{ANNOUNCE_TEXT[judged.kind]}</div>
      ) : result ? <>
        <div className="tally">
          <div>協力<strong>{result.cooperators.length}人</strong></div>
          <div>裏切り<strong>{result.betrayers.length}人</strong></div>
        </div>
        <p className="result-text">
          {result.kind === 'all-cooperate'
            ? <>全員協力！<br /><strong>{playerListLabel(memberNames, result.drinkers)}</strong>全員が飲む！</>
            : result.kind === 'solo-betray'
              ? <><strong>{playerLabel(memberNames, result.betrayers[0])}</strong>だけ裏切り！<br /><strong>{playerListLabel(memberNames, result.drinkers)}</strong>が飲む！</>
              : <>裏切り{result.betrayers.length}人！<br /><strong>{playerListLabel(memberNames, result.drinkers)}</strong>が飲む！</>}
        </p>
        <p className="player-list">協力: {playerListLabel(memberNames, result.cooperators)}<br />裏切り: {playerListLabel(memberNames, result.betrayers)}</p>
      </> : readyToReveal ? (
        <p className="turn-label">全員の投票がそろった</p>
      ) : <>
        <p className="turn-label"><b>{playerLabel(memberNames, order[votes.length])}</b>の投票</p>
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

    {showPopup && result && result.drinkers.length > 0 && (
      <DrinkerPopup
        heading="飲むのは"
        names={result.drinkers.length >= playerCount ? ['全員'] : result.drinkers.map((player) => playerLabel(memberNames, player))}
        onNext={nextRound}
        onClose={hidePopup}
      />
    )}
    {revealed
      ? <ResetButtonOnGame onClick={nextRound} />
      : <div className="actions">
          <button type="button" className="button button-primary" onClick={reveal} disabled={!readyToReveal}>
            {announcing ? '発表中…' : '結果を見る'}
          </button>
        </div>}
  </GameLayout>
}
