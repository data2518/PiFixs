"use client"

import { useEffect, useState, Suspense } from "react"
import dynamic from "next/dynamic"
import { useChatbot } from "@/hooks/use-chatbot"
import { useMining } from "@/hooks/use-mining"
import { contentLang, t, type Language } from "@/lib/i18n"
import { APP_CONFIG } from "@/lib/app-config"
import type { CategoryId } from "@/lib/learn-content"
import { BottomNav, type Tab } from "@/components/pifix/bottom-nav"
import { DashboardScreen } from "@/components/pifix/dashboard-screen"

// Only the dashboard (the screen rendered on first paint) is imported
// eagerly. Every other screen is its own code-split chunk that downloads
// only once the Pioneer actually navigates to it, keeping the initial
// JS bundle — and therefore time-to-interactive — as small as possible.
const ChatScreen = dynamic(() => import("@/components/pifix/chat-screen").then((m) => m.ChatScreen))
const MineScreen = dynamic(() => import("@/components/pifix/mine-screen").then((m) => m.MineScreen))
const LearnScreen = dynamic(() => import("@/components/pifix/learn/learn-screen").then((m) => m.LearnScreen))
const HistoryScreen = dynamic(() => import("@/components/pifix/history-screen").then((m) => m.HistoryScreen))
const ProfileScreen = dynamic(() => import("@/components/pifix/profile-screen").then((m) => m.ProfileScreen))
const Onboarding = dynamic(() => import("@/components/pifix/onboarding").then((m) => m.Onboarding))

// Minimal-DOM placeholder shown for the fraction of a second while a
// lazily-loaded screen's chunk is fetched, so switching tabs never
// flashes a blank frame.
function ScreenFallback() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--pifix-primary)] border-t-transparent" />
    </div>
  )
}

const ONBOARDING_KEY = "pifix_onboarding_seen"
const ACTIVE_TAB_KEY = "pifix_active_tab"
const VALID_TABS: Tab[] = ["dashboard", "chat", "mine", "learn", "history", "profile"]

export default function ChatBot() {
  const {
    messages,
    input,
    isLoading,
    isAuthenticated,
    piAccessToken,
    authMessage,
    error,
    language: appLanguage,
    experienceLevel,
    sendMessage,
    handleKeyPress,
    handleInputChange,
    setLanguage,
    setExperienceLevel,
    resetConversation,
    submitReport,
    retryMessage,
    rateMessage,
    reportAnswerError,
  } = useChatbot()
  const language: Language = contentLang(appLanguage)

  const mining = useMining(piAccessToken)
  const [activeTab, setActiveTab] = useState<Tab>("dashboard")
  const [tabRestored, setTabRestored] = useState(false)

  useEffect(() => {
    if (!tabRestored) return
    try {
      window.sessionStorage.setItem(ACTIVE_TAB_KEY, activeTab)
    } catch {
      // Storage can be unavailable in private or embedded browsers.
    }
  }, [activeTab, tabRestored])
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [onboardingChecked, setOnboardingChecked] = useState(false)

  // Make the device's hardware/browser back button step between tabs instead
  // of closing the app. Each tab switch pushes a history entry tagged with
  // its tab name; popstate (back) reads that tag and restores the tab.
  useEffect(() => {
    if (typeof window === "undefined") return
    history.replaceState({ tab: "dashboard" }, "")

    // If the page was reloaded or discarded while the user was on an external
    // site, reopen the tab they were on instead of falling back to Home.
    let stored: string | null = null
    try {
      stored = window.sessionStorage.getItem(ACTIVE_TAB_KEY)
    } catch {
      stored = null
    }
    if (stored && stored !== "dashboard" && VALID_TABS.includes(stored as Tab)) {
      history.pushState({ tab: stored }, "")
      setActiveTab(stored as Tab)
    }
    setTabRestored(true)

    const onPopState = (event: PopStateEvent) => {
      const tab = (event.state?.tab as Tab | undefined) ?? "dashboard"
      setActiveTab(tab)
    }
    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [])

  const navigateToTab = (tab: Tab) => {
    setActiveTab((current) => {
      if (current !== tab && typeof window !== "undefined") {
        history.pushState({ tab }, "")
      }
      return tab
    })
  }

  // Show the 10-second guided intro once per device, right after authentication.
  useEffect(() => {
    if (!isAuthenticated || onboardingChecked) return
    const seen = typeof window !== "undefined" ? window.localStorage.getItem(ONBOARDING_KEY) : "1"
    setShowOnboarding(seen !== "1")
    setOnboardingChecked(true)
  }, [isAuthenticated, onboardingChecked])

  const finishOnboarding = () => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(ONBOARDING_KEY, "1")
    }
    setShowOnboarding(false)
  }

  // Cycles Thai -> English -> Vietnamese -> Thai.
  const LANGUAGE_CYCLE: Language[] = ["th", "en", "vi"]
  const toggleLanguage = () => {
    const next = LANGUAGE_CYCLE[(LANGUAGE_CYCLE.indexOf(language) + 1) % LANGUAGE_CYCLE.length]
    setLanguage(next)
  }

  const [learnCategory, setLearnCategory] = useState<CategoryId | undefined>(undefined)

  const openLearn = (category?: CategoryId) => {
    setLearnCategory(category)
    navigateToTab("learn")
  }

  const KYC_QUESTION: Record<Language, string> = {
    en: "What is KYC and how do I complete it?",
    th: "KYC คืออะไร และฉันต้องทำอย่างไรให้เสร็จสมบูรณ์?",
    vi: "KYC là gì và tôi hoàn thành nó như thế nào?",
  }

  const runQuickAction = (query: string) => {
    navigateToTab("chat")
    sendMessage(query)
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[var(--pifix-bg)] to-[var(--pifix-primary-surface-soft)] flex flex-col items-center justify-center p-6">
        <div className="space-y-8 text-center max-w-md">
          <div className="space-y-4">
            <h1 className="text-balance text-2xl sm:text-3xl font-bold leading-snug text-[var(--pifix-primary)] font-prompt">
              {APP_CONFIG.NAME}
            </h1>
            <p className="text-lg text-[var(--pifix-ink)] font-prompt">{authMessage}</p>
          </div>

          {error && (
            <button
              onClick={() => window.location.reload()}
              className="button-modern w-full px-6 py-3 rounded-xl bg-[var(--pifix-primary)] hover:bg-[var(--pifix-primary-dark)] text-white font-semibold transition-all duration-300 shadow-pifix-primary-md"
            >
              {t(language, "retry")}
            </button>
          )}

          {!error && (
            <div className="flex justify-center gap-2">
              <div className="w-3 h-3 bg-[var(--pifix-primary)] rounded-full animate-pulse"></div>
              <div
                className="w-3 h-3 bg-[var(--pifix-gold-bright)] rounded-full animate-pulse"
                style={{ animationDelay: "0.2s" }}
              ></div>
              <div
                className="w-3 h-3 bg-[var(--pifix-primary)] rounded-full animate-pulse"
                style={{ animationDelay: "0.4s" }}
              ></div>
            </div>
          )}
        </div>
      </div>
    )
  }

  if (showOnboarding) {
    return (
      <Suspense fallback={<ScreenFallback />}>
        <Onboarding language={language} onDone={finishOnboarding} />
      </Suspense>
    )
  }

  const realMessages = messages.filter((m) => m.id !== "thinking")
  const lastMessage = realMessages[realMessages.length - 1]
  const recentMessages = realMessages.slice(-3).reverse()

  return (
    <div className="h-[100dvh] min-h-[100svh] flex flex-col overflow-hidden fade-in-smooth bg-[var(--pifix-bg)] relative">
      {/* Ambient neon glow backdrop — blurred purple/blue/pink light pools that
          bleed through every frosted-glass card above them. */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="ambient-blob absolute -left-16 -top-10 h-72 w-72 rounded-full blur-3xl"
          style={{ background: "var(--pifix-ambient-1)" }}
        />
        <div
          className="ambient-blob absolute -right-20 top-1/3 h-80 w-80 rounded-full blur-3xl"
          style={{ background: "var(--pifix-ambient-2)", animationDelay: "2s" }}
        />
        <div
          className="ambient-blob absolute -bottom-20 left-1/4 h-72 w-72 rounded-full blur-3xl"
          style={{ background: "var(--pifix-ambient-3)", animationDelay: "4s" }}
        />
      </div>

      <div className="relative z-10 flex-1 min-h-0 overflow-hidden mx-auto w-full max-w-xl">
        {activeTab === "dashboard" && (
          <DashboardScreen
            language={language}
            balance={mining.state.accumulatedBalance}
            miningState={mining.state}
            miningNow={mining.now}
            recentMessages={recentMessages}
            onQuickAction={runQuickAction}
            onOpenChat={() => navigateToTab("chat")}
            onOpenHistory={() => navigateToTab("history")}
            onOpenMine={() => navigateToTab("mine")}
            onSelectLanguage={setLanguage}
            onOpenProfile={() => navigateToTab("profile")}
            onOpenLearn={() => openLearn()}
            onOpenKyc={() => runQuickAction(KYC_QUESTION[language])}
            onOpenScamLearn={() => openLearn("scams")}
          />
        )}
        {activeTab === "chat" && (
          <Suspense fallback={<ScreenFallback />}>
            <ChatScreen
              language={language}
              messages={messages}
              input={input}
              isLoading={isLoading}
              onInputChange={handleInputChange}
              onKeyPress={handleKeyPress}
              onSend={() => sendMessage()}
              onQuickAction={runQuickAction}
              onReset={resetConversation}
              onSelectLanguage={setLanguage}
              onSubmitReport={submitReport}
              onRetry={retryMessage}
              onRate={rateMessage}
              onReportError={reportAnswerError}
              onOpenGuide={(category) => openLearn(category)}
            />
          </Suspense>
        )}
        {activeTab === "mine" && (
          <Suspense fallback={<ScreenFallback />}>
            <MineScreen
              language={language}
              state={mining.state}
              now={mining.now}
              onStart={mining.start}
  syncStatus={mining.syncStatus}
  piConnected={isAuthenticated}
  onSelectLanguage={setLanguage}
            />
          </Suspense>
        )}
        {activeTab === "learn" && (
          <Suspense fallback={<ScreenFallback />}>
            <LearnScreen
              language={language}
              level={experienceLevel}
              onSelectLanguage={setLanguage}
              onAskMore={runQuickAction}
              initialCategory={learnCategory}
            />
          </Suspense>
        )}
        {activeTab === "history" && (
          <Suspense fallback={<ScreenFallback />}>
            <HistoryScreen language={language} messages={messages} onClear={resetConversation} />
          </Suspense>
        )}
        {activeTab === "profile" && (
          <Suspense fallback={<ScreenFallback />}>
            <ProfileScreen
              language={language}
              onOpenChatHistory={() => navigateToTab("history")}
              onSelectLanguage={setLanguage}
              experienceLevel={experienceLevel}
              onSetExperienceLevel={setExperienceLevel}
              onOpenLearn={() => openLearn()}
              onOpenMine={() => navigateToTab("mine")}
              onOpenKyc={() => runQuickAction(KYC_QUESTION[language])}
              onOpenScamLearn={() => openLearn("security")}
              isAuthenticated={isAuthenticated}
              piAccessToken={piAccessToken}
            />
          </Suspense>
        )}
      </div>
      <div className="relative z-10">
        <BottomNav active={activeTab} onChange={navigateToTab} language={language} />
      </div>
    </div>
  )
}
