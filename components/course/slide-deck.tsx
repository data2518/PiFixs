"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { buildSlides } from "@/components/course/course-slides"

const THEME = {
  "--c-bg": "#E6F8EF",
  "--c-mint": "#1FA97A",
  "--c-mint-dark": "#0F7A57",
  "--c-mint-tint": "#D2F1E3",
  "--c-ink": "#0B3328",
  "--c-ink-soft": "#3F6657",
  "--c-line": "#BFE6D4",
  "--c-amber": "#FCE7A8",
} as React.CSSProperties

export function SlideDeck() {
  const slides = useMemo(() => buildSlides(), [])
  const [index, setIndex] = useState(0)
  const last = slides.length - 1

  const go = useCallback((next: number) => setIndex(Math.min(Math.max(next, 0), last)), [last])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "PageDown") go(index + 1)
      if (event.key === "ArrowLeft" || event.key === "PageUp") go(index - 1)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [go, index])

  return (
    <main
      style={THEME}
      className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[var(--c-bg)] p-3 text-[var(--c-ink)] md:p-6"
    >
      <div
        role="region"
        aria-roledescription="slide"
        aria-label={`Slide ${index + 1} of ${slides.length}: ${slides[index].title}`}
        className="w-full max-w-6xl overflow-hidden rounded-3xl border border-[var(--c-line)] bg-[var(--c-bg)] shadow-sm [container-type:inline-size] md:aspect-video"
      >
        <div key={index} className="h-full">
          {slides[index].node}
        </div>
      </div>

      <nav className="flex w-full max-w-6xl items-center gap-3" aria-label="Slide navigation">
        <button
          type="button"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          aria-label="Previous slide"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-[var(--c-mint-dark)] shadow-sm ring-1 ring-[var(--c-line)] transition-transform active:scale-95 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-mint)]"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>

        <div className="flex flex-1 flex-col gap-1">
          <div
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={slides.length}
            aria-valuenow={index + 1}
            aria-label="Course progress"
            className="h-2 w-full overflow-hidden rounded-full bg-[var(--c-mint-tint)]"
          >
            <div
              className="h-full rounded-full bg-[var(--c-mint)] transition-[width] duration-300"
              style={{ width: `${((index + 1) / slides.length) * 100}%` }}
            />
          </div>
          <p className="text-center text-sm font-semibold text-[var(--c-ink-soft)]">
            {index + 1} / {slides.length} &middot; {slides[index].title}
          </p>
        </div>

        <button
          type="button"
          onClick={() => go(index + 1)}
          disabled={index === last}
          aria-label="Next slide"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[var(--c-mint)] text-white shadow-sm transition-transform active:scale-95 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--c-mint-dark)]"
        >
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </nav>
    </main>
  )
}
