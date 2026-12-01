import type { Language } from "@/lib/i18n"

export const WELCOME_MESSAGES: Record<Language, string> = {
  th: "สวัสดีครับ! ผมคือ AI ที่พร้อมตอบทุกรายละเอียดเกี่ยวกับ Pi Network ยินดีให้บริการข้อมูลที่ถูกต้องแก่ทุกท่าน",
  en: "Hello! I am an AI. Feel free to ask for any details regarding Pi Network. I am glad to provide accurate information to everyone.",
  vi: "Xin chào! Tôi là AI. Hãy hỏi mọi chi tiết về Pi Network, tôi sẵn sàng cung cấp thông tin chính xác cho mọi người.",
}

// useChatbot creates the first message with id "1" and later resets with ids like "welcome-<timestamp>".
export function isWelcomeMessageId(id: string): boolean {
  return id === "1" || id.startsWith("welcome-")
}
