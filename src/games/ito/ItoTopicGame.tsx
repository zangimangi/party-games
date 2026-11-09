import { useState } from 'react'
import { pickTopic } from './pickTopic'
import { itoTopics } from './topics'

export default function ItoTopicGame() {
  const [topic, setTopic] = useState(() => pickTopic(itoTopics))

  const showNextTopic = () => setTopic((previousTopic) => pickTopic(itoTopics, previousTopic))

  return <main className="game-page">
    <header className="game-header">
      <a className="back-link" href="#/">← メニュー</a>
      <h1>ITO お題ルーレット</h1>
    </header>

    <section className="game-feature ito-card" aria-live="polite">
      <span className="eyebrow">ITO TOPIC</span>
      <div className={`ito-topic ${topic && topic.length > 24 ? 'ito-topic-long' : ''} ${topic && topic.length > 38 ? 'ito-topic-very-long' : ''}`}>
        {topic ?? 'お題が登録されていません'}
      </div>
      <button className="button button-primary feature-button" onClick={showNextTopic} disabled={itoTopics.length === 0}>
        次のお題
      </button>
      <a className="button button-quiet ito-menu-button" href="#/">メニューに戻る</a>
    </section>
  </main>
}
