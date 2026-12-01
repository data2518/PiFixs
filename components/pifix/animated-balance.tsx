"use client"

import { useEffect, useRef, useState } from "react"

interface AnimatedBalanceProps {
  value: number
  decimals?: number
  durationMs?: number
}

// Glides between the once-per-second values so the last digits roll
// continuously instead of ticking. Snaps when reduced motion is requested.
export function AnimatedBalance({ value, decimals = 6, durationMs = 1000 }: AnimatedBalanceProps) {
  const [shown, setShown] = useState(value)
  const shownRef = useRef(value)

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const from = shownRef.current
    if (reduced || from === value) {
      shownRef.current = value
      setShown(value)
      return
    }
    const startedAt = performance.now()
    let frame = 0
    const step = (time: number) => {
      const progress = Math.min(1, (time - startedAt) / durationMs)
      const current = from + (value - from) * progress
      shownRef.current = current
      setShown(current)
      if (progress < 1) frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [value, durationMs])

  return <>{shown.toFixed(decimals)}</>
}
