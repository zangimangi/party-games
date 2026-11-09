import { useEffect, useState } from 'react'
import ResetButtonOnGame from '../../components/ResetButtonOnGame'

const HIRAGANA = [
  'あ', 'い', 'う', 'ゔ', 'え', 'お',
  'か', 'き', 'く', 'け', 'こ', 'が', 'ぎ', 'ぐ', 'げ', 'ご',
  'さ', 'し', 'す', 'せ', 'そ', 'ざ', 'じ', 'ず', 'ぜ', 'ぞ',
  'た', 'ち', 'つ', 'て', 'と', 'だ', 'ぢ', 'づ', 'で', 'ど',
  'な', 'に', 'ぬ', 'ね', 'の',
  'は', 'ひ', 'ふ', 'へ', 'ほ', 'ば', 'び', 'ぶ', 'べ', 'ぼ', 'ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ',
  'ま', 'み', 'む', 'め', 'も',
  'や', 'ゆ', 'よ',
  'ら', 'り', 'る', 'れ', 'ろ',
  'わ', 'ん',
]

type Prompt = { hiragana: string; length: number }
type Phase = 'intro' | 'countdown' | 'prompt'

export default function HiraganaWordGame() {
  const [phase, setPhase] = useState<Phase>('intro')
  const [countdown, setCountdown] = useState(5)
  const [prompt, setPrompt] = useState<Prompt | null>(null)

  useEffect(() => {
    if (phase !== 'countdown') return

    const timer = window.setTimeout(() => {
      if (countdown === 1) {
        const hiragana = HIRAGANA[Math.floor(Math.random() * HIRAGANA.length)]
        const length = Math.floor(Math.random() * 6) + 3
        setPrompt({ hiragana, length })
        setPhase('prompt')
      } else {
        setCountdown((current) => current - 1)
      }
    }, 1000)

    return () => window.clearTimeout(timer)
  }, [phase, countdown])

  const startGame = () => {
    setPrompt(null)
    setCountdown(5)
    setPhase('countdown')
  }

  const nextGame = () => {
    setPrompt(null)
    setCountdown(5)
    setPhase('intro')
  }

  return <main className="game-page">
    <header className="game-header">
      <a className="back-link" href="#/">← メニュー</a>
      <h1>ひらがなワードゲーム</h1>
    </header>

    <section className="game-feature word-game-card" aria-live="polite">
      {phase === 'intro' && <>
        <span className="eyebrow">HIRAGANA WORD GAME</span>
        <p className="game-instruction">お題のひらがなを含む指定文字数の単語を、<br /><strong>誰よりも早く答えた人の勝ち！</strong></p>
        <button className="button button-primary feature-button" onClick={startGame}>ゲーム開始</button>
      </>}

      {phase === 'countdown' && <>
        <span className="eyebrow">READY?</span>
        <div className="word-countdown" key={countdown}>{countdown}</div>
        <p className="game-instruction">準備してね</p>
      </>}

      {phase === 'prompt' && prompt && <>
        <span className="eyebrow">お題のひらがな</span>
        <div className="word-prompt-kana">{prompt.hiragana}</div>
        <div className="word-prompt-length"><strong>{prompt.length}</strong><span>文字の単語</span></div>
        <ResetButtonOnGame onClick={nextGame} />
      </>}
    </section>
  </main>
}
