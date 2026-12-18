import { useState } from 'react'
import { MAX_NAME_LENGTH } from '../lib/members'
import { sound } from '../lib/sound'

type Props = {
  playerCount: number
  names: string[]
  onChangeName: (index: number, value: string) => void
}

/** Optional member-name registration on the menu screen. Open by default
 *  only when at least one name is already registered. */
export default function MemberNamesEditor({ playerCount, names, onChangeName }: Props) {
  const [open, setOpen] = useState(() => names.some((name) => name.trim() !== ''))

  return <section className="member-names">
    <button
      type="button"
      className="member-names-toggle"
      aria-expanded={open}
      onClick={() => { sound.cursor(); setOpen((value) => !value) }}
    >
      <span>メンバー名（任意）</span>
      <span aria-hidden="true">{open ? '▲' : '▼'}</span>
    </button>
    {open && (
      <div className="member-names-grid">
        {Array.from({ length: playerCount }, (_, i) => (
          <label key={i} className="member-name-field">
            <span>{i + 1}人目</span>
            <input
              type="text"
              value={names[i] ?? ''}
              placeholder={`${i + 1}人目`}
              maxLength={MAX_NAME_LENGTH}
              autoComplete="off"
              onChange={(event) => onChangeName(i, event.target.value)}
              onBlur={(event) => onChangeName(i, event.target.value.trim())}
            />
          </label>
        ))}
      </div>
    )}
  </section>
}
