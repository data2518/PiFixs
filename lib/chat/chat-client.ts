import { BACKEND_URLS } from "@/lib/system-config"
import { RESPONSE_GUIDELINES, type ResponseLanguage } from "./response-guidelines"
import type { RetrievedDocument } from "./retrieval"
import type { Emotion, ResponseMode } from "./safety"

export type ChatApiMessage = { sender: string; text: string; citations?: ChatCitation[] }
export type ChatCitation = { title?: string; url?: string; source?: string; accessedAt?: string }

export type ChatRequestContext = {
  history: Array<{ sender: "user" | "ai"; text: string }>
  intents: string[]
  requireCitations: boolean
  responseLanguage: ResponseLanguage
  experienceLevel?: "beginner" | "advanced"
  topics?: string[]
  retrievedDocuments?: RetrievedDocument[]
  responseMode?: ResponseMode
  repeatInfo?: { count: number; previousAnswer: string }
  emotion?: Emotion
  thailandContext?: boolean
}

export async function sendChatMessage(
  message: string,
  accessToken: string,
  context: ChatRequestContext
) {
  const response = await fetch(BACKEND_URLS.CHAT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-cache",
      Authorization: accessToken,
    },
    body: JSON.stringify({
      message,
      response_guidelines: RESPONSE_GUIDELINES,
      history: context.history,
      intents: context.intents,
      require_citations: context.requireCitations,
      experience_level: context.experienceLevel ?? "beginner",
      topic_history: context.topics ?? [],
      retrieved_context: context.retrievedDocuments ?? [],
      response_mode: context.responseMode ?? "short",
      repeat_info: context.repeatInfo
        ? { count: context.repeatInfo.count, previous_answer: context.repeatInfo.previousAnswer }
        : null,
      emotion: context.emotion ?? "neutral",
      thailand_context: context.thailandContext ?? false,
      response_language: context.responseLanguage === "Chinese" ? "Thai" : context.responseLanguage,
      language_instruction:
        context.responseLanguage === "Unknown"
          ? "The user's language could not be detected automatically. Default to Thai. Never respond in Chinese under any circumstance."
          : context.responseLanguage === "Chinese"
            ? "The user appears to have typed in Chinese, but PiFix must never respond in Chinese under any circumstance. Respond in Thai instead."
            : `Respond entirely in the same language the user typed their message in (best guess: ${context.responseLanguage}). If that guess looks wrong once you read the actual message, follow the user's real language instead — never translate their question into a different language. Never respond in Chinese under any circumstance.`,
    }),
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({}))
    throw Object.assign(new Error(error.error || "Chat request failed"), {
      status: response.status,
      errorType: error.error_type,
    })
  }

  return (await response.json()) as {
    messages?: ChatApiMessage[]
    message?: string
    citations?: ChatCitation[]
  }
}
