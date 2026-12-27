import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/global.css'
import './styles/games.css'

// ダブルタップズーム防止のJSガード（Stardy 0.0.8／ゴキブリポーカー v1.4.7 と同一方式）
// CSS の touch-action: manipulation だけでは iOS ホーム画面版で止め切れないため併用する。
// ピンチ（マルチタッチ）と入力欄は除外。副作用: 300ms以内の連打は2回目のclickが抑止される
// （人数ステッパー等の速い連打で1回分落ちることがあるが、ズーム防止を優先する仕様として許容済み）。
;(function () {
  let lastTouchEnd = 0
  document.addEventListener(
    'touchend',
    (e) => {
      if (e.touches && e.touches.length > 0) {
        lastTouchEnd = 0
        return
      }
      const tgt = e.target as Element | null
      if (tgt && tgt.closest && tgt.closest('input, textarea, select, [contenteditable]')) {
        lastTouchEnd = 0
        return
      }
      const now = Date.now()
      if (now - lastTouchEnd <= 300) {
        e.preventDefault()
        lastTouchEnd = 0
      } else lastTouchEnd = now
    },
    { passive: false },
  )
})()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
)
