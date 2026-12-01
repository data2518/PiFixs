"use client"

import { useEffect } from "react"

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[v0] App render error:", error)
  }, [error])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-xl font-bold text-balance">Something went wrong</h1>
      <p className="max-w-md break-words text-sm text-muted-foreground">{error.message || "Unknown error"}</p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-xl bg-[var(--pifix-primary)] px-5 py-2.5 font-semibold text-white"
        >
          Try again
        </button>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-xl border border-[var(--pifix-primary)] px-5 py-2.5 font-semibold text-[var(--pifix-primary)]"
        >
          Reload
        </button>
      </div>
    </div>
  )
}
