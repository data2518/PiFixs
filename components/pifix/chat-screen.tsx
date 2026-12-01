"use client"

import type React from "react"
import { useEffect, useRef, useState } from "react"
import { Send, Loader, Sparkles, RotateCcw, AlertTriangle, HeartHandshake, ShieldCheck, Lightbulb, Pencil, ThumbsUp, ThumbsDown, Flag, Mic, MicOff } from "lucide-react"
import { useVoiceInput } from "@/hooks/use-voice-input"
import { ResponseLinks } from "@/components/pifix/response-links"
import type { CategoryId } from "@/lib/learn-content"
import { WELCOME_MESSAGES, isWelcomeMessageId } from "@/lib/welcome-messages"
import { LanguagePill } from "@/components/pifix/language-pill"
import type { AppLanguage, Language } from "@/lib/i18n"
import { t } from "@/lib/i18n"
import { KNOWLEDGE_BASE, POPULAR_TOPICS, type KnowledgeCategory } from "@/lib/knowledge-base"
import type { Message } from "@/lib/types"
import { useScrollToBottom } from "@/hooks/use-scroll-to-bottom"
import { CategorySheet } from "@/components/pifix/category-sheet"
import { BotAvatar, PioneerAvatar } from "@/components/pifix/chat-avatars"
import { LanguagePickerWidget, ReportFormWidget } from "@/components/pifix/command-widgets"
import { CollapsibleText, EvidencePanel } from "@/components/pifix/message-evidence"

interface ChatScreenProps {
  language: Language
  messages: Message[]
  input: string
  isLoading: boolean
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  onKeyPress: (e: React.KeyboardEvent) => void
  onSend: () => void
  onQuickAction: (query: string) => void
  onReset: () => void
  onSelectLanguage: (language: AppLanguage) => void
  onSubmitReport: (messageId: string, reportText: string) => Promise<void>
  onRetry: (messageId: string) => void
  onRate: (messageId: string, value: "up" | "down") => void
  onReportError: (messageId: string) => Promise<void>
  onOpenGuide: (category: CategoryId) => void
}

const FEEDBACK_LABELS = {
  th: { up: "ตอบได้ดี", down: "ตอบไม่ตรง", report: "รายงานข้อผิดพลาด", reported: "ส่งรายงานแล้ว" },
  en: { up: "Helpful answer", down: "Not helpful", report: "Report error", reported: "Report sent" },
  vi: { up: "Câu trả lời hữu ích", down: "Chưa hữu ích", report: "Báo lỗi", reported: "Đã gửi báo cáo" },
} as const

const SUGGESTED_TITLE = {
  th: "คำถามแนะนำ",
  en: "Suggested questions",
  vi: "Câu hỏi gợi ý",
} as const

const SUGGESTED_QUESTIONS = [
  {
    id: "kyc-pending",
    th: "แก้ KYC ค้างสถานะ Pending อย่างไร",
    en: "How to fix KYC pending?",
    vi: "Cách xử lý KYC đang chờ?",
  },
  {
    id: "lost-passphrase",
    th: "ช่วยด้วย ทำ Passphrase หาย",
    en: "Lost Passphrase help",
    vi: "Mất Passphrase, cần trợ giúp",
  },
  {
    id: "mainnet-step-9",
    th: "เช็กลิสต์ Mainnet ขั้นที่ 9",
    en: "Mainnet Checklist Step 9",
    vi: "Danh sách Mainnet bước 9",
  },
  {
    id: "spot-scam",
    th: "สังเกตมิจฉาชีพได้อย่างไร",
    en: "How to spot a scam?",
    vi: "Làm sao nhận biết lừa đảo?",
  },
] as const

const GUIDE_CHIPS = [
  {
    id: "good-pioneer",
    icon: HeartHandshake,
    label: { th: "ไพโอเนียร์ที่ดี", en: "Good Pioneer", vi: "Pioneer tốt" },
    query: {
      th: "ไพโอเนียร์ที่ดีควรทำอะไรบ้าง",
      en: "What makes a good Pioneer?",
      vi: "Một Pioneer tốt nên làm những gì?",
    },
  },
  {
    id: "security",
    icon: ShieldCheck,
    label: { th: "ความปลอดภัย", en: "Security", vi: "Bảo mật" },
    query: {
      th: "ป้องกันมิจฉาชีพ Pi อย่างไร",
      en: "How do I stay safe from Pi scams?",
      vi: "Làm sao để tránh lừa đảo liên quan đến Pi?",
    },
  },
  {
    id: "myths",
    icon: Lightbulb,
    label: { th: "ความเชื่อผิดๆ", en: "Myths", vi: "Hiểu lầm" },
    query: {
      th: "ความเชื่อผิดๆ เกี่ยวกับ Pi มีอะไรบ้าง",
      en: "What are common Pi myths?",
      vi: "Những hiểu lầm phổ biến về Pi là gì?",
    },
  },
]

export function ChatScreen({
  language,
  messages,
  input,
  isLoading,
  onInputChange,
  onKeyPress,
  onSend,
  onQuickAction,
  onReset,
  onSelectLanguage,
  onSubmitReport,
  onRetry,
  onRate,
  onReportError,
  onOpenGuide,
}: ChatScreenProps) {
  const { bottomRef } = useScrollToBottom([messages])
  const voice = useVoiceInput(language, (text) =>
    onInputChange({ target: { value: text } } as React.ChangeEvent<HTMLInputElement>),
  )
  const contentRef = useRef<HTMLDivElement>(null)
  const [activeCategory, setActiveCategory] = useState<KnowledgeCategory | null>(null)

  useEffect(() => {
    const delay = /iPhone|iPad|iPod|Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      ? 400
      : 200
    const timeout = setTimeout(() => {
      if (contentRef.current) {
        contentRef.current.scrollTop = contentRef.current.scrollHeight
      }
    }, delay)
    return () => clearTimeout(timeout)
  }, [messages])

  const handleSelectTopic = (query: string) => {
    setActiveCategory(null)
    onQuickAction(query)
  }

  return (
    <div className="relative h-full flex flex-col">
      {/* Premium glass header with neon gradient icon */}
      <header
        className="static flex shrink-0 flex-col justify-center border-b border-[rgb(var(--pifix-primary-rgb)/0.15)] px-4"
        style={{
          paddingTop: "env(safe-area-inset-top)",
          height: "calc(64px + env(safe-area-inset-top))",
          backgroundColor: "var(--pifix-bg)",
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="icon-chip-glossy flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] text-base font-bold text-white font-prompt">
              π
            </span>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold font-prompt text-[var(--pifix-ink)]">
                {t(language, "subtitle")}
              </h1>
              <div className="flex items-center gap-1.5">
                <span className="status-pulse h-1.5 w-1.5 rounded-full bg-[var(--pifix-success)]" aria-hidden="true" />
                <p className="truncate text-xs font-prompt text-[var(--pifix-ink-faint)]">
                  {t(language, "statusOnline")}
                </p>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <LanguagePill language={language} onSelectLanguage={onSelectLanguage} />
            <button
              type="button"
              onClick={onReset}
              disabled={messages.length === 0}
              aria-label={t(language, "newChat")}
              className="button-modern glass-card flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-[var(--pifix-primary)] disabled:opacity-40"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* Quick command chips — persistent, always-reachable knowledge base row */}
      <div className="flex shrink-0 flex-col gap-2 px-4 pb-3 pt-3">
        <p className="flex h-5 items-center text-xs font-semibold font-prompt uppercase tracking-wider text-[var(--pifix-primary)]">
          {t(language, "categoriesLabel")}
        </p>
        <div className="flex h-11 min-w-0 flex-nowrap items-center gap-2 overflow-x-auto scroll-smooth [-webkit-overflow-scrolling:touch] [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {GUIDE_CHIPS.map((chip) => {
            const Icon = chip.icon
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => onQuickAction(chip.query[language])}
                disabled={isLoading}
                className="button-modern neon-border glass-card flex flex-shrink-0 items-center gap-1.5 h-11 rounded-full py-0 pl-2 pr-3.5 disabled:opacity-40"
              >
                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[var(--pifix-primary-surface)]">
                  <Icon className="h-3.5 w-3.5 text-[var(--pifix-primary)]" strokeWidth={1.75} />
                </span>
                <span className="whitespace-nowrap text-xs font-prompt font-medium text-[var(--pifix-ink)]">
                  {chip.label[language]}
                </span>
              </button>
            )
          })}
          {KNOWLEDGE_BASE.map((category) => {
            const Icon = category.icon
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveCategory(category)}
                className="button-modern neon-border glass-card flex flex-shrink-0 items-center gap-1.5 h-11 rounded-full py-0 pl-2 pr-3.5"
              >
                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-[var(--pifix-primary-surface)]">
                  <Icon className="h-3.5 w-3.5 text-[var(--pifix-primary)]" strokeWidth={1.75} />
                </span>
                <span className="whitespace-nowrap text-xs font-prompt font-medium text-[var(--pifix-ink)]">
                  {category.label[language]}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div ref={contentRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 pb-4 pt-0">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center gap-4 px-4 text-center">
            <div className="icon-chip-glossy flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] neon-glow-shadow-lg">
              <Sparkles className="h-6 w-6 text-white" strokeWidth={1.75} />
            </div>
            <p className="max-w-xs text-pretty text-sm font-prompt text-[var(--pifix-ink-faint)]">
              {t(language, "readyToAssist")}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {POPULAR_TOPICS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => onQuickAction(topic.query[language])}
                  className="button-modern neon-border glass-card px-4 py-2 text-xs font-prompt font-semibold text-[var(--pifix-primary)]"
                >
                  {topic.label[language]}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`message-bubble flex gap-2.5 ${message.sender === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            <div
              className={`flex h-8 w-8 flex-shrink-0 items-center justify-center overflow-hidden rounded-full ${
                message.sender === "ai" && message.isError
                  ? "icon-chip-glossy bg-[var(--pifix-error-surface)] text-[var(--pifix-error-ink)]"
                  : "neon-glow-shadow"
              }`}
            >
              {message.sender === "user" ? (
                <PioneerAvatar className="h-8 w-8" />
              ) : message.isError ? (
                <AlertTriangle className="h-4 w-4" />
              ) : (
                <BotAvatar className="h-8 w-8" />
              )}
            </div>

            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm font-prompt leading-relaxed ${
                message.sender === "user"
                  ? "icon-chip-glossy rounded-br-md bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] text-white"
                  : message.isError
                    ? "rounded-bl-md border border-[rgb(220,38,38,0.3)] bg-[var(--pifix-error-surface)] text-[var(--pifix-error-ink)]"
                    : "neon-border glass-card rounded-bl-md text-[var(--pifix-ink)]"
              }`}
            >
              {message.id === "thinking" ? (
                <div className="flex items-center gap-2">
                  <span>{message.text}</span>
                  <Loader className="h-3 w-3 animate-spin" />
                </div>
              ) : (
                <>
                  {message.isError && (
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide">
                      {t(language, "errorBadge")}
                    </p>
                  )}
                  {message.text &&
                    (message.sender === "ai" && !message.isError ? (
                      <CollapsibleText
                        text={isWelcomeMessageId(message.id) ? WELCOME_MESSAGES[language] : message.text}
                        language={language}
                      />
                    ) : (
                      <p className="whitespace-pre-wrap">{message.text}</p>
                    ))}
                  {message.sender === "ai" && !message.isError && !isWelcomeMessageId(message.id) && message.text && (
                    <ResponseLinks
                      text={`${message.question ?? ""} ${message.text}`}
                      language={language}
                      onOpenGuide={onOpenGuide}
                    />
                  )}
                  {message.isError && message.retryText && (
                    <button
                      type="button"
                      onClick={() => onRetry(message.id)}
                      disabled={isLoading}
                      className="button-modern mt-2 flex min-h-8 items-center gap-1.5 rounded-full border border-[rgb(220,38,38,0.3)] px-3 py-1 text-xs font-semibold font-prompt disabled:opacity-40"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      {t(language, "retry")}
                    </button>
                  )}
                  {message.command?.type === "settings" && (
                    <LanguagePickerWidget language={language} onSelect={onSelectLanguage} />
                  )}
                  {message.command?.type === "report" && message.command.status === "form" && (
                    <ReportFormWidget
                      language={language}
                      onSubmit={(reportText) => onSubmitReport(message.id, reportText)}
                    />
                  )}
                  {message.command?.type === "report" && message.command.status === "submitted" && (
                    <div className="mt-2.5 flex items-center gap-2 border-t border-[rgb(var(--pifix-primary-rgb)/0.15)] pt-2.5 text-xs font-prompt text-[var(--pifix-success)]">
                      <span>{t(language, "reportSuccess")}</span>
                    </div>
                  )}
                  {message.command?.type === "report" && message.command.status === "submitted" && message.command.ticketId && (
                    <p className="mt-1 text-[11px] font-prompt text-[var(--pifix-ink-faint)]">
                      {t(language, "reportTicketLabel")}: #{message.command.ticketId}
                    </p>
                  )}
                  {message.citations && message.citations.length > 0 && (
                    <div className="mt-2 space-y-1 border-t border-[rgb(var(--pifix-primary-rgb)/0.15)] pt-2">
                      <p className="text-[11px] font-semibold text-[var(--pifix-primary)]">{t(language, "sources")}</p>
                      {message.citations.map((citation, index) => {
                        const label = citation.title || citation.source || citation.url || "Unspecified source"
                        const key = `${citation.url || citation.source || "source"}-${index}`
                        return citation.verified !== false && citation.url ? (
                          <a
                            key={key}
                            href={citation.url}
                            target="_blank"
                            rel="noreferrer"
                            className="block truncate text-[11px] text-[var(--pifix-primary)] underline"
                          >
                            {label}
                          </a>
                        ) : (
                          <span key={key} className="block truncate text-[11px] text-[var(--pifix-error-ink)]">
                            {label} (unverified source, link disabled)
                          </span>
                        )
                      })}
                    </div>
                  )}
                  {message.evidence && <EvidencePanel evidence={message.evidence} language={language} />}
                  {message.sender === "ai" && message.rateable && message.question && (
                    <div className="mt-2 flex items-center gap-1 border-t border-[rgb(var(--pifix-primary-rgb)/0.15)] pt-2">
                      {(["up", "down"] as const).map((value) => {
                        const Icon = value === "up" ? ThumbsUp : ThumbsDown
                        const selected = message.feedback === value
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => onRate(message.id, value)}
                            aria-pressed={selected}
                            aria-label={FEEDBACK_LABELS[language][value]}
                            className={`flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                              selected
                                ? "border-[var(--pifix-primary)] bg-[rgb(var(--pifix-primary-rgb)/0.12)] text-[var(--pifix-primary)]"
                                : "border-transparent text-[var(--pifix-ink-faint)]"
                            }`}
                          >
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )
                      })}
                      <button
                        type="button"
                        onClick={() => void onReportError(message.id)}
                        disabled={!!message.errorReportId}
                        className="ml-auto flex min-h-8 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-semibold font-prompt text-[var(--pifix-ink-faint)] disabled:opacity-60"
                      >
                        <Flag className="h-3 w-3" aria-hidden="true" />
                        {message.errorReportId
                          ? FEEDBACK_LABELS[language].reported
                          : FEEDBACK_LABELS[language].report}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        ))}
        <div ref={bottomRef} className="h-1" />
      </div>

      <div className="shrink-0 px-4 pt-3 pb-3">
        {!messages.some((m) => m.sender === "user") && (
          <div className="mb-3 flex flex-col gap-2">
            <p className="text-xs font-semibold font-prompt uppercase tracking-wider text-[var(--pifix-primary)]">
              {SUGGESTED_TITLE[language]}
            </p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTED_QUESTIONS.map((question) => (
                <button
                  key={question.id}
                  type="button"
                  onClick={() => onQuickAction(question[language])}
                  disabled={isLoading}
                  className="button-modern neon-border glass-card min-h-11 rounded-full px-3.5 py-2 text-left text-[13px] font-prompt font-medium leading-tight text-[var(--pifix-ink)] disabled:opacity-40"
                >
                  {question[language]}
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="flex items-center gap-2.5">
          <div className="relative flex-1">
            <Pencil
              className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--pifix-primary)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <input
              type="text"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck="false"
              value={input}
              onChange={onInputChange}
              onKeyPress={onKeyPress}
              placeholder={t(language, "placeholder")}
              disabled={isLoading}
              style={{
                height: 46,
                minHeight: 46,
                lineHeight: "46px",
                paddingLeft: 52,
                borderRadius: 24,
                border: "1px solid rgb(var(--pifix-primary-rgb) / 0.2)",
                boxShadow: "0 2px 10px rgb(var(--pifix-primary-rgb) / 0.12)",
              }}
              className="input-responsive block w-full bg-[var(--pifix-glass-bg)] py-0 pr-4 font-prompt text-[var(--pifix-ink)] placeholder:text-[var(--pifix-ink-ghost)] transition-all focus:outline-none focus:ring-2 focus:ring-[rgb(var(--pifix-primary-rgb)/0.2)] disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>
          {voice.supported && (
            <button
              type="button"
              onClick={voice.toggle}
              disabled={isLoading}
              aria-pressed={voice.listening}
              aria-label={
                voice.listening
                  ? language === "th" ? "หยุดฟัง" : "Stop voice input"
                  : language === "th" ? "พูดเพื่อพิมพ์" : "Voice input"
              }
              style={{ width: 38, height: 38, minWidth: 38, minHeight: 38 }}
              className={`button-modern flex flex-shrink-0 items-center justify-center rounded-full transition-all disabled:opacity-40 ${
                voice.listening
                  ? "animate-pulse bg-[var(--pifix-error-surface)] text-[var(--pifix-error-ink)]"
                  : "glass-card text-[var(--pifix-primary)]"
              }`}
            >
              {voice.listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
          )}
          <button
            onClick={onSend}
            disabled={isLoading || !input.trim()}
            style={{ width: 38, height: 38, minWidth: 38, minHeight: 38 }}
            className="button-modern icon-chip-glossy flex flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[var(--pifix-neon-purple)] via-[var(--pifix-neon-blue)] to-[var(--pifix-neon-pink)] text-white neon-glow-shadow transition-all disabled:opacity-40"
            aria-label={t(language, "placeholder")}
          >
            {isLoading ? <Loader className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <CategorySheet
        language={language}
        category={activeCategory}
        onClose={() => setActiveCategory(null)}
        onSelectTopic={handleSelectTopic}
      />
    </div>
  )
}
