import { useCallback, useState } from 'react'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { dealItoNumbers } from '../../lib/gameLogic'
import { pickTopic } from './pickTopic'
import { itoTopics } from './topics'
import { sound } from '../../lib/sound'

type Phase = 'topic' | 'dealing' | 'done'

export default function ItoTopicGame() {
  const [playerCount, setPlayerCount] = usePlayerCount()
  const [topic, setTopic] = useState(() => pickTopic(itoTopics))
  const [phase, setPhase] = useState<Phase>('topic')
  const [numbers, setNumbers] = useState<number[]>([])
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(false)
  const [round, setRound] = useState(1)

  const resetAll = useCallback(() => {
    setTopic(pickTopic(itoTopics))
    setPhase('topic')
    setNumbers([])
    setIndex(0)
    setShown(false)
    setRound(1)
  }, [])

  const changePlayers = (count: number) => {
    setPlayerCount(count)
    resetAll()
  }

  const nextRound = () => {
    setTopic((previous) => pickTopic(itoTopics, previous))
    setPhase('topic')
    setNumbers([])
    setIndex(0)
    setShown(false)
    setRound((value) => value + 1)
  }

  const startDealing = () => {
    sound.decide()
    setNumbers(dealItoNumbers(playerCount))
    setIndex(0)
    setShown(false)
    setPhase('dealing')
  }

  const hideAndNext = () => {
    sound.cursor()
    setShown(false)
    if (index + 1 >= numbers.length) setPhase('done')
    else setIndex(index + 1)
  }

  return <GameLayout title="ITO お題ルーレット" playerCount={playerCount} onPlayerCountChange={changePlayers} onReset={resetAll}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>ROUND {String(round).padStart(2, '0')}</span>
        <span>{phase === 'topic' ? 'TOPIC' : phase === 'dealing' ? `PLAYER ${index + 1}/${playerCount}` : 'START'}</span>
      </div>

      {phase === 'topic' && <>
        <p className="instruction">1〜100の数字を配る。数字は言わずに、<br />お題に沿って小さい順に並ぼう。</p>
        <div className="big-topic">{topic ?? 'お題が登録されていません'}</div>
      </>}

      {phase === 'dealing' && <>
        <p className="turn-label"><b>{index + 1}人目</b>の数字</p>
        {shown
          ? <div className="ito-number">{numbers[index]}</div>
          : <div className="ito-hidden" aria-hidden="true">?</div>}
        <p className="instruction">{shown ? '覚えたら隠して次の人へ' : '他の人に見られないように表示して'}</p>
      </>}

      {phase === 'done' && <>
        <p className="instruction">全員に配布完了。数字は言わずに並ぼう。</p>
        <div className="big-topic">{topic ?? 'お題が登録されていません'}</div>
      </>}
    </section>

    {phase === 'done'
      ? <ResetButtonOnGame onClick={nextRound} />
      : phase === 'dealing'
        ? <div className="actions">
            {shown
              ? <button type="button" className="button button-primary" onClick={hideAndNext}>
                  {index + 1 >= numbers.length ? '隠して完了' : '隠して次の人へ'}
                </button>
              : <button type="button" className="button button-primary" onClick={() => { sound.reveal(); setShown(true) }}>数字を表示する</button>}
          </div>
        : <div className="actions">
            <button type="button" className="button button-primary" onClick={startDealing} disabled={!topic}>
              数字を配る（{playerCount}人）
            </button>
            <button
              type="button"
              className="button button-quiet"
              onClick={() => { sound.cursor(); setTopic((previous) => pickTopic(itoTopics, previous)) }}
              disabled={itoTopics.length === 0}
            >
              お題を引き直す
            </button>
          </div>}
  </GameLayout>
}
