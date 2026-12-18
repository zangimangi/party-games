import SoundToggle from '../components/SoundToggle'
import { sound } from '../lib/sound'
import { usePlayerCount } from '../hooks/usePlayerCount'

type Props = { onOpenGame: (game: string) => void }

const games = [
  { id: 'roulette', title: 'ルーレット', icon: '赤黒', accent: 'red' },
  { id: 'dice', title: 'サイコロブラックジャック', icon: '5', accent: '' },
  { id: 'high-low', title: 'ハイアンドロー', icon: 'HL', accent: 'cyan' },
  { id: 'minority', title: 'マジョリティゲーム', icon: 'VS', accent: 'pink' },
  { id: 'hiragana-word', title: 'ひらがなワードゲーム', icon: 'あ', accent: 'green' },
  { id: 'betrayal', title: '裏切りゲーム', icon: '裏', accent: 'red' },
]

export default function Home({ onOpenGame }: Props) {
  const [playerCount] = usePlayerCount()
  return <>
    <div className="bulbs" aria-hidden="true" />
    <main className="home-page">
      <header className="home-top">
        <div>
          <div className="sign">飲み<em>ゲー！</em></div>
          <div className="suits" aria-hidden="true">♠ <span>♥</span> ♦ <span>♣</span></div>
        </div>
        <div className="home-top-right"><div className="credit">PRIVATE TABLE<br /><b>06</b> GAMES</div><SoundToggle /></div>
      </header>
      <div className="home-setting-row">
        <span className="player-display">PLAYER <b>{playerCount}</b></span>
        <a className="button button-quiet setting-button" href="#/settings" onClick={() => sound.cursor()}>
          SETTING 設定
        </a>
      </div>
      <div className="press-start">WELCOME</div>
      <div className="select-label">SELECT TABLE</div>
      <nav className="game-list" aria-label="ゲーム一覧">
        {games.map((game) => (
          <button key={game.id} type="button" className="game-row" onClick={() => { sound.decide(); onOpenGame(game.id) }}>
            <span className="game-cursor" aria-hidden="true">▶</span>
            <span className="game-meta">
              <span className="game-name">{game.title}</span>
              <span className="game-players">2–12人</span>
            </span>
            <span className={`game-icon ${game.accent}`} aria-hidden="true">{game.icon}</span>
          </button>
        ))}
      </nav>
    </main>
  </>
}
