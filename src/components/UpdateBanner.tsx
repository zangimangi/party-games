import { useEffect, useState } from 'react'
import { APP_VERSION } from '../lib/version'
import { sound } from '../lib/sound'

// Runs at most once per page load, even under StrictMode double effects.
let checkStarted = false

/**
 * On mount, fetches the published version.json (never from cache) and
 * compares it with APP_VERSION. Only when a remote version exists and
 * differs is the banner shown. Any failure (offline, 404, bad JSON) is
 * silent: no banner, no error, no retry.
 */
export default function UpdateBanner() {
  const [remoteVersion, setRemoteVersion] = useState<string | null>(null)

  useEffect(() => {
    if (checkStarted) return
    checkStarted = true
    let cancelled = false
    ;(async () => {
      try {
        const url = new URL('version.json', document.baseURI)
        url.searchParams.set('t', String(Date.now()))
        const response = await fetch(url.toString(), { cache: 'no-store' })
        if (!response.ok) return
        const data: unknown = await response.json()
        const version = (data as { version?: unknown } | null)?.version
        if (cancelled) return
        if (typeof version === 'string' && version !== APP_VERSION) {
          setRemoteVersion(version)
        }
      } catch {
        // Offline or unreachable: stay silent by design.
      }
    })()
    return () => { cancelled = true }
  }, [])

  // While the fixed banner is on screen, push the page content down by
  // the banner height so nothing is hidden underneath it.
  useEffect(() => {
    if (!remoteVersion) return
    document.body.classList.add('has-update-banner')
    return () => { document.body.classList.remove('has-update-banner') }
  }, [remoteVersion])

  if (!remoteVersion) return null

  const update = () => {
    sound.decide()
    const url = new URL(window.location.href)
    url.search = `?v=${encodeURIComponent(remoteVersion)}`
    url.hash = ''
    window.location.replace(url.toString())
  }

  return (
    <div className="update-banner" role="alert">
      <span className="update-banner-text">新しいバージョンがあります</span>
      <button type="button" className="update-banner-button" onClick={update}>
        更新する
      </button>
    </div>
  )
}
