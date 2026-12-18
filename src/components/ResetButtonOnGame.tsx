import { sound } from '../lib/sound'

type Props = { onClick: () => void }

/** Result-screen actions, shared by every game: next round / back to menu. */
export default function ResetButtonOnGame({ onClick }: Props) {
  return <div className="actions">
    <button className="button button-primary" type="button" onClick={() => { sound.decide(); onClick() }}>次のラウンドへ</button>
    <a className="button button-quiet" href="#/" onClick={() => sound.cursor()}>メニューへ</a>
  </div>
}
