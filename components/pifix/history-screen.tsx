"use client"

import { useEffect, useMemo, useState } from "react"
import { History as HistoryIcon, Search, Star, Trash2, X } from "lucide-react"
import type { Language } from "@/lib/i18n"
import { t } from "@/lib/i18n"
import type { Message } from "@/lib/types"
import { isWelcomeMessageId } from "@/lib/welcome-messages"

type TopicTag = "kyc" | "security" | "mainnet"
type FilterId = "all" | "favorites" | TopicTag

const FAVORITES_KEY = "pifix_history_favorites"

const TAG_PATTERNS: Record<TopicTag, RegExp> = {
  kyc: /kyc|ยืนยันตัวตน|เควายซี|xác minh|kiểm tra danh tính/i,
  security: /passphrase|scam|phish|2fa|security|safe|สแกม|มิจฉาชีพ|ปลอดภัย|รหัส|lừa đảo|bảo mật|an toàn/i,
  mainnet: /mainnet|เมนเน็ต|checklist|เช็กลิสต์|node|โหนด/i,
}

const COPY = {
  th: {
    search: "ค้นหาคำถาม",
    clear: "ล้างประวัติ",
    confirm: "ล้างทั้งหมด?",
    cancel: "ยกเลิก",
    noResults: "ไม่พบคำถามที่ตรงกัน",
    noFavorites: "ยังไม่มีคำตอบที่บันทึกไว้ กดรูปดาวเพื่อบันทึก",
    answered: "ตอบแล้ว",
    waiting: "รอคำตอบ",
    filters: { all: "ทั้งหมด", favorites: "รายการโปรด", kyc: "KYC", security: "ความปลอดภัย", mainnet: "Mainnet" },
    tags: { kyc: "KYC", security: "ความปลอดภัย", mainnet: "Mainnet" },
    star: "บันทึกคำตอบนี้",
    unstar: "นำออกจากรายการโปรด",
    filterLabel: "กรองประวัติ",
  },
  en: {
    search: "Search questions",
    clear: "Clear History",
    confirm: "Clear all?",
    cancel: "Cancel",
    noResults: "No matching questions",
    noFavorites: "No saved answers yet. Tap the star to save one.",
    answered: "Answered",
    waiting: "Waiting for answer",
    filters: { all: "All", favorites: "Favorites", kyc: "KYC", security: "Security", mainnet: "Mainnet" },
    tags: { kyc: "KYC", security: "Security", mainnet: "Mainnet" },
    star: "Bookmark this answer",
    unstar: "Remove bookmark",
    filterLabel: "Filter history",
  },
  vi: {
    search: "Tìm câu hỏi",
    clear: "Xóa lịch sử",
    confirm: "Xóa tất cả?",
    cancel: "Hủy",
    noResults: "Không có câu hỏi phù hợp",
    noFavorites: "Chưa có câu trả lời nào được lưu. Nhấn ngôi sao để lưu.",
    answered: "Đã trả lời",
    waiting: "Đang chờ trả lời",
    filters: { all: "Tất cả", favorites: "Yêu thích", kyc: "KYC", security: "Bảo mật", mainnet: "Mainnet" },
    tags: { kyc: "KYC", security: "Bảo mật", mainnet: "Mainnet" },
    star: "Đánh dấu câu trả lời này",
    unstar: "Bỏ đánh dấu",
    filterLabel: "Lọc lịch sử",
  },
} as const

const FILTER_ORDER: FilterId[] = ["all", "favorites", "kyc", "security", "mainnet"]

function localeFor(language: Language) {
  return language === "th" ? "th-TH" : language === "vi" ? "vi-VN" : "en-US"
}

function formatDayLabel(date: Date, language: Language) {
  const today = new Date()
  const isToday = date.toDateString() === today.toDateString()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  const isYesterday = date.toDateString() === yesterday.toDateString()
  if (isToday) return language === "th" ? "วันนี้" : language === "vi" ? "Hôm nay" : "Today"
  if (isYesterday) return language === "th" ? "เมื่อวาน" : language === "vi" ? "Hôm qua" : "Yesterday"
  return date.toLocaleDateString(localeFor(language), {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function tagsFor(text: string): TopicTag[] {
  return (Object.keys(TAG_PATTERNS) as TopicTag[]).filter((tag) => TAG_PATTERNS[tag].test(text))
}

function favoriteKey(title: string) {
  return title.trim().toLowerCase()
}

interface Conversation {
  id: string
  title: string
  answer: string
  timestamp: Date
  answered: boolean
  tags: TopicTag[]
}

interface HistoryScreenProps {
  language: Language
  messages: Message[]
  onClear: () => void
}

export function HistoryScreen({ language, messages, onClear }: HistoryScreenProps) {
  const copy = COPY[language] ?? COPY.en
  const [query, setQuery] = useState("")
  const [confirming, setConfirming] = useState(false)
  const [filter, setFilter] = useState<FilterId>("all")
  const [favorites, setFavorites] = useState<string[]>([])

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(FAVORITES_KEY)
      const parsed: unknown = raw ? JSON.parse(raw) : []
      if (Array.isArray(parsed)) setFavorites(parsed.filter((v): v is string => typeof v === "string"))
    } catch {
      setFavorites([])
    }
  }, [])

  const toggleFavorite = (title: string) => {
    const key = favoriteKey(title)
    setFavorites((current) => {
      const next = current.includes(key) ? current.filter((v) => v !== key) : [...current, key]
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next))
      } catch {
        // Storage can be unavailable; bookmarks then last for this session only.
      }
      return next
    })
  }

  const conversations = useMemo<Conversation[]>(() => {
    const result: Conversation[] = []
    messages.forEach((message, index) => {
      if (message.sender !== "user" || message.id === "thinking" || isWelcomeMessageId(message.id)) return
      const reply = messages.slice(index + 1).find((m) => m.sender === "ai" && m.id !== "thinking")
      const nextUser = messages.slice(index + 1).findIndex((m) => m.sender === "user")
      const replyIndex = reply ? messages.indexOf(reply) : -1
      const answered = !!reply && (nextUser === -1 || replyIndex <= index + 1 + nextUser)
      const title = message.text.trim()
      result.push({
        id: message.id,
        title,
        answer: answered && reply && !reply.isError ? reply.text.replace(/[*#`_>]/g, "").trim() : "",
        timestamp: message.timestamp,
        answered,
        tags: tagsFor(title),
      })
    })
    return result.reverse()
  }, [messages])

  const normalized = query.trim().toLowerCase()
  const filtered = conversations.filter((c) => {
    if (normalized && !c.title.toLowerCase().includes(normalized)) return false
    if (filter === "all") return true
    if (filter === "favorites") return favorites.includes(favoriteKey(c.title))
    return c.tags.includes(filter)
  })

  const groups: { label: string; items: Conversation[] }[] = []
  for (const item of filtered) {
    const label = formatDayLabel(item.timestamp, language)
    const last = groups[groups.length - 1]
    if (last && last.label === label) last.items.push(item)
    else groups.push({ label, items: [item] })
  }

  const handleClear = () => {
    onClear()
    setQuery("")
    setConfirming(false)
  }

  return (
    <div className="h-full flex flex-col">
      <header className="flex shrink-0 items-center justify-between gap-3 px-5 sm:px-6 pt-6 pb-3">
        <h1 className="min-w-0 truncate text-xl font-bold font-prompt text-[var(--pifix-ink)]">
          {t(language, "historyTitle")}
        </h1>
        {confirming ? (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="button-modern glass-card flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 text-sm font-semibold font-prompt text-[var(--pifix-ink)]"
            >
              {copy.cancel}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="button-modern flex min-h-11 items-center whitespace-nowrap rounded-full bg-[var(--pifix-error-surface)] px-3.5 text-sm font-semibold font-prompt text-[var(--pifix-error-ink)]"
            >
              {copy.confirm}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={conversations.length === 0}
            className="button-modern glass-card flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold font-prompt text-[var(--pifix-primary)] disabled:opacity-40"
          >
            <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            {copy.clear}
          </button>
        )}
      </header>

      <div className="shrink-0 px-5 sm:px-6 pb-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--pifix-primary)]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.search}
            aria-label={copy.search}
            className="block h-11 w-full rounded-full border border-[rgb(var(--pifix-primary-rgb)/0.2)] bg-[var(--pifix-glass-bg)] pl-11 pr-11 text-sm font-prompt text-[var(--pifix-ink)] placeholder:text-[var(--pifix-ink-faint)] focus:outline-none focus:ring-2 focus:ring-[rgb(var(--pifix-primary-rgb)/0.2)]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label={copy.cancel}
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[var(--pifix-ink-faint)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div
        role="tablist"
        aria-label={copy.filterLabel}
        className="scrollbar-hide flex shrink-0 gap-2 overflow-x-auto px-5 sm:px-6 pb-3 [-webkit-overflow-scrolling:touch]"
      >
        {FILTER_ORDER.map((id) => {
          const active = filter === id
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(id)}
              className={`button-modern flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-semibold font-prompt ${
                active
                  ? "bg-gradient-to-r from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-pink)] text-white"
                  : "glass-card text-[var(--pifix-ink)]"
              }`}
            >
              {id === "favorites" && (
                <Star className="h-3.5 w-3.5" strokeWidth={2} fill={active ? "currentColor" : "none"} aria-hidden="true" />
              )}
              {copy.filters[id]}
            </button>
          )
        })}
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-5 sm:px-6 pb-6 space-y-6">
        {conversations.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-12">
            <div className="icon-chip-glossy w-14 h-14 rounded-2xl bg-gradient-to-br from-[var(--pifix-neon-purple)] to-[var(--pifix-neon-blue)] flex items-center justify-center">
              <HistoryIcon className="w-6 h-6 text-white" strokeWidth={1.75} />
            </div>
            <p className="text-sm font-prompt text-[var(--pifix-ink-faint)] max-w-xs text-pretty">
              {t(language, "historyEmpty")}
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <p className="py-12 text-center text-sm font-prompt text-[var(--pifix-ink-faint)] text-pretty">
            {filter === "favorites" && !normalized ? copy.noFavorites : copy.noResults}
          </p>
        ) : (
          groups.map((group) => (
            <section key={group.label} className="space-y-2.5">
              <p className="text-sm font-semibold font-prompt text-[var(--pifix-ink-faint)]">{group.label}</p>
              <div className="space-y-2">
                {group.items.map((item) => {
                  const starred = favorites.includes(favoriteKey(item.title))
                  return (
                    <div key={item.id} className="glass-card neon-glow-shadow rounded-2xl p-3.5">
                      <div className="flex items-start gap-2">
                        <p className="line-clamp-2 min-w-0 flex-1 text-[15px] font-semibold font-prompt text-[var(--pifix-ink)] leading-relaxed break-words">
                          {item.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => toggleFavorite(item.title)}
                          aria-pressed={starred}
                          aria-label={starred ? copy.unstar : copy.star}
                          className="-mr-1.5 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
                        >
                          <Star
                            className={`h-5 w-5 transition-all duration-200 ${
                              starred
                                ? "scale-110 text-[var(--pifix-primary)]"
                                : "text-[var(--pifix-ink-faint)]"
                            }`}
                            strokeWidth={1.75}
                            fill={starred ? "currentColor" : "none"}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                      {item.answer && (
                        <p className="mt-1 line-clamp-2 text-sm font-prompt leading-relaxed text-[var(--pifix-ink-faint)]">
                          {item.answer}
                        </p>
                      )}
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-[var(--pifix-primary-surface)] px-2.5 py-0.5 text-xs font-semibold font-prompt text-[var(--pifix-primary)]"
                          >
                            {copy.tags[tag]}
                          </span>
                        ))}
                        <span className="text-xs font-prompt text-[var(--pifix-ink-faint)]">
                          {item.timestamp.toLocaleTimeString(localeFor(language), {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          {" · "}
                          {item.answered ? copy.answered : copy.waiting}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  )
}
