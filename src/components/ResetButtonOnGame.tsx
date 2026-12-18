import { sound } from '../lib/sound'

type Props = { onClick: () => void; label?: string }

/** Result-screen action, shared by every game: next round only.
 *  Back to the menu is the header button. */
export default function ResetButtonOnGame({ onClick, label = '次のラウンドへ' }: Props) {
  return <div className="actions">
    <button className="button button-primary" type="button" onClick={() => { sound.decide(); onClick() }}>{label}</button>
  </div>
}
