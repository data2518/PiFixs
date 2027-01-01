"use client"

import { useState } from "react"
import { useChatbot } from "@/hooks/use-chatbot"
import { SplashScreen } from "@/components/splash-screen"
import { Header } from "@/components/header"
import { BottomNav, type KruTabId } from "@/components/kru/bottom-nav"
import { AgentView } from "@/components/kru/agent-view"
import { DashboardView } from "@/components/kru/dashboard-view"
import { CbtView } from "@/components/kru/cbt-view"
import { CareView } from "@/components/kru/care-view"

export default function ChatBot() {
  const {
    messages,
    input,
    isLoading,
    isAuthenticated,
    authMessage,
    error,
    sendMessage,
    handleKeyPress,
    handleInputChange,
  } = useChatbot()

  const [tab, setTab] = useState<KruTabId>("agent")

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 deep-purple-bg z-50 flex flex-col items-center justify-center overflow-hidden">
        <div className="absolute top-10 left-10 w-72 h-72 bg-secondary/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }}></div>

        <div className="text-center relative z-10 px-4">
          <div className="relative w-20 h-20 mx-auto mb-8">
            <div className="absolute inset-0 rounded-full border border-secondary/30 animate-spin" style={{ animationDuration: "14s" }}></div>
            <div className="absolute inset-2 rounded-full bg-gradient-to-br from-secondary via-secondary/80 to-accent animate-glow-pulse flex items-center justify-center">
              <div className="text-3xl font-bold text-[#1a0b33] font-kanit">ก</div>
            </div>
          </div>
          <div className="text-3xl font-bold mb-2 text-white font-kanit">Kru AI</div>
          <div className="text-xs font-prompt text-secondary/90 mb-8 font-medium tracking-[0.2em] uppercase">Education 6.0 · BMA</div>
          <div className={`text-base font-prompt ${error ? "text-red-400" : "text-white/60"}`}>{authMessage}</div>

          {!error && (
            <div className="flex justify-center mt-8">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-white/10 border-t-secondary border-r-accent"></div>
            </div>
          )}

          {error && (
            <button
              className="mt-8 px-8 py-3 rounded-full text-[#1a0b33] font-prompt font-semibold bg-gradient-to-r from-secondary to-accent hover:shadow-lg transition-all duration-200"
              onClick={() => window.location.reload()}
            >
              ลองใหม่
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <>
      <SplashScreen />

      <div className="relative min-h-screen deep-purple-bg overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
          <div className="absolute top-10 left-1/4 w-80 h-80 bg-secondary/8 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent/8 rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 flex flex-col pb-28">
          <Header isAuthenticated={isAuthenticated} />

          <main className="w-full max-w-md mx-auto px-3 sm:px-4 pt-2">
            {tab === "agent" && (
              <AgentView
                messages={messages}
                input={input}
                isLoading={isLoading}
                sendMessage={sendMessage}
                handleKeyPress={handleKeyPress}
                handleInputChange={handleInputChange}
              />
            )}
            {tab === "dashboard" && <DashboardView />}
            {tab === "cbt" && <CbtView />}
            {tab === "care" && <CareView />}
          </main>
        </div>

        <BottomNav active={tab} onChange={setTab} />
      </div>
    </>
  )
}
