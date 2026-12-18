import { sound } from '../lib/sound'

type Props = { onClick: () => void; label?: string }

/** Result-screen actions, shared by every game: next round / back to menu. */
export default function ResetButtonOnGame({ onClick, label = '次のラウンドへ' }: Props) {
  return <div className="actions">
    <button className="button button-primary" type="button" onClick={() => { sound.decide(); onClick() }}>{label}</button>
    <a className="button button-quiet" href="#/" onClick={() => sound.cursor()}>メニューへ</a>
  </div>
}
