import { sound } from '../lib/sound'

type Props = { onClick: () => void }
export default function ResetButton({ onClick }: Props) {
  return <button className="button button-quiet" type="button" onClick={() => { sound.cursor(); onClick() }}>リセット</button>
}
