import { useCallback, useEffect, useRef, useState } from 'react'
import DrinkerPopup from '../../components/DrinkerPopup'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { useDelayedPopup } from '../../hooks/useDelayedPopup'
import { useMemberNames } from '../../hooks/useMemberNames'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { usePlayerOrder } from '../../hooks/usePlayerOrder'
import { SANRENTAN_LABELS, judgeSanrentanRound, type SanrentanGuess } from '../../lib/gameLogic'
import { playerLabel, playerListLabel } from '../../lib/members'
import { sound } from '../../lib/sound'
import { drawSanrentanTopic } from './topics'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
const ANNOUNCE_MS = 1900

type Phase = 'answer' | 'handover' | 'guess' | 'announce' | 'result'

/** Tap choices in rank order (1st, 2nd, 3rd); tapping a picked one removes it. */
function RankPicker({ picks, onChange, choices }: {
  picks: number[]
  onChange: (picks: number[]) => void
  choices: string[]
}) {
  const toggle = (index: number) => {
    sound.vote()
    if (picks.includes(index)) onChange(picks.filter((pick) => pick !== index))
    else if (picks.length < 3) onChange([...picks, index])
  }
  return <div className="rank-choices">
    {choices.map((choice, index) => {
      const rank = picks.indexOf(index)
      return (
        <button
          key={index}
          type="button"
          className={`rank-choice${rank >= 0 ? ' is-picked' : ''}`}
          aria-pressed={rank >= 0}
          onClick={() => toggle(index)}
        >
          <span className="rank-letter">{LETTERS[index]}</span>
          <span className="rank-choice-text">{choice}</span>
          {rank >= 0 && <span className="rank-badge">{rank + 1}位</span>}
        </button>
      )
    })}
  </div>
}

export default function SanrentanGame() {
  const [playerCount] = usePlayerCount()
  const [memberNames] = useMemberNames()
  const players = usePlayerOrder(playerCount)
  const [round, setRound] = useState(1)
  const questioner = players[(round - 1) % playerCount]
  const guessers = players.filter((player) => player !== questioner)

  const [topicState, setTopicState] = useState(() => drawSanrentanTopic([]))
  const topic = topicState.topic
  const [phase, setPhase] = useState<Phase>('answer')
  const [answer, setAnswer] = useState<number[]>([])
  const [guesses, setGuesses] = useState<SanrentanGuess[]>([])
  const [picks, setPicks] = useState<number[]>([])
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const { showPopup, schedulePopup, hidePopup } = useDelayedPopup()

  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => clearTimers, [])

  const currentGuesser = guessers[guesses.length]
  const judged = phase === 'result' || phase === 'announce'
    ? judgeSanrentanRound(answer, guesses, questioner)
    : null

  const startRound = useCallback((nextRound: number, keepTopic = false) => {
    clearTimers()
    hidePopup()
    setRound(nextRound)
    if (!keepTopic) setTopicState((current) => drawSanrentanTopic(current.used))
    setAnswer([])
    setGuesses([])
    setPicks([])
    setPhase('answer')
  }, [hidePopup])

  const resetAll = useCallback(() => {
    setTopicState(drawSanrentanTopic([]))
    startRound(1, true)
  }, [startRound])

  const confirmAnswer = () => {
    if (answer.length !== 3) return
    sound.decide()
    setPicks([])
    setPhase('handover')
  }

  const confirmGuess = () => {
    if (picks.length !== 3 || currentGuesser === undefined) return
    sound.decide()
    const nextGuesses = [...guesses, { player: currentGuesser, picks }]
    setGuesses(nextGuesses)
    setPicks([])
    if (nextGuesses.length >= guessers.length) announce(nextGuesses)
    else setPhase('handover')
  }

  const announce = (finalGuesses: SanrentanGuess[]) => {
    setPhase('announce')
    sound.reveal()
    timers.current.push(setTimeout(() => {
      setPhase('result')
      sound.result()
      const result = judgeSanrentanRound(answer, finalGuesses, questioner)
      if (result.drinkers.length > 0) schedulePopup(() => sound.miss())
    }, ANNOUNCE_MS))
  }

  const nextRound = () => startRound(round + 1)

  return <GameLayout title="サンレンタン" playerCount={playerCount} onReset={resetAll}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>ROUND {String(round).padStart(2, '0')}</span>
        <span>{phase === 'result' ? 'RESULT' : phase === 'announce' ? 'ANSWER' : 'PICK'}</span>
      </div>
      <p className="instruction">出題者の1〜3位を当てよう。<br />当てられなかった人は飲む。1人でも当てたら出題者も飲む。</p>
      <div className="big-topic sanrentan-question">{topic.question}</div>
      <p className="turn-label">出題者: <b>{playerLabel(memberNames, questioner)}</b></p>

      {phase === 'answer' && <>
        <p className="turn-label"><b>{playerLabel(memberNames, questioner)}</b>の番<br />自分の1位・2位・3位を順番にタップ</p>
        <RankPicker picks={answer} onChange={setAnswer} choices={topic.choices} />
      </>}

      {phase === 'handover' && currentGuesser !== undefined && <>
        <p className="turn-label"><b>{playerLabel(memberNames, currentGuesser)}</b>に渡してね</p>
        <p className="player-list">予想を入力します。他の人は見ないでね。</p>
      </>}

      {phase === 'guess' && currentGuesser !== undefined && <>
        <p className="turn-label"><b>{playerLabel(memberNames, currentGuesser)}</b>の予想<br />出題者の1位・2位・3位を順番にタップ</p>
        <RankPicker picks={picks} onChange={setPicks} choices={topic.choices} />
      </>}

      {phase === 'announce' && <>
        <p className="turn-label">{playerLabel(memberNames, questioner)}の正解は…</p>
        <div className="sanrentan-answer">
          {answer.map((choice, i) => (
            <div key={i} className="sanrentan-answer-row" style={{ animationDelay: `${i * 0.45}s` }}>
              <span className="rank-badge-static">{i + 1}位</span>
              <span>{topic.choices[choice]}</span>
            </div>
          ))}
        </div>
      </>}

      {phase === 'result' && judged && <>
        <div className="sanrentan-answer">
          {answer.map((choice, i) => (
            <div key={i} className="sanrentan-answer-row is-static">
              <span className="rank-badge-static">{i + 1}位</span>
              <span>{topic.choices[choice]}</span>
            </div>
          ))}
        </div>
        <div className="sanrentan-results">
          {judged.results.map((result) => {
            const guess = guesses.find((entry) => entry.player === result.player)
            return (
              <p key={result.player} className="player-list">
                <b>{playerLabel(memberNames, result.player)}</b>: {guess ? guess.picks.map((pick) => topic.choices[pick]).join(' → ') : ''}
                {' '}→ <strong className={result.kind ? 'hit-label' : 'miss-label'}>{result.kind ? SANRENTAN_LABELS[result.kind] : '外れ'}</strong>
              </p>
            )
          })}
        </div>
        <p className="result-text">
          {judged.anyHit
            ? <>当てた人がいるので、出題者<strong>{playerLabel(memberNames, questioner)}</strong>も飲む！</>
            : <>全員外れ！出題者<strong>{playerLabel(memberNames, questioner)}</strong>は飲まない</>}
          <br />飲む人は<strong>{playerListLabel(memberNames, judged.drinkers)}</strong>
        </p>
      </>}
    </section>

    {showPopup && judged && judged.drinkers.length > 0 && (
      <DrinkerPopup
        heading="飲むのは"
        names={judged.drinkers.length >= playerCount ? ['全員'] : judged.drinkers.map((player) => playerLabel(memberNames, player))}
        sub={judged.anyHit
          ? `当てた人がいるので出題者（${playerLabel(memberNames, questioner)}）も飲みます`
          : `全員外れたので出題者（${playerLabel(memberNames, questioner)}）は飲みません`}
        nextLabel="次のラウンドへ"
        onNext={nextRound}
        onClose={hidePopup}
      />
    )}
    {phase === 'result'
      ? <ResetButtonOnGame onClick={nextRound} />
      : phase === 'answer' ? <div className="actions">
          <button type="button" className="button button-primary" onClick={confirmAnswer} disabled={answer.length !== 3}>
            確定する
          </button>
        </div>
      : phase === 'handover' ? <div className="actions">
          <button type="button" className="button button-primary" onClick={() => { sound.decide(); setPhase('guess') }}>
            {currentGuesser !== undefined ? `${playerLabel(memberNames, currentGuesser)}が入力する` : '入力する'}
          </button>
        </div>
      : phase === 'guess' ? <div className="actions">
          <button type="button" className="button button-primary" onClick={confirmGuess} disabled={picks.length !== 3}>
            予想を確定する
          </button>
        </div>
      : <div className="actions">
          <button type="button" className="button button-primary" disabled>発表中…</button>
        </div>}
  </GameLayout>
}
