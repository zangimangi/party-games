import { useCallback, useEffect, useRef, useState } from 'react'
import DrinkerPopup from '../../components/DrinkerPopup'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { useDelayedPopup } from '../../hooks/useDelayedPopup'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { usePlayerOrder } from '../../hooks/usePlayerOrder'
import { judgeWordWolf, pickWordWolfWords } from '../../lib/gameLogic'
import { playerLabel, playerListLabel } from '../../lib/members'
import { sound } from '../../lib/sound'
import { drawWordWolfTable, type WordWolfTable } from './topics'

// Discussion time scales with player count: 3 players = 60s,
// +20s per extra player, capped at 180s.
const discussSecondsFor = (count: number) => Math.min(60 + (count - 3) * 20, 180)
// Announcement (ウルフは○○！) plays before the result details;
// the drinker popup follows the details by the shared 1.5s.
const ANNOUNCE_MS = 1900

type Phase = 'handover' | 'shown' | 'discuss' | 'vote' | 'announce' | 'result'

type RoundSetup = {
  table: WordWolfTable
  majorityWord: string
  wolfWord: string
  wolf: number
}

function setupRound(used: WordWolfTable[], players: number[]): { setup: RoundSetup; used: WordWolfTable[] } {
  const drawn = drawWordWolfTable(used)
  const [majorityWord, wolfWord] = pickWordWolfWords(drawn.table.words)
  const wolf = players[Math.floor(Math.random() * players.length)] ?? players[0]
  return { setup: { table: drawn.table, majorityWord, wolfWord, wolf }, used: drawn.used }
}

export default function WordWolfGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const order = usePlayerOrder(playerCount)
  const usedTables = useRef<WordWolfTable[]>([])
  const [roundState, setRoundState] = useState(() => {
    const initial = setupRound([], order)
    usedTables.current = initial.used
    return initial
  })
  const [phase, setPhase] = useState<Phase>('handover')
  const [dealIndex, setDealIndex] = useState(0)
  const [votes, setVotes] = useState<number[]>([])
  const [secondsLeft, setSecondsLeft] = useState(() => discussSecondsFor(playerCount))
  const [timerRunning, setTimerRunning] = useState(false)
  const [round, setRound] = useState(1)
  const { showPopup, schedulePopup, hidePopup } = useDelayedPopup()
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clearTimers, [])

  const { majorityWord, wolfWord, wolf } = roundState.setup
  const tooFewPlayers = playerCount < 3
  const currentPlayer = order[dealIndex] ?? dealIndex + 1
  const isLastDeal = dealIndex >= playerCount - 1
  const wordFor = (player: number) => (player === wolf ? wolfWord : majorityWord)
  const voter = order[votes.length]
  const readyToReveal = !tooFewPlayers && phase === 'vote' && votes.length === playerCount
  const result = phase === 'result' || phase === 'announce' ? judgeWordWolf(order, votes, wolf) : null

  const startRound = useCallback((nextRound: number, resetUsed: boolean) => {
    clearTimers()
    const drawn = setupRound(resetUsed ? [] : usedTables.current, order)
    usedTables.current = drawn.used
    setRoundState(drawn)
    setPhase('handover')
    setDealIndex(0)
    setVotes([])
    setSecondsLeft(discussSecondsFor(playerCount))
    setTimerRunning(false)
    setRound(nextRound)
    hidePopup()
  }, [order, hidePopup, playerCount])

  const resetAll = useCallback(() => startRound(1, true), [startRound])
  const nextRound = useCallback(() => startRound(round + 1, false), [startRound, round])

  // Discussion timer: counts down only while running; chimes at zero.
  useEffect(() => {
    if (!timerRunning) return
    const id = setInterval(() => {
      setSecondsLeft((value) => {
        if (value <= 1) {
          setTimerRunning(false)
          sound.go()
          return 0
        }
        return value - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [timerRunning])

  const showWord = () => {
    sound.reveal()
    setPhase('shown')
  }

  const hideAndNext = () => {
    sound.decide()
    if (isLastDeal) {
      setPhase('discuss')
      setSecondsLeft(discussSecondsFor(playerCount))
      setTimerRunning(false)
    } else {
      setDealIndex((value) => value + 1)
      setPhase('handover')
    }
  }

  const castVote = (target: number) => {
    sound.vote()
    setVotes((current) => [...current, target])
  }

  const reveal = () => {
    if (!readyToReveal) return
    sound.reveal()
    setPhase('announce')
    timers.current.push(setTimeout(() => {
      setPhase('result')
      const judged = judgeWordWolf(order, votes, wolf)
      if (judged.drinkers.length > 0) schedulePopup(() => sound.miss())
    }, ANNOUNCE_MS))
  }

  const timerText = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, '0')}`

  return <GameLayout title="ワードウルフ" playerCount={playerCount} onReset={resetAll}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>ROUND {String(round).padStart(2, '0')}</span>
        <span>
          {phase === 'handover' || phase === 'shown' ? `WORD ${dealIndex + 1} / ${playerCount}`
            : phase === 'discuss' ? 'TALK'
            : phase === 'vote' ? (readyToReveal ? 'READY' : `VOTE ${votes.length + 1} / ${playerCount}`)
            : 'RESULT'}
        </span>
      </div>
      <p className="instruction">1人だけ違う単語を持っているよ。<br />単語を直接言わずに話して、ウルフを見つけよう。</p>

      {tooFewPlayers ? (
        <p className="min-players-note">3人以上でプレイできます<br />設定で人数を3人以上にしてください</p>
      ) : <>

      {phase === 'handover' && <>
        <p className="turn-label"><b>{playerLabel(memberNames, currentPlayer)}</b>の番</p>
        <button type="button" className="ito-card wordwolf-card" onClick={showWord} aria-label="タップで自分の単語を見る">
          <span className="ito-card-mark" aria-hidden="true">?</span>
          <span className="ito-card-owner">{playerLabel(memberNames, currentPlayer)}</span>
        </button>
        <div className="tap-hint is-visible" aria-hidden="true">TAP!</div>
      </>}

      {phase === 'shown' && <>
        <p className="turn-label"><b>{playerLabel(memberNames, currentPlayer)}</b>の単語</p>
        <div className="wordwolf-word">{wordFor(currentPlayer)}</div>
        <p className="player-list">覚えたら隠して{isLastDeal ? '話し合いへ' : '次の人へ渡してね'}。</p>
      </>}

      {phase === 'discuss' && <>
        <p className="turn-label">話し合いの時間</p>
        <div className={`timer-display${secondsLeft === 0 ? ' is-done' : ''}`}>{timerText}</div>
        <div className="timer-buttons">
          <button type="button" className="button button-primary" onClick={() => { sound.decide(); setTimerRunning((value) => !value) }} disabled={secondsLeft === 0}>
            {timerRunning ? 'ストップ' : 'スタート'}
          </button>
          <button type="button" className="button button-quiet" onClick={() => { sound.cursor(); setTimerRunning(false); setSecondsLeft(discussSecondsFor(playerCount)) }}>
            リセット
          </button>
        </div>
        <p className="player-list">単語そのものは言わずに、それぞれの単語について話そう。</p>
      </>}

      {phase === 'vote' && !readyToReveal && <>
        <p className="turn-label"><b>{playerLabel(memberNames, voter)}</b>の投票</p>
        <p className="player-list">ウルフだと思う人を1人選んでね（自分には投票できない）。</p>
        <div className="rank-choices wordwolf-vote">
          {order.filter((player) => player !== voter).map((player) => (
            <button key={player} type="button" className="rank-choice" onClick={() => castVote(player)}>
              <span className="rank-choice-text">{playerLabel(memberNames, player)}</span>
            </button>
          ))}
        </div>
      </>}

      {phase === 'vote' && readyToReveal && (
        <p className="turn-label">全員の投票がそろった</p>
      )}

      {phase === 'announce' && result && (
        <div className="wordwolf-announce">ウルフは<br />{playerLabel(memberNames, wolf)}！</div>
      )}

      {phase === 'result' && result && <>
        <p className="result-text">
          最多得票は<strong>{playerListLabel(memberNames, result.topGetters)}</strong>（{result.topCount}票）<br />
          ウルフは<strong>{playerLabel(memberNames, wolf)}</strong>だった！
        </p>
        <div className="tally">
          <div>みんなの単語<strong className="wordwolf-tally-word">{majorityWord}</strong></div>
          <div>ウルフの単語<strong className="wordwolf-tally-word">{wolfWord}</strong></div>
        </div>
        <p className="result-text">
          {result.wolfCaught
            ? <>ウルフがつかまった！飲むのは<strong>{playerLabel(memberNames, wolf)}</strong></>
            : <>ウルフは逃げ切った！市民全員が飲む<br /><strong>{playerListLabel(memberNames, result.drinkers)}</strong></>}
        </p>
        <p className="player-list">
          {order.map((player) => `${playerLabel(memberNames, player)}: ${result.counts.get(player) ?? 0}票`).join('　')}
        </p>
      </>}

      </>}
    </section>

    {showPopup && result && result.drinkers.length > 0 && (
      <DrinkerPopup
        heading="飲むのは"
        names={result.drinkers.length >= playerCount ? ['全員'] : result.drinkers.map((player) => playerLabel(memberNames, player))}
        nextLabel="次のラウンドへ"
        onNext={nextRound}
        onClose={hidePopup}
      />
    )}
    {!tooFewPlayers && (phase === 'shown'
      ? <div className="actions">
          <button type="button" className="button button-primary" onClick={hideAndNext}>
            {isLastDeal ? '隠して話し合いへ' : '隠して次の人へ'}
          </button>
        </div>
      : phase === 'discuss'
        ? <div className="actions">
            <button type="button" className="button button-primary" onClick={() => { sound.decide(); setTimerRunning(false); setPhase('vote') }}>投票へ進む</button>
          </div>
        : phase === 'result'
          ? <ResetButtonOnGame onClick={nextRound} />
          : phase === 'vote'
            ? <div className="actions">
                <button type="button" className="button button-primary" onClick={reveal} disabled={!readyToReveal}>
                  結果を見る
                </button>
              </div>
            : null)}
  </GameLayout>
}
