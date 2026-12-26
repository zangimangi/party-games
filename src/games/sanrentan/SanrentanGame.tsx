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
import { loadCustomTopics, loadHiddenTopics, saveCustomTopics, saveHiddenTopics } from './customTopics'
import { drawSanrentanTopic, sanrentanTopics, type SanrentanTopic } from './topics'

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G']
const ANNOUNCE_MS = 1900

type Phase = 'answer' | 'handover' | 'guess' | 'announce' | 'result' | 'create' | 'manage'

type PendingDelete = { kind: 'custom' | 'builtin'; topic: SanrentanTopic }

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

  // Custom topics are loaded once and held by reference, so the `used`
  // identity checks in drawSanrentanTopic stay consistent all session.
  const [customTopics, setCustomTopics] = useState<SanrentanTopic[]>(() => loadCustomTopics())
  const [hiddenTopics, setHiddenTopics] = useState<string[]>(() => loadHiddenTopics())
  const [topicState, setTopicState] = useState(() => drawSanrentanTopic([], customTopics, hiddenTopics))
  const topic = topicState.topic
  const [phase, setPhase] = useState<Phase>('answer')
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null)
  const [draftQuestion, setDraftQuestion] = useState('')
  const [draftChoices, setDraftChoices] = useState<string[]>(() => Array(7).fill(''))
  const [savedTopic, setSavedTopic] = useState<SanrentanTopic | null>(null)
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
    if (!keepTopic) setTopicState((current) => drawSanrentanTopic(current.used, customTopics, hiddenTopics))
    setAnswer([])
    setGuesses([])
    setPicks([])
    setPhase('answer')
  }, [hidePopup, customTopics, hiddenTopics])

  const resetAll = useCallback(() => {
    setTopicState(drawSanrentanTopic([], customTopics, hiddenTopics))
    startRound(1, true)
  }, [startRound, customTopics, hiddenTopics])

  const trimmedChoices = draftChoices.map((choice) => choice.trim())
  const canSaveTopic = draftQuestion.trim() !== ''
    && trimmedChoices.every((choice) => choice !== '')
    && new Set(trimmedChoices).size === 7

  const saveTopic = () => {
    if (!canSaveTopic) return
    sound.decide()
    const created: SanrentanTopic = { question: draftQuestion.trim(), choices: trimmedChoices }
    const next = [...customTopics, created]
    setCustomTopics(next)
    saveCustomTopics(next)
    setSavedTopic(created)
    setDraftQuestion('')
    setDraftChoices(Array(7).fill(''))
  }

  /** Start the current round with a specific topic (round/questioner kept). */
  const playWithTopic = (target: SanrentanTopic) => {
    sound.decide()
    clearTimers()
    hidePopup()
    setTopicState((current) => ({
      topic: target,
      used: current.used.includes(target) ? current.used : [...current.used, target],
    }))
    setAnswer([])
    setGuesses([])
    setPicks([])
    setSavedTopic(null)
    setPhase('answer')
  }

  const playWithSavedTopic = () => {
    if (!savedTopic) return
    playWithTopic(savedTopic)
  }

  const confirmDelete = () => {
    if (!pendingDelete) return
    sound.decide()
    const { kind, topic: target } = pendingDelete
    if (kind === 'custom') {
      const next = customTopics.filter((entry) => entry !== target)
      setCustomTopics(next)
      saveCustomTopics(next)
      if (savedTopic === target) setSavedTopic(null)
    } else if (!hiddenTopics.includes(target.question)) {
      const next = [...hiddenTopics, target.question]
      setHiddenTopics(next)
      saveHiddenTopics(next)
    }
    setPendingDelete(null)
  }

  const restoreBuiltins = () => {
    sound.decide()
    setHiddenTopics([])
    saveHiddenTopics([])
  }

  const visibleBuiltins = sanrentanTopics.filter((entry) => !hiddenTopics.includes(entry.question))

  const cancelCreate = () => {
    sound.cursor()
    setSavedTopic(null)
    setPhase('answer')
  }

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
        <span>{phase === 'result' ? 'RESULT' : phase === 'announce' ? 'ANSWER' : phase === 'create' ? 'CREATE' : phase === 'manage' ? 'MANAGE' : 'PICK'}</span>
      </div>
      <p className="instruction">出題者の1〜3位を順番通り当てよう。サンレンタンのみ当たり。<br />当てられなかった人は飲む。1人でも当てたら出題者も飲む。</p>
      <div className="big-topic sanrentan-question">{topic.question}</div>
      <p className="turn-label">出題者: <b>{playerLabel(memberNames, questioner)}</b></p>

      {phase === 'answer' && <>
        <p className="turn-label"><b>{playerLabel(memberNames, questioner)}</b>の番<br />自分の1位・2位・3位を順番にタップ</p>
        <RankPicker picks={answer} onChange={setAnswer} choices={topic.choices} />
      </>}

      {phase === 'create' && <>
        <p className="turn-label">お題を作る</p>
        <div className="topic-form">
          <label className="topic-field">
            <span>質問</span>
            <input
              type="text"
              value={draftQuestion}
              onChange={(event) => setDraftQuestion(event.target.value)}
              placeholder="例: 一番好きなのは？"
            />
          </label>
          {draftChoices.map((choice, index) => (
            <label key={index} className="topic-field">
              <span>{LETTERS[index]}</span>
              <input
                type="text"
                value={choice}
                onChange={(event) => setDraftChoices((current) => current.map((entry, i) => (i === index ? event.target.value : entry)))}
              />
            </label>
          ))}
        </div>
        {savedTopic && <div className="topic-saved">
          <p className="player-list">保存しました: {savedTopic.question}</p>
          <button type="button" className="button button-primary" onClick={playWithSavedTopic}>
            このお題で遊ぶ
          </button>
        </div>}
      </>}

      {phase === 'manage' && <>
        <p className="turn-label">お題を整理</p>
        <div className="manage-topics">
          <p className="manage-heading">自作のお題（{customTopics.length}）</p>
          {customTopics.length === 0
            ? <p className="player-list">まだありません</p>
            : customTopics.map((entry, index) => (
              <div key={`custom-${entry.question}-${index}`} className="manage-topic-row">
                <span className="manage-topic-question">{entry.question}</span>
                <div className="manage-topic-buttons">
                  <button type="button" className="button button-quiet manage-topic-button" onClick={() => playWithTopic(entry)}>
                    選択
                  </button>
                  <button type="button" className="button button-quiet manage-topic-button" onClick={() => { sound.cursor(); setPendingDelete({ kind: 'custom', topic: entry }) }}>
                    削除
                  </button>
                </div>
              </div>
            ))}
          <p className="manage-heading">最初からのお題（{visibleBuiltins.length}）</p>
          {visibleBuiltins.map((entry) => (
            <div key={`builtin-${entry.question}`} className="manage-topic-row">
              <span className="manage-topic-question">{entry.question}</span>
              <div className="manage-topic-buttons">
                <button type="button" className="button button-quiet manage-topic-button" onClick={() => playWithTopic(entry)}>
                  選択
                </button>
                <button type="button" className="button button-quiet manage-topic-button" onClick={() => { sound.cursor(); setPendingDelete({ kind: 'builtin', topic: entry }) }}>
                  削除
                </button>
              </div>
            </div>
          ))}
          {hiddenTopics.length > 0 && (
            <button type="button" className="button button-quiet manage-restore" onClick={restoreBuiltins}>
              最初からのお題を全て復元
            </button>
          )}
        </div>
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
                {' '}→ <strong className={result.kind === 'sanrentan' ? 'hit-label' : 'miss-label'}>{result.kind ? SANRENTAN_LABELS[result.kind] : '外れ'}</strong>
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

    {pendingDelete && (
      <div className="popup-overlay" onClick={() => setPendingDelete(null)} role="presentation">
        <div
          className="popup-panel"
          role="dialog"
          aria-modal="true"
          aria-label="削除の確認"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="popup-heading">削除しますか</div>
          <p className="popup-sub">『{pendingDelete.topic.question}』を削除しますか</p>
          <button
            type="button"
            className="button button-primary popup-next"
            onClick={confirmDelete}
          >
            削除する
          </button>
          <button
            type="button"
            className="button button-quiet popup-close"
            onClick={() => { sound.cursor(); setPendingDelete(null) }}
          >
            キャンセル
          </button>
        </div>
      </div>
    )}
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
      : phase === 'create' ? <div className="actions">
          <button type="button" className="button button-primary" onClick={saveTopic} disabled={!canSaveTopic}>
            保存する
          </button>
          <button type="button" className="button button-quiet" onClick={cancelCreate}>
            キャンセル
          </button>
        </div>
      : phase === 'manage' ? <div className="actions">
          <button type="button" className="button button-quiet" onClick={() => { sound.cursor(); setPhase('answer') }}>
            もどる
          </button>
        </div>
      : phase === 'answer' ? <div className="actions">
          <button type="button" className="button button-primary" onClick={confirmAnswer} disabled={answer.length !== 3}>
            確定する
          </button>
          <button type="button" className="button button-quiet" onClick={() => { sound.cursor(); setPhase('create') }}>
            お題を作る
          </button>
          <button type="button" className="button button-quiet" onClick={() => { sound.cursor(); setPhase('manage') }}>
            お題を整理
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
