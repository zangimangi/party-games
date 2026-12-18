import MemberNamesEditor from '../components/MemberNamesEditor'
import PlayerCountSelector from '../components/PlayerCountSelector'
import SoundToggle from '../components/SoundToggle'
import { sound } from '../lib/sound'
import { useMemberNames } from '../hooks/useMemberNames'
import { usePlayerCount } from '../hooks/usePlayerCount'

type Props = { onOpenGame: (game: string) => void }

const games = [
  { id: 'roulette', title: 'ルーレット', icon: '赤黒', accent: 'red' },
  { id: 'dice', title: 'サイコロブラックジャック', icon: '5', accent: '' },
  { id: 'high-low', title: 'ハイアンドロー', icon: 'HL', accent: 'cyan' },
  { id: 'minority', title: '多数派ゲーム', icon: 'VS', accent: 'pink' },
  { id: 'hiragana-word', title: 'ひらがなワードゲーム', icon: 'あ', accent: 'green' },
  { id: 'betrayal', title: '裏切りゲーム', icon: '裏', accent: 'red' },
]

export default function Home({ onOpenGame }: Props) {
  const [playerCount, setPlayerCount] = usePlayerCount()
  const [memberNames, updateMemberName] = useMemberNames()
  return <>
    <div className="bulbs" aria-hidden="true" />
    <main className="home-page">
      <header className="home-top">
        <div className="sign">飲み<em>ゲー！</em></div>
        <div className="home-top-right"><div className="credit">HI-SCORE <b>999900</b><br />CREDIT <b>06</b></div><SoundToggle /></div>
      </header>
      <div className="home-players">
        <PlayerCountSelector value={playerCount} onChange={setPlayerCount} />
      </div>
      <MemberNamesEditor playerCount={playerCount} names={memberNames} onChangeName={updateMemberName} />
      <div className="press-start blink">INSERT COIN</div>
      <div className="select-label">STAGE SELECT <span className="blink">▼</span></div>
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
