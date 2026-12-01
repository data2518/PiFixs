"use client"

import { useCallback, useEffect, useId, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Check, ChevronDown, Globe } from "lucide-react"
import { APP_LANGUAGES, contentLang, t, useAppLanguage, type AppLanguage } from "@/lib/i18n"

interface LanguageMenuProps {
  onSelect: (language: AppLanguage) => void
  compact?: boolean
}

interface PanelPosition {
  top: number
}

export function LanguageMenu({ onSelect, compact = false }: LanguageMenuProps) {
  const active = useAppLanguage()
  const current = APP_LANGUAGES.find((l) => l.code === active) ?? APP_LANGUAGES[1]
  const label = t(contentLang(active), "languageMenuLabel")
  const panelId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [position, setPosition] = useState<PanelPosition>({ top: 64 })

  useEffect(() => {
    setMounted(true)
  }, [])

  const measure = useCallback(() => {
    const rect = triggerRef.current?.getBoundingClientRect()
    if (!rect) return
    // Sit just under the header that holds the globe button
    const header = triggerRef.current?.closest("header")
    const bottom = header ? header.getBoundingClientRect().bottom : rect.bottom
    setPosition({ top: Math.max(bottom, rect.bottom) + 8 })
  }, [])

  const toggle = () => {
    if (!open) measure()
    setOpen((value) => !value)
  }

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node
      if (panelRef.current?.contains(target) || triggerRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    window.addEventListener("resize", measure)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("resize", measure)
    }
  }, [open, measure])

  const choose = (code: AppLanguage) => {
    onSelect(code)
    setOpen(false)
    triggerRef.current?.focus()
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="true"
        aria-label={`${label}: ${current.nativeName}`}
        className="glass-card neon-border button-modern flex h-11 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-semibold font-ui text-[var(--pifix-title)]"
      >
        <Globe className="h-5 w-5 shrink-0 text-[var(--pifix-primary)]" aria-hidden="true" />
        {!compact && <span className="max-w-[7rem] truncate">{current.nativeName}</span>}
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-[var(--pifix-primary)] transition-transform duration-[250ms] ease-out ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {mounted &&
        createPortal(
          <div
            ref={panelRef}
            id={panelId}
            role="region"
            aria-label={label}
            aria-hidden={!open}
            inert={!open}
            style={{ top: position.top }}
            className={`fixed inset-x-3 z-50 mx-auto grid w-auto max-w-sm transition-[grid-template-rows,opacity] duration-[250ms] ease-out motion-reduce:transition-none ${
              open ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden rounded-[20px] border border-[var(--pifix-border)] bg-[var(--pifix-surface)] shadow-[0_16px_40px_-12px_rgb(var(--pifix-primary-rgb)/0.35)]">
              <ul className="max-h-[70dvh] overflow-y-auto p-2" role="list">
                {APP_LANGUAGES.map((option) => {
                  const isActive = option.code === active
                  return (
                    <li key={option.code}>
                      <button
                        type="button"
                        lang={option.htmlLang}
                        dir={option.rtl ? "rtl" : "ltr"}
                        onClick={() => choose(option.code)}
                        aria-current={isActive ? "true" : undefined}
                        className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-2xl px-4 text-start text-base font-ui transition-colors duration-150 ${
                          isActive
                            ? "bg-[var(--pifix-primary-surface)] font-bold text-[var(--pifix-title)]"
                            : "font-medium text-[var(--pifix-title)] hover:bg-[var(--pifix-primary-surface-soft)]"
                        }`}
                      >
                        <span>{option.nativeName}</span>
                        {isActive && (
                          <Check className="h-5 w-5 shrink-0 text-[var(--pifix-primary)]" aria-hidden="true" />
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
