import { useCallback, useEffect, useState } from 'react'
import GameLayout from '../../components/GameLayout'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'
import { usePlayerCount } from '../../hooks/usePlayerCount'
import { pickHiraganaPrompt } from '../../lib/gameLogic'
import { sound } from '../../lib/sound'

type Prompt = { hiragana: string; length: number }
type Phase = 'intro' | 'countdown' | 'prompt'

export default function HiraganaWordGame() {
  const [playerCount, setPlayerCount] = usePlayerCount()
  const [phase, setPhase] = useState<Phase>('intro')
  const [countdown, setCountdown] = useState(3)
  const [prompt, setPrompt] = useState<Prompt | null>(null)

  useEffect(() => {
    if (phase === 'countdown') sound.countdown()
    if (phase === 'prompt') sound.go()
  }, [phase, countdown])

  useEffect(() => {
    if (phase !== 'countdown') return
    const timer = window.setTimeout(() => {
      if (countdown === 1) {
        setPrompt(pickHiraganaPrompt())
        setPhase('prompt')
      } else {
        setCountdown((current) => current - 1)
      }
    }, 1000)
    return () => window.clearTimeout(timer)
  }, [phase, countdown])

  const start = useCallback(() => {
    setPrompt(null)
    setCountdown(3)
    setPhase('countdown')
  }, [])

  const reset = useCallback(() => {
    setPrompt(null)
    setCountdown(3)
    setPhase('intro')
  }, [])

  const changePlayers = (count: number) => {
    setPlayerCount(count)
    reset()
  }

  return <GameLayout title="ひらがなワードゲーム" playerCount={playerCount} onPlayerCountChange={changePlayers} onReset={reset}>
    <section className="stage" aria-live="polite">
      <div className="stage-status">
        <span>WORD GAME</span>
        <span>{phase === 'countdown' ? 'READY?' : phase === 'prompt' ? 'GO!' : 'START'}</span>
      </div>
      {phase === 'intro' && <>
        <p className="instruction">お題のひらがなを含む、指定文字数の単語を<br />誰よりも早く答えた人の勝ち。</p>
        <div className="big-kana" aria-hidden="true">あ</div>
      </>}
      {phase === 'countdown' && <>
        <div className="countdown" key={countdown}>{countdown}</div>
        <p className="turn-label">準備して</p>
      </>}
      {phase === 'prompt' && prompt && <>
        <div className="big-kana">{prompt.hiragana}</div>
        <p className="prompt-length"><strong>{prompt.length}</strong>文字の単語</p>
      </>}
    </section>

    {phase === 'prompt'
      ? <ResetButtonOnGame onClick={start} />
      : <div className="actions">
          <button type="button" className="button button-primary" onClick={start} disabled={phase === 'countdown'}>
            {phase === 'countdown' ? 'カウントダウン中…' : 'ゲーム開始'}
          </button>
        </div>}
  </GameLayout>
}
