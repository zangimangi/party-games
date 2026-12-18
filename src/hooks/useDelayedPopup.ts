import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Result popup shown after a short beat, so the result screen itself is
 * seen first. The optional callback (result sound) fires when the popup
 * appears. Pending timers are cleared on hide and on unmount, so leaving
 * the screen or moving to the next round never shows a stale popup.
 */
export function useDelayedPopup(delayMs = 1000) {
  const [showPopup, setShowPopup] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const clearTimer = useCallback(() => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }, [])

  useEffect(() => clearTimer, [clearTimer])

  const schedulePopup = useCallback((onShow?: () => void) => {
    clearTimer()
    timer.current = setTimeout(() => {
      timer.current = null
      setShowPopup(true)
      onShow?.()
    }, delayMs)
  }, [clearTimer, delayMs])

  const hidePopup = useCallback(() => {
    clearTimer()
    setShowPopup(false)
  }, [clearTimer])

  return { showPopup, schedulePopup, hidePopup }
}
