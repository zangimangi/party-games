import { useState } from 'react'
import GameIcon from '../components/GameIcons'
import SoundToggle from '../components/SoundToggle'
import { sound } from '../lib/sound'
import { usePlayerCount } from '../hooks/usePlayerCount'
import { APP_VERSION } from '../lib/version'

type Props = { onOpenGame: (game: string) => void }

const games = [
  { id: 'roulette', title: 'ルーレット', minPlayers: 2 },
  { id: 'dice', title: 'サイコロブラックジャック', minPlayers: 2 },
  { id: 'high-low', title: 'ハイアンドロー', minPlayers: 2 },
  { id: 'minority', title: 'マジョリティゲーム', minPlayers: 3 },
  { id: 'hiragana-word', title: 'ひらがなワードゲーム', minPlayers: 2 },
  { id: 'betrayal', title: '裏切りゲーム', minPlayers: 3 },
  { id: 'sanrentan', title: 'サンレンタン', minPlayers: 2 },
  { id: 'ito', title: 'ITO', minPlayers: 3 },
  { id: 'word-wolf', title: 'ワードウルフ', minPlayers: 3 },
  { id: 'nanimon', title: 'ナニモンナンジャ', minPlayers: 2 },
]

export default function Home({ onOpenGame }: Props) {
  const [playerCount] = usePlayerCount()
  const [tab, setTab] = useState<2 | 3>(2)
  const visibleGames = games.filter((game) => game.minPlayers === tab)
  return <>
    <div className="bulbs" aria-hidden="true" />
    <main className="home-page">
      <header className="home-top">
        <div>
          <div className="sign">飲み<em>ゲー！</em></div>
        </div>
        <div className="home-top-right"><div className="credit">CREDIT <b>10</b><br />INSERT COIN</div><SoundToggle /></div>
      </header>
      <div className="home-setting-row">
        <span className="player-display">PLAYER <b>{playerCount}</b></span>
        <a className="button button-quiet setting-button" href="#/settings" onClick={() => sound.cursor()}>
          SETTING 設定
        </a>
      </div>
      <div className="press-start">PRESS START <span className="blink">▼</span></div>
      <div className="select-label">SELECT GAME</div>
      <div className="game-tabs" role="tablist" aria-label="最低人数で切り替え">
        {([2, 3] as const).map((min) => (
          <button
            key={min}
            type="button"
            role="tab"
            aria-selected={tab === min}
            className={tab === min ? 'game-tab game-tab-active' : 'game-tab'}
            onClick={() => { sound.cursor(); setTab(min) }}
          >
            {min}人〜
          </button>
        ))}
      </div>
      <nav className="game-list" aria-label="ゲーム一覧">
        {visibleGames.map((game) => (
          <button key={game.id} type="button" className="game-row" onClick={() => { sound.decide(); onOpenGame(game.id) }}>
            <span className="game-cursor" aria-hidden="true">▶</span>
            <span className="game-meta">
              <span className="game-name">{game.title}</span>
              <span className="game-players">{game.minPlayers}–12人</span>
            </span>
            <span className="game-icon" aria-hidden="true"><GameIcon id={game.id} /></span>
          </button>
        ))}
      </nav>
      <div className="home-version">v{APP_VERSION}</div>
    </main>
  </>
}
