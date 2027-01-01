"use client"

import type React from "react"
import { Bot, Send, User, FileText, BookOpenCheck } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useScrollToBottom } from "@/hooks/use-scroll-to-bottom"
import type { Message } from "@/lib/types"

interface AgentViewProps {
  messages: Message[]
  input: string
  isLoading: boolean
  sendMessage: () => void
  handleKeyPress: (e: React.KeyboardEvent) => void
  handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}

const QUICK_PROMPTS = [
  { icon: BookOpenCheck, label: "ร่างแผนการสอน", text: "ช่วยร่างแผนการจัดการเรียนรู้ ชั้น ม.1 วิชาวิทยาศาสตร์ เรื่องระบบนิเวศ 3 คาบ" },
  { icon: FileText, label: "เอกสาร PA", text: "ช่วยเขียนรายงานผลการปฏิบัติงานตามข้อตกลง (PA) ด้านการจัดการเรียนรู้" },
] as const

export function AgentView({ messages, input, isLoading, sendMessage, handleKeyPress, handleInputChange }: AgentViewProps) {
  const { bottomRef } = useScrollToBottom([messages])

  const fillPrompt = (text: string) =>
    handleInputChange({ target: { value: text } } as React.ChangeEvent<HTMLInputElement>)

  return (
    <section aria-label="ผู้ช่วย AI" className="flex flex-col gap-3">
      <div className="flex gap-2">
        {QUICK_PROMPTS.map(({ icon: Icon, label, text }) => (
          <button
            key={label}
            onClick={() => fillPrompt(text)}
            className="glass-card flex-1 rounded-2xl px-3 py-2.5 flex items-center gap-2 text-left active:scale-[0.98] transition"
          >
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-secondary to-accent flex items-center justify-center shrink-0">
              <Icon size={16} className="text-[#1a0b33]" aria-hidden />
            </span>
            <span className="text-white font-prompt text-xs font-medium">{label}</span>
          </button>
        ))}
      </div>

      <div className="glass-card glow-ring rounded-3xl flex flex-col overflow-hidden h-[min(520px,60vh)]">
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3">
          {messages.map((m) => (
            <div key={m.id} className={`flex gap-2 ${m.sender === "user" ? "flex-row-reverse" : ""} message-enter`}>
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${
                  m.sender === "user"
                    ? "bg-white/10 border border-white/15 text-white"
                    : "bg-gradient-to-br from-secondary to-accent text-[#1a0b33]"
                }`}
              >
                {m.sender === "user" ? <User size={14} aria-hidden /> : <Bot size={14} aria-hidden />}
              </div>
              <div
                className={`max-w-[80%] p-2.5 rounded-2xl text-sm font-prompt leading-relaxed whitespace-pre-wrap border border-white/10 ${
                  m.sender === "user"
                    ? "text-white rounded-br-none bg-gradient-to-br from-primary to-[#4a0a7d]"
                    : m.id === "thinking"
                      ? "text-white/50 italic rounded-bl-none bg-white/5"
                      : "text-white/90 rounded-bl-none bg-white/10"
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <div className="p-3 border-t border-white/10 flex gap-2">
          <Input
            value={input}
            onChange={handleInputChange}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing || e.keyCode === 229) return
              handleKeyPress(e)
            }}
            placeholder="พิมพ์ข้อความ..."
            aria-label="ข้อความถึง Kru AI"
            disabled={isLoading}
            className="flex-1 h-11 rounded-full bg-white/5 border-white/15 text-white placeholder:text-white/40 font-prompt px-4"
          />
          <Button
            onClick={sendMessage}
            disabled={isLoading || !input.trim()}
            size="icon"
            aria-label="ส่งข้อความ"
            className="h-11 w-11 rounded-full bg-gradient-to-br from-secondary to-accent text-[#1a0b33] disabled:opacity-40"
          >
            <Send size={18} aria-hidden />
          </Button>
        </div>
      </div>
      <p className="text-white/40 font-prompt text-[11px] text-center px-2">
        ห้ามใส่ชื่อ-นามสกุล เลขบัตรประชาชน หรือข้อมูลส่วนบุคคลของนักเรียนในแชท
      </p>
    </section>
  )
}
