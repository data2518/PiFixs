import type { Language } from "./i18n"

// Slash-command system for the PiFix chat. Commands are resolved entirely
// on-device (no AI backend round-trip) so they're instant and work even if
// the AI backend is slow or rate-limited. Anything that isn't an exact
// match for one of these 5 ids falls straight through to the normal AI
// chat flow, unchanged.
export type CommandId = "help" | "kyb" | "scam" | "settings" | "report"

export const COMMAND_IDS: CommandId[] = ["help", "kyb", "scam", "settings", "report"]

export interface ParsedCommand {
  id: CommandId
  args: string
}

export function parseCommand(rawInput: string): ParsedCommand | null {
  const trimmed = rawInput.trim()
  if (!trimmed.startsWith("/")) return null
  const [head, ...rest] = trimmed.slice(1).split(/\s+/)
  const id = head?.toLowerCase() as CommandId
  if (!COMMAND_IDS.includes(id)) return null
  return { id, args: rest.join(" ").trim() }
}

interface CommandMeta {
  usage: string
  summary: Record<Language, string>
}

export const COMMAND_META: Record<CommandId, CommandMeta> = {
  help: {
    usage: "/help",
    summary: { th: "แสดงคำสั่งทั้งหมด", en: "Show all commands", vi: "Hiển thị tất cả lệnh" },
  },
  kyb: {
    usage: "/kyb",
    summary: {
      th: "ตรวจสอบรายชื่อ Exchange ที่ผ่าน KYB",
      en: "Check KYB-verified exchanges",
      vi: "Kiểm tra sàn giao dịch đã qua KYB",
    },
  },
  scam: {
    usage: "/scam",
    summary: {
      th: "เช็กลิสต์ป้องกันการหลอกลวง",
      en: "Scam-prevention checklist",
      vi: "Danh sách kiểm tra chống lừa đảo",
    },
  },
  settings: {
    usage: "/settings",
    summary: { th: "เปลี่ยนภาษา", en: "Change language", vi: "Đổi ngôn ngữ" },
  },
  report: {
    usage: "/report",
    summary: { th: "แจ้งปัญหาการใช้งาน", en: "Report an issue", vi: "Báo cáo sự cố" },
  },
}

export function buildHelpText(language: Language): string {
  const intro: Record<Language, string> = {
    th: "คำสั่งที่ใช้ได้ในแชทนี้:",
    en: "Commands available in this chat:",
    vi: "Các lệnh khả dụng trong trò chuyện này:",
  }
  const body = COMMAND_IDS.map((id) => `${COMMAND_META[id].usage} — ${COMMAND_META[id].summary[language]}`).join("\n")
  const footer: Record<Language, string> = {
    th: "\n\nหรือพิมพ์คำถามปกติเพื่อคุยกับ AI ได้เลย",
    en: "\n\nOr just type a normal question to chat with the AI.",
    vi: "\n\nHoặc chỉ cần nhập câu hỏi bình thường để trò chuyện với AI.",
  }
  return `${intro[language]}\n\n${body}${footer[language]}`
}

export function buildKybText(language: Language): string {
  const content: Record<Language, string> = {
    th:
      "KYB (Know Your Business) คือการตรวจสอบและรับรองธุรกิจ/Exchange ที่ได้รับอนุญาตให้ทำงานร่วมกับ Pi Network อย่างถูกต้อง\n\n" +
      "ข้อควรรู้:\n" +
      "• มีเพียง Exchange ที่ผ่าน KYB อย่างเป็นทางการเท่านั้นที่ปลอดภัยสำหรับการทำธุรกรรม\n" +
      "• รายชื่อ Exchange ที่ผ่าน KYB เปลี่ยนแปลงได้ตลอดเวลา จึงควรตรวจสอบจากหน้าทางการเท่านั้น ไม่ใช่จากบุคคลที่สามหรือกลุ่มแชท\n" +
      "• ดูรายชื่อล่าสุดที่ผ่านการรับรองได้ที่: https://minepi.com/kyb-list/\n\n" +
      "⚠️ หากมีใครอ้างว่าเป็น Exchange ที่ผ่าน KYB แต่ไม่ปรากฏในลิงก์ทางการด้านบน ให้สันนิษฐานว่าไม่ปลอดภัย",
    en:
      "KYB (Know Your Business) is Pi Network's official verification process for exchanges and businesses allowed to operate with Pi.\n\n" +
      "Key facts:\n" +
      "• Only exchanges that have officially passed KYB are considered safe to transact with.\n" +
      "• The approved list changes over time — always check the official page, never a third party or chat group.\n" +
      "• See the current official list here: https://minepi.com/kyb-list/\n\n" +
      "⚠️ If anyone claims to be KYB-verified but isn't on the official list above, treat it as unsafe.",
    vi:
      "KYB (Know Your Business) là quy trình xác minh chính thức của Pi Network dành cho các sàn giao dịch/doanh nghiệp được phép hoạt động cùng Pi.\n\n" +
      "Thông tin quan trọng:\n" +
      "• Chỉ những sàn đã chính thức vượt qua KYB mới an toàn để giao dịch.\n" +
      "• Danh sách được phê duyệt có thể thay đổi — luôn kiểm tra trang chính thức, không phải bên thứ ba hay nhóm chat.\n" +
      "• Xem danh sách chính thức hiện tại tại: https://minepi.com/kyb-list/\n\n" +
      "⚠️ Nếu ai đó tự nhận đã qua KYB nhưng không có trong danh sách chính thức trên, hãy coi đó là không an toàn.",
  }
  return content[language]
}

export function buildReportPromptText(language: Language): string {
  const content: Record<Language, string> = {
    th: "แจ้งปัญหาการใช้งาน PiFix ได้เลย ทีมงานจะตรวจสอบให้เร็วที่สุด",
    en: "Let us know what issue you're seeing in PiFix — our team will review it as soon as possible.",
    vi: "Hãy cho chúng tôi biết sự cố bạn gặp phải với PiFix — đội ngũ sẽ xem xét sớm nhất có thể.",
  }
  return content[language]
}

export function buildScamChecklistText(language: Language): string {
  const content: Record<Language, string> = {
    th:
      "เช็กลิสต์ป้องกันการหลอกลวง Pi Network:\n\n" +
      "☐ ไม่แชร์ Passphrase ของกระเป๋า Pi กับใครเด็ดขาด ไม่ว่าจะอ้างเป็นแอดมินหรือทีมงาน\n" +
      "☐ ไม่มีใครรับประกันผลตอบแทนที่แน่นอนหรือสูงผิดปกติจากการลงทุนใน Pi ได้จริง\n" +
      "☐ ซื้อขาย Pi เฉพาะผ่าน Exchange ที่ผ่าน KYB อย่างเป็นทางการเท่านั้น (พิมพ์ /kyb เพื่อตรวจสอบ)\n" +
      "☐ ตรวจสอบ URL ทุกครั้งก่อนเข้าสู่ระบบ ใช้เฉพาะลิงก์ทางการจาก minepi.com\n" +
      "☐ ระวังข้อความเร่งรัดให้โอนเงินหรือ Pi ล่วงหน้าเพื่อ 'ปลดล็อก' หรือ 'ยืนยัน' ยอดคงเหลือ\n" +
      "☐ ใช้เงินเย็นเท่านั้นหากตัดสินใจลงทุน และศึกษาข้อมูลให้รอบด้านก่อนเสมอ\n\n" +
      "หากไม่แน่ใจ ให้ถามในแชทนี้ก่อนดำเนินการใด ๆ",
    en:
      "Pi Network scam-prevention checklist:\n\n" +
      "☐ Never share your Pi wallet passphrase with anyone, even someone claiming to be an admin or staff\n" +
      "☐ No one can legitimately guarantee fixed or unusually high returns on Pi\n" +
      "☐ Only trade Pi through officially KYB-verified exchanges (type /kyb to check)\n" +
      "☐ Always verify the URL before logging in — use official minepi.com links only\n" +
      "☐ Be suspicious of any message pressuring you to send money or Pi upfront to 'unlock' or 'confirm' a balance\n" +
      "☐ Only invest money you can afford to lose, and research thoroughly first\n\n" +
      "If you're unsure, ask in this chat before taking any action.",
    vi:
      "Danh sách kiểm tra chống lừa đảo Pi Network:\n\n" +
      "☐ Không bao giờ chia sẻ passphrase ví Pi với bất kỳ ai, kể cả người tự nhận là admin hay nhân viên\n" +
      "☐ Không ai có thể hợp pháp đảm bảo lợi nhuận cố định hoặc cao bất thường từ Pi\n" +
      "☐ Chỉ giao dịch Pi qua các sàn đã chính thức qua KYB (gõ /kyb để kiểm tra)\n" +
      "☐ Luôn kiểm tra URL trước khi đăng nhập — chỉ dùng liên kết chính thức từ minepi.com\n" +
      "☐ Cảnh giác với tin nhắn thúc ép gửi tiền hoặc Pi trước để 'mở khóa' hoặc 'xác nhận' số dư\n" +
      "☐ Chỉ đầu tư số tiền bạn có thể chấp nhận mất, và tìm hiểu kỹ trước\n\n" +
      "Nếu không chắc chắn, hãy hỏi trong trò chuyện này trước khi hành động.",
  }
  return content[language]
}
