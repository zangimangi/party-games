import MemberNamesEditor from '../components/MemberNamesEditor'
import PlayerCountSelector from '../components/PlayerCountSelector'
import SoundToggle from '../components/SoundToggle'
import { useMemberNames } from '../hooks/useMemberNames'
import { usePlayerCount } from '../hooks/usePlayerCount'
import { sound } from '../lib/sound'

export default function Settings() {
  const [playerCount, setPlayerCount] = usePlayerCount()
  const [memberNames, updateMemberName] = useMemberNames()

  return <>
    <div className="bulbs" aria-hidden="true" />
    <main className="game-page">
      <header className="game-header">
        <div className="game-header-row">
          <a className="back-button" href="#/" aria-label="メニューへ" onClick={() => sound.cursor()}>◀</a>
          <h1 className="game-title">設定</h1>
          <SoundToggle />
        </div>
        <div className="game-controls">
          <span className="player-display">PLAYER <b>{playerCount}</b></span>
        </div>
      </header>

      <div className="select-label">SETTING <span className="blink">▼</span></div>
      <div className="home-players">
        <PlayerCountSelector value={playerCount} onChange={setPlayerCount} />
      </div>
      <MemberNamesEditor
        playerCount={playerCount}
        names={memberNames}
        onChangeName={updateMemberName}
        initialOpen
      />

      <div className="actions">
        <a className="button button-primary" href="#/" onClick={() => sound.decide()}>メニューへ戻る</a>
      </div>
    </main>
  </>
}
