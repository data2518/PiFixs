import type { Language } from "../i18n"
import { isOfficialUrl } from "./evidence"

// Deterministic, on-device conversation rules. Nothing here calls the network:
// links are judged by their domain text only (PiFix never opens a link), and
// every reply is generated from fixed text so safety advice cannot be skipped
// or rewritten by the AI backend.

export type ResponseMode = "short" | "deep"
export type Emotion = "scam_worry" | "worry" | "neutral"

export function pickReplyLanguage(text: string, ui: Language): Language {
  if (/[\u0E00-\u0E7F]/.test(text)) return "th"
  if (/[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ]/i.test(text)) return "vi"
  if (/[A-Za-z]/.test(text) && text.trim().split(/\s+/).length >= 2) return "en"
  return ui
}

type Texts = Record<Language, string>

// ---------------------------------------------------------------- Passphrase

const PASSPHRASE_EXPOSED =
  /(?:shared|gave|give|sent|told|entered|typed|pasted|leaked|exposed|revealed)\b.{0,30}\b(?:passphrase|pass phrase|seed phrase|recovery phrase|private key)|(?:ให้|ส่ง|แชร์|บอก|กรอก|พิมพ์|เผย|หลุด).{0,25}(?:passphrase|พาสเฟรส|พาสเฟส|วลีกู้คืน|ซีดเฟรส)|(?:đã|lỡ).{0,20}(?:gửi|cho|nhập|chia sẻ).{0,20}(?:passphrase|cụm từ khôi phục)/i

export function detectPassphraseExposure(text: string): boolean {
  return PASSPHRASE_EXPOSED.test(text)
}

export function buildPassphraseWarning(language: Language): string {
  const content: Texts = {
    th:
      "หยุดก่อนนะ อย่าส่ง Passphrase ในแชทนี้ ถ้ามีข้อความที่ดูเหมือน Passphrase ระบบลบออกแล้วและไม่ได้ส่งไปที่ใด\n\n" +
      "ถ้าคุณเคยพิมพ์หรือให้ Passphrase กับใครหรือที่ไหนก็ตาม ให้ถือว่ากระเป๋านั้นไม่ปลอดภัยแล้ว เพราะคนที่มี Passphrase ควบคุมกระเป๋าได้ทั้งหมด\n\n" +
      "สิ่งที่ควรทำทันที:\n" +
      "1. สร้างกระเป๋าใหม่ตามขั้นตอนทางการใน Pi App แล้วย้ายสิ่งที่ย้ายได้ไปไว้ในกระเป๋าใหม่\n" +
      "2. จด Passphrase ชุดใหม่ด้วยตัวเองแบบออฟไลน์ และอย่าใช้ชุดที่หลุดอีก\n" +
      "3. ลบข้อความที่มี Passphrase ออกจากทุกแชทและแอปที่เคยส่ง\n" +
      "4. ถ้าสร้างกระเป๋าใหม่ไม่ได้ ให้ติดต่อทีมช่วยเหลือผ่านเมนู Help ใน Pi App\n\n" +
      "จำไว้ว่า PiFix ไม่เคยขอ Passphrase และไม่มีใครมีสิทธิ์ขอ หากโดนหลอกไปแล้ว พิมพ์ /scam ได้เลย",
    en:
      "Please stop. Never send a passphrase in this chat. If your message looked like a passphrase, it was removed and not sent anywhere.\n\n" +
      "If you have typed or given your passphrase to anyone or anywhere, treat that wallet as compromised. Whoever holds a passphrase controls the whole wallet.\n\n" +
      "Do this right away:\n" +
      "1. Create a new wallet using the official steps in the Pi App, and move over whatever you can.\n" +
      "2. Write the new passphrase down yourself, offline, and never reuse the exposed one.\n" +
      "3. Delete any message containing the passphrase from every chat and app it was sent to.\n" +
      "4. If you cannot create a new wallet, contact support through the Help menu in the Pi App.\n\n" +
      "PiFix never asks for a passphrase and nobody has a right to ask for it. If you were already scammed, type /scam.",
    vi:
      "Hãy dừng lại. Đừng bao giờ gửi passphrase trong cuộc trò chuyện này. Nếu tin nhắn của bạn giống passphrase, hệ thống đã xóa và không gửi đi đâu.\n\n" +
      "Nếu bạn đã nhập hoặc đưa passphrase cho ai đó hay ở đâu đó, hãy coi ví đó là không còn an toàn. Ai có passphrase sẽ kiểm soát toàn bộ ví.\n\n" +
      "Hãy làm ngay:\n" +
      "1. Tạo ví mới theo các bước chính thức trong Pi App và chuyển sang đó những gì có thể.\n" +
      "2. Tự ghi passphrase mới ngoại tuyến và không bao giờ dùng lại passphrase đã lộ.\n" +
      "3. Xóa tin nhắn chứa passphrase khỏi mọi cuộc trò chuyện và ứng dụng đã gửi.\n" +
      "4. Nếu không thể tạo ví mới, hãy liên hệ hỗ trợ qua mục Help trong Pi App.\n\n" +
      "PiFix không bao giờ hỏi passphrase và không ai có quyền hỏi. Nếu đã bị lừa, hãy gõ /scam.",
  }
  return content[language]
}

// --------------------------------------------------------------------- Links

const GOV_HOSTS = ["sec.or.th", "rd.go.th", "dbd.go.th", "thaipoliceonline.go.th"]
const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "cutt.ly", "rb.gy", "is.gd", "shorturl.at", "s.id", "lin.ee", "ow.ly"]
const RISKY_TLDS = ["xyz", "top", "click", "link", "vip", "icu", "tk", "ml", "ga", "cf", "gq", "site", "online", "live", "club", "shop"]
const PI_LOOKALIKE = /pi-?network|pinetwork|minepi|pi-?coin|picoin|pi-?wallet|pi-?mainnet|pi-?kyc|pi-?airdrop|pinet|pi-?app/i

const URL_PATTERN =
  /\b(?:https?:\/\/|www\.)[^\s<>"')]+|\b(?:[a-z0-9-]+\.)+(?:com|net|org|io|app|xyz|top|site|online|link|click|vip|cc|co|info|me|live|club|shop|icu|tk|ml|ga|cf|gq|ru|cn|th)\b(?:\/[^\s<>"')]*)?/gi

export type LinkReason = "lookalike" | "punycode" | "shortener" | "risky_tld" | "ip" | "no_https" | "hyphens" | "unknown"
export type LinkRisk = { domain: string; reasons: LinkReason[] }

const hostMatches = (host: string, list: string[]) => list.some((d) => host === d || host.endsWith(`.${d}`))

// Returns one entry per non-official domain. An empty list means every link
// was official (or there were no links) and the message can go on to the AI.
export function detectLinkRisks(text: string): LinkRisk[] {
  const risks = new Map<string, LinkRisk>()
  for (const match of text.matchAll(URL_PATTERN)) {
    const raw = match[0].replace(/[.,;:!?]+$/, "")
    const usedHttp = /^http:\/\//i.test(raw)
    const withScheme = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
    let parsed: URL
    try {
      parsed = new URL(withScheme)
    } catch {
      continue
    }
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "")
    const official = isOfficialUrl(`https://${host}${parsed.pathname}`) || hostMatches(host, GOV_HOSTS)
    if (official && !usedHttp) continue

    const reasons: LinkReason[] = []
    if (!official && PI_LOOKALIKE.test(host)) reasons.push("lookalike")
    if (host.includes("xn--")) reasons.push("punycode")
    if (hostMatches(host, SHORTENERS)) reasons.push("shortener")
    if (RISKY_TLDS.includes(host.split(".").pop() ?? "")) reasons.push("risky_tld")
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) reasons.push("ip")
    if (usedHttp) reasons.push("no_https")
    if ((host.match(/-/g) ?? []).length >= 2) reasons.push("hyphens")
    if (!reasons.length) reasons.push("unknown")
    risks.set(host, { domain: host, reasons })
  }
  return Array.from(risks.values()).slice(0, 4)
}

const REASON_TEXT: Record<LinkReason, Texts> = {
  lookalike: {
    th: "ชื่อโดเมนเลียนแบบชื่อ Pi แต่ไม่ใช่โดเมนทางการ",
    en: "the name imitates Pi but is not an official domain",
    vi: "tên miền giả mạo tên Pi nhưng không phải tên miền chính thức",
  },
  punycode: {
    th: "ใช้ตัวอักษรพิเศษที่มักปลอมเป็นโดเมนจริง",
    en: "it uses special characters often used to fake real domains",
    vi: "dùng ký tự đặc biệt thường dùng để giả tên miền thật",
  },
  shortener: {
    th: "เป็นลิงก์ย่อ จึงมองไม่เห็นปลายทางจริง",
    en: "it is a shortened link, so the real destination is hidden",
    vi: "là liên kết rút gọn nên không thấy đích thật",
  },
  risky_tld: {
    th: "นามสกุลโดเมนนี้พบบ่อยในเว็บหลอกลวง",
    en: "this domain ending is common on scam sites",
    vi: "đuôi tên miền này thường thấy ở trang lừa đảo",
  },
  ip: {
    th: "เป็นเลข IP ไม่ใช่ชื่อเว็บไซต์",
    en: "it is a raw IP address, not a website name",
    vi: "là địa chỉ IP, không phải tên website",
  },
  no_https: {
    th: "ไม่ได้ใช้ HTTPS",
    en: "it does not use HTTPS",
    vi: "không dùng HTTPS",
  },
  hyphens: {
    th: "มีขีดคั่นหลายตัว ซึ่งเป็นรูปแบบที่เว็บปลอมใช้บ่อย",
    en: "it has several hyphens, a pattern fake sites often use",
    vi: "có nhiều dấu gạch ngang, kiểu thường thấy ở web giả",
  },
  unknown: {
    th: "ไม่ใช่โดเมนทางการของ Pi",
    en: "it is not an official Pi domain",
    vi: "không phải tên miền chính thức của Pi",
  },
}

export function buildLinkWarning(language: Language, risks: LinkRisk[]): string {
  const lines = risks
    .map((r) => `• ${r.domain}: ${r.reasons.map((reason) => REASON_TEXT[reason][language]).join("; ")}`)
    .join("\n")
  const content: Texts = {
    th:
      "ขอบคุณที่ถามก่อนกดนะ นิสัยนี้ช่วยให้ปลอดภัยมาก\n\n" +
      "ผมเปิดลิงก์ไม่ได้ เพราะ PiFix ไม่ท่องเว็บ จึงตรวจได้จากชื่อโดเมนเท่านั้น ผลที่เห็น:\n" +
      `${lines}\n\n` +
      "คำแนะนำ: อย่ากดลิงก์นี้ อย่าล็อกอิน และอย่ากรอก Passphrase เด็ดขาด หากต้องการเข้าเว็บทางการ ให้พิมพ์ที่อยู่เองในเบราว์เซอร์ เช่น minepi.com\n\n" +
      "ถ้าลิงก์มาจากคนที่อ้างว่าเป็นทีมงาน Pi ให้ถือว่าน่าสงสัยไว้ก่อน และถ้ากดไปแล้ว พิมพ์ /scam เพื่อดูขั้นตอนต่อไป",
    en:
      "Thank you for checking before you click. That habit protects you a lot.\n\n" +
      "I cannot open the link because PiFix does not browse the web, so I can only judge the domain name. What I see:\n" +
      `${lines}\n\n` +
      "Advice: do not click this link, do not log in, and never enter a passphrase. To reach an official site, type the address yourself in your browser, for example minepi.com.\n\n" +
      "If it came from someone claiming to be Pi staff, treat it as suspicious first. If you already clicked, type /scam for the next steps.",
    vi:
      "Cảm ơn bạn đã kiểm tra trước khi bấm. Thói quen này bảo vệ bạn rất nhiều.\n\n" +
      "Tôi không thể mở liên kết vì PiFix không duyệt web, nên chỉ đánh giá được qua tên miền. Kết quả:\n" +
      `${lines}\n\n` +
      "Lời khuyên: đừng bấm liên kết này, đừng đăng nhập và tuyệt đối không nhập passphrase. Để vào trang chính thức, hãy tự gõ địa chỉ vào trình duyệt, ví dụ minepi.com.\n\n" +
      "Nếu liên kết đến từ người tự nhận là nhân viên Pi, hãy nghi ngờ trước. Nếu đã bấm, gõ /scam để xem các bước tiếp theo.",
  }
  return content[language]
}

// -------------------------------------------------------------- Transactions

const TRANSACTION_REQUEST = [
  /\b(?:can you|could you|would you|please|pls|help me|i want you to|go ahead and|you can)\b.{0,30}\b(?:send|transfer|pay|swap|buy|sell|withdraw|exchange|cash out|convert|make (?:a |the )?(?:transaction|payment|transfer))\b/i,
  /\b(?:send|transfer|pay|swap|buy|sell|withdraw)\b.{0,25}\b(?:pi|coins?|tokens?)\b.{0,25}\bfor me\b/i,
  /(?:ช่วย|ให้|กรุณา|ขอให้|อยากให้).{0,12}(?:โอน|ส่ง|ซื้อ|ขาย|แลก|ถอน|จ่าย|ทำธุรกรรม)/,
  /(?:giúp|hãy|làm ơn|nhờ).{0,15}(?:chuyển|gửi|mua|bán|rút|đổi|thanh toán)/i,
]

export function detectTransactionRequest(text: string): boolean {
  return TRANSACTION_REQUEST.some((pattern) => pattern.test(text))
}

export function buildTransactionDecline(language: Language): string {
  const content: Texts = {
    th:
      "ขอบคุณที่ไว้ใจนะ แต่ผมขอไม่ทำธุรกรรมให้ เพราะเหตุผลเหล่านี้:\n" +
      "• PiFix เข้าถึงกระเป๋าหรือบัญชีของคุณไม่ได้ และไม่ควรเข้าถึง\n" +
      "• ธุรกรรมที่ส่งไปแล้วเรียกคืนไม่ได้ ถ้าผิดพลาดจะแก้ยาก\n" +
      "• การทำแทนต้องใช้ Passphrase ซึ่งไม่มีใครควรได้ไป รวมถึง PiFix\n" +
      "• ผมให้คำแนะนำการซื้อขายหรือคาดการณ์ราคาไม่ได้\n\n" +
      "ถ้าต้องการทำเอง ผมช่วยอธิบายขั้นตอนทางการใน Pi App ให้ได้ และช่วยตรวจว่าลิงก์หรือคนที่ติดต่อมาน่าเชื่อถือหรือไม่",
    en:
      "Thank you for trusting me, but I have to politely decline making transactions for you. Here is why:\n" +
      "• PiFix cannot access your wallet or account, and it should not.\n" +
      "• A sent transaction cannot be reversed, so a mistake is hard to fix.\n" +
      "• Acting for you would need your passphrase, which nobody should have, including PiFix.\n" +
      "• I cannot give buying or selling advice or price predictions.\n\n" +
      "If you want to do it yourself, I can explain the official steps in the Pi App, and I can help check whether a link or a person contacting you looks trustworthy.",
    vi:
      "Cảm ơn bạn đã tin tưởng, nhưng tôi xin phép từ chối thực hiện giao dịch thay bạn. Lý do:\n" +
      "• PiFix không thể và không nên truy cập ví hay tài khoản của bạn.\n" +
      "• Giao dịch đã gửi không thể hoàn lại nên sai sót rất khó sửa.\n" +
      "• Làm thay cần passphrase, thứ không ai được giữ, kể cả PiFix.\n" +
      "• Tôi không thể tư vấn mua bán hay dự đoán giá.\n\n" +
      "Nếu bạn muốn tự làm, tôi có thể giải thích các bước chính thức trong Pi App và giúp kiểm tra liên kết hoặc người liên hệ có đáng tin không.",
  }
  return content[language]
}

// --------------------------------------------------------------- Scam / care

const SCAM_VICTIM =
  /(?:i was|i got|i am|i['’]m|been|got|was|were) (?:scammed|phished|defrauded)|lost (?:my )?pi|lost (?:my )?money|got hacked|been hacked|account (?:was )?hacked|(?:was|been|got|were|had) stolen|my .{0,20} stolen|fell for|cheated me|โดนหลอก|โดนโกง|ถูกหลอก|ถูกโกง|โดนแฮก|ถูกแฮก|โดนขโมย|ถูกขโมย|เสียเงิน|หลอกให้โอน|โอนไปแล้ว|bị lừa|bị hack|mất pi|bị đánh cắp|đã chuyển tiền/i

const SCAM_TOPIC = /scam|phish|fake|หลอก|โกง|มิจฉาชีพ|ปลอม|lừa đảo|giả mạo/i
const WORRY = /worried|worry|scared|afraid|anxious|nervous|panic|am i safe|did i|กลัว|กังวล|เป็นห่วง|ตกใจ|ไม่แน่ใจ|ปลอดภัยไหม|sợ|lo lắng|hoang mang/i

export function detectScamVictim(text: string): boolean {
  return SCAM_VICTIM.test(text)
}

export function detectEmotion(text: string): Emotion {
  if (SCAM_TOPIC.test(text) && WORRY.test(text)) return "scam_worry"
  if (WORRY.test(text)) return "worry"
  return "neutral"
}

export function caringOpener(language: Language, emotion: Emotion, seed = 0): string {
  const general: Texts[] = [
    {
      th: "ขอบคุณที่ถามนะ เรื่องนี้หลายคนสงสัยเหมือนกัน",
      en: "Thank you for asking, a lot of Pioneers wonder about this.",
      vi: "Cảm ơn bạn đã hỏi, nhiều Pioneer cũng thắc mắc điều này.",
    },
    {
      th: "ถามไว้ก่อนแบบนี้ดีแล้วนะ ผมช่วยอธิบายให้",
      en: "Asking first is a good habit, and I am glad to help.",
      vi: "Hỏi trước như vậy là thói quen tốt, tôi sẵn lòng giúp bạn.",
    },
  ]
  if (emotion === "scam_worry") {
    return {
      th: "เข้าใจเลยว่ากังวล และอยากให้รู้ว่าคุณไม่ได้ทำอะไรผิด มิจฉาชีพออกแบบกลลวงมาให้คนรอบคอบก็พลาดได้",
      en: "I understand the worry, and you did nothing wrong. Scammers design tricks that can fool careful people too.",
      vi: "Tôi hiểu bạn đang lo lắng, và bạn không làm gì sai cả. Kẻ lừa đảo thiết kế chiêu trò có thể đánh lừa cả người cẩn thận.",
    }[language]
  }
  if (emotion === "worry") {
    return {
      th: "เข้าใจว่ากังวลนะ ค่อย ๆ ไปทีละขั้นด้วยกัน",
      en: "I understand this feels worrying, so let us take it one step at a time.",
      vi: "Tôi hiểu bạn đang lo, hãy cùng đi từng bước một.",
    }[language]
  }
  return general[Math.abs(seed) % general.length][language]
}

export function buildScamSupport(language: Language): string {
  const content: Texts = {
    th:
      "ขอโทษที่คุณต้องเจอเรื่องนี้นะ ใจเย็น ๆ ก่อน และอยากให้รู้ว่าคุณไม่ได้ทำอะไรผิด มิจฉาชีพออกแบบกลลวงมาให้คนรอบคอบก็พลาดได้\n\n" +
      "เช็กลิสต์ทำทันที:\n" +
      "☐ หยุดติดต่อและหยุดโอนเงินหรือ Pi เพิ่มในทุกกรณี\n" +
      "☐ ถ้าเคยให้ Passphrase ให้สร้างกระเป๋าใหม่ตามขั้นตอนทางการใน Pi App แล้วย้ายสิ่งที่ย้ายได้\n" +
      "☐ เก็บหลักฐาน: แคปหน้าจอแชท ลิงก์ ชื่อและเลขบัญชี รหัสธุรกรรม วันและเวลา\n" +
      "☐ ถ้าโอนผ่านธนาคาร โทรหาธนาคารเพื่อขออายัดทันที\n" +
      "☐ เปลี่ยนรหัสผ่านอีเมลและบัญชีที่เกี่ยวข้อง แล้วเปิดการยืนยันสองขั้นตอน\n" +
      "☐ ระวังคนที่อ้างว่าช่วยเอาเงินคืนโดยเก็บค่าธรรมเนียม มักเป็นมิจฉาชีพรายเดิม\n\n" +
      "ช่องทางแจ้งเหตุ:\n" +
      "• ศูนย์ AOC สายด่วน 1441 และแจ้งความออนไลน์ที่ thaipoliceonline.go.th\n" +
      "• ธนาคารที่เกี่ยวข้อง และศูนย์คุ้มครองผู้ใช้บริการทางการเงิน ธปท. สายด่วน 1213\n" +
      "• ก.ล.ต. (sec.or.th) สายด่วน 1207 กรณีเกี่ยวกับสินทรัพย์ดิจิทัล\n" +
      "• ทีมช่วยเหลือของ Pi ผ่านเมนู Help ใน Pi App\n\n" +
      "เบอร์และเว็บไซต์อาจเปลี่ยนแปลงได้ กรุณายืนยันกับหน่วยงานรัฐโดยตรงก่อนเสมอ",
    en:
      "I am sorry this happened to you. Take a breath, and please know you did nothing wrong. Scammers design tricks that can fool careful people too.\n\n" +
      "Checklist for right now:\n" +
      "☐ Stop contact and stop sending any more money or Pi, whatever they say\n" +
      "☐ If you gave your passphrase, create a new wallet using the official steps in the Pi App and move over what you can\n" +
      "☐ Keep evidence: chat screenshots, links, account names and numbers, transaction IDs, dates and times\n" +
      "☐ If you paid through a bank, call the bank right away and ask to freeze the transfer\n" +
      "☐ Change the passwords of your email and related accounts, and turn on two-step verification\n" +
      "☐ Beware of anyone offering to recover your money for a fee; that is often the same scammer\n\n" +
      "Where to report:\n" +
      "• Your local police or cybercrime unit. In Thailand: AOC hotline 1441 and thaipoliceonline.go.th\n" +
      "• Your bank. In Thailand, also the Bank of Thailand financial consumer line 1213\n" +
      "• In Thailand, the SEC (sec.or.th) hotline 1207 for digital asset cases\n" +
      "• Pi support through the Help menu in the Pi App\n\n" +
      "Numbers and websites can change, so always confirm with the government agency directly.",
    vi:
      "Tôi rất tiếc vì bạn gặp chuyện này. Hãy bình tĩnh, và bạn không làm gì sai cả. Kẻ lừa đảo thiết kế chiêu trò có thể đánh lừa cả người cẩn thận.\n\n" +
      "Danh sách việc cần làm ngay:\n" +
      "☐ Ngừng liên lạc và ngừng gửi thêm tiền hoặc Pi, dù họ nói gì\n" +
      "☐ Nếu đã đưa passphrase, hãy tạo ví mới theo các bước chính thức trong Pi App và chuyển sang đó những gì có thể\n" +
      "☐ Giữ bằng chứng: ảnh chụp trò chuyện, liên kết, tên và số tài khoản, mã giao dịch, ngày giờ\n" +
      "☐ Nếu đã chuyển qua ngân hàng, gọi ngân hàng ngay để yêu cầu phong tỏa\n" +
      "☐ Đổi mật khẩu email và các tài khoản liên quan, bật xác minh hai bước\n" +
      "☐ Cảnh giác với ai nói giúp lấy lại tiền có thu phí, thường là cùng một kẻ lừa đảo\n\n" +
      "Nơi báo cáo:\n" +
      "• Công an hoặc đơn vị phòng chống tội phạm mạng tại nơi bạn sống. Ở Thái Lan: đường dây AOC 1441 và thaipoliceonline.go.th\n" +
      "• Ngân hàng của bạn. Ở Thái Lan còn có đường dây bảo vệ người tiêu dùng tài chính 1213 của Ngân hàng Thái Lan\n" +
      "• Ở Thái Lan: SEC (sec.or.th) đường dây 1207 cho các vụ liên quan tài sản số\n" +
      "• Hỗ trợ của Pi qua mục Help trong Pi App\n\n" +
      "Số điện thoại và website có thể thay đổi, hãy luôn xác nhận trực tiếp với cơ quan nhà nước.",
  }
  return content[language]
}

// ----------------------------------------------------------------- Repetition

export type QuestionRecord = { key: string; count: number; lastAnswer: string }

const normalizeQuestion = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "")

const bigrams = (value: string) => {
  const set = new Set<string>()
  for (let i = 0; i < value.length - 1; i += 1) set.add(value.slice(i, i + 2))
  return set
}

// Dice similarity on character bigrams works for Thai too, which has no spaces.
export function findSimilarQuestion(records: QuestionRecord[], text: string): QuestionRecord | undefined {
  const target = normalizeQuestion(text)
  if (!target) return undefined
  const targetBigrams = bigrams(target)
  return records.find((record) => {
    const candidate = normalizeQuestion(record.key)
    if (candidate === target) return true
    const candidateBigrams = bigrams(candidate)
    if (!targetBigrams.size || !candidateBigrams.size) return false
    let shared = 0
    for (const pair of targetBigrams) if (candidateBigrams.has(pair)) shared += 1
    return (2 * shared) / (targetBigrams.size + candidateBigrams.size) >= 0.85
  })
}

// ----------------------------------------------------------------------- Mode

const COMPLEX_MARKERS =
  /\bwhy\b|how (?:does|do|can|should)|compare|difference|versus|\bvs\b|step[- ]by[- ]step|explain|in detail|pros and cons|ทำไม|เปรียบเทียบ|แตกต่าง|ขั้นตอน|ละเอียด|อธิบาย|ต่างกัน|tại sao|so sánh|khác nhau|chi tiết|từng bước/i

export function classifyMode(text: string, intentCount: number, isFaq: boolean): ResponseMode {
  if (isFaq) return "short"
  if (intentCount >= 2 || text.length > 140 || COMPLEX_MARKERS.test(text)) return "deep"
  return "short"
}

// --------------------------------------------------------------------- Thailand

const THAILAND_TOPIC =
  /thailand|\bthai\b|ประเทศไทย|ในไทย|ก\.?ล\.?ต|\bsec\b|กฎหมาย|ภาษี|\btax\b|สรรพากร|สินทรัพย์ดิจิทัล|digital asset|คริปโต|crypto|จดทะเบียน|\bdbd\b|พาณิชย์|\bkyb\b|ธุรกิจ|บริษัท|business registration|exchange|แลกเปลี่ยน|ซื้อขาย|thái lan|thuế/i

export function detectThailandContext(text: string): boolean {
  return THAILAND_TOPIC.test(text)
}

export function buildThailandNote(language: Language): string {
  const content: Texts = {
    th:
      "สำหรับผู้ใช้ในประเทศไทย:\n" +
      "• ก.ล.ต. (SEC): sec.or.th สำหรับกฎเกณฑ์และผู้ให้บริการสินทรัพย์ดิจิทัลที่ได้รับอนุญาต\n" +
      "• กรมสรรพากร: rd.go.th สำหรับภาษีสินทรัพย์ดิจิทัล\n" +
      "• กรมพัฒนาธุรกิจการค้า: dbd.go.th สำหรับจดทะเบียนธุรกิจ และ minepi.com สำหรับ KYB\n" +
      "ข้อมูลนี้ไม่ใช่คำแนะนำทางกฎหมายหรือภาษี กรุณายืนยันกับหน่วยงานรัฐโดยตรงเสมอก่อนตัดสินใจ",
    en:
      "For users in Thailand:\n" +
      "• SEC: sec.or.th for the rules and licensed digital asset operators\n" +
      "• Revenue Department: rd.go.th for digital asset tax\n" +
      "• Department of Business Development: dbd.go.th for business registration, and minepi.com for KYB\n" +
      "This is not legal or tax advice. Always confirm with the government agencies directly before you decide.",
    vi:
      "Dành cho người dùng ở Thái Lan:\n" +
      "• SEC: sec.or.th cho quy định và các đơn vị tài sản số được cấp phép\n" +
      "• Cục Thuế: rd.go.th cho thuế tài sản số\n" +
      "• Cục Phát triển Thương mại: dbd.go.th cho đăng ký doanh nghiệp, và minepi.com cho KYB\n" +
      "Đây không phải tư vấn pháp lý hay thuế. Hãy luôn xác nhận trực tiếp với cơ quan nhà nước trước khi quyết định.",
  }
  return content[language]
}

// ------------------------------------------------------------------ Unanswered

const UNANSWERED = /no data in kb|ไม่มีข้อมูลใน kb|không có dữ liệu trong kb|no response from backend/i

export function isUnansweredReply(text: string): boolean {
  return !text.trim() || UNANSWERED.test(text)
}
