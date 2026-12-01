// UI-chrome translations (Thai / English / Vietnamese). This only controls
// the app's own interface text — it does NOT affect the AI chat responses,
// which already detect and reply in the language the user is typing in.

import { useSyncExternalStore } from "react"

// `Language` is the set of languages that have fully authored long-form
// content (lessons, quizzes, glossary, scam alerts, chat replies). Anything
// else falls back to English there. `AppLanguage` is every language the
// interface itself can display.
export type Language = "th" | "en" | "vi"
export type AppLanguage = Language | "zh" | "fil" | "id" | "ar" | "hi" | "ru"

export const APP_LANGUAGES: { code: AppLanguage; nativeName: string; htmlLang: string; rtl: boolean }[] = [
  { code: "th", nativeName: "ไทย", htmlLang: "th", rtl: false },
  { code: "en", nativeName: "English", htmlLang: "en", rtl: false },
  { code: "zh", nativeName: "中文", htmlLang: "zh-CN", rtl: false },
  { code: "vi", nativeName: "Tiếng Việt", htmlLang: "vi", rtl: false },
  { code: "fil", nativeName: "Filipino", htmlLang: "fil", rtl: false },
  { code: "id", nativeName: "Bahasa Indonesia", htmlLang: "id", rtl: false },
  { code: "ar", nativeName: "العربية", htmlLang: "ar", rtl: true },
  { code: "hi", nativeName: "हिन्दी", htmlLang: "hi", rtl: false },
  { code: "ru", nativeName: "Русский", htmlLang: "ru", rtl: false },
]

export const LANGUAGE_STORAGE_KEY = "pifix_language"

export function isAppLanguage(value: unknown): value is AppLanguage {
  return typeof value === "string" && APP_LANGUAGES.some((l) => l.code === value)
}

export function isRtl(language: AppLanguage): boolean {
  return APP_LANGUAGES.find((l) => l.code === language)?.rtl ?? false
}

// Maps any UI language to the language used for long-form content.
export function contentLang(language: AppLanguage): Language {
  return language === "th" || language === "vi" ? language : "en"
}

// Detects the best starting language from the device, defaulting to English.
export function detectBrowserLanguage(): AppLanguage {
  if (typeof navigator === "undefined") return "en"
  const candidates = [...(navigator.languages ?? []), navigator.language, (navigator as any).userLanguage]
  for (const raw of candidates) {
    const tag = String(raw ?? "").toLowerCase()
    if (!tag) continue
    if (tag.startsWith("th")) return "th"
    if (tag.startsWith("vi")) return "vi"
    if (tag.startsWith("zh")) return "zh"
    if (tag.startsWith("fil") || tag.startsWith("tl")) return "fil"
    if (tag.startsWith("id") || tag.startsWith("in")) return "id"
    if (tag.startsWith("ar")) return "ar"
    if (tag.startsWith("hi")) return "hi"
    if (tag.startsWith("ru")) return "ru"
    if (tag.startsWith("en")) return "en"
  }
  return "en"
}

// ---- Active language store ----
// One shared source of truth so every screen updates instantly, with no
// reload. Setting it also updates <html lang> and <html dir>, which is what
// flips the whole layout to right-to-left for Arabic.
let activeLanguage: AppLanguage = "en"
const listeners = new Set<() => void>()

function applyDocumentLanguage(language: AppLanguage) {
  if (typeof document === "undefined") return
  const meta = APP_LANGUAGES.find((l) => l.code === language)
  document.documentElement.lang = meta?.htmlLang ?? "en"
  document.documentElement.dir = meta?.rtl ? "rtl" : "ltr"
}

export function setActiveLanguage(next: AppLanguage) {
  const safe = isAppLanguage(next) ? next : "en"
  applyDocumentLanguage(safe)
  if (safe === activeLanguage) return
  activeLanguage = safe
  listeners.forEach((listener) => listener())
}

export function getActiveLanguage(): AppLanguage {
  return activeLanguage
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useAppLanguage(): AppLanguage {
  return useSyncExternalStore(subscribe, getActiveLanguage, () => "en")
}

type Dictionary = {
  greeting: string
  subtitle: string
  quickActionsLabel: string
  placeholder: string
  retry: string
  readyToAssist: string
  sources: string
  thinking: string
  pointsLabel: string
  toggleTo: string
  noResponse: string
  tabDashboard: string
  tabChat: string
  tabMine: string
  tabHistory: string
  tabProfile: string
  mainActionsLabel: string
  startChatCta: string
  recentActivity: string
  noRecentActivity: string
  viewAll: string
  historyTitle: string
  historyEmpty: string
  profileTitle: string
  profileRole: string
  statsPoints: string
  statsMessages: string
  experienceSectionTitle: string
  experienceBeginner: string
  experienceAdvanced: string
  experienceBeginnerDesc: string
  experienceAdvancedDesc: string
  languageSectionTitle: string
  aboutSectionTitle: string
  linksSectionTitle: string
  linkWhitepaper: string
  linkSupportFaq: string
  linkCodeOfConduct: string
  linkTerms: string
  linkAppStudio: string
  linkHome: string
  linkBlog: string
  linkKyb: string
  linkSafetyCenter: string
  linkNodePortal: string
  linkPiBrowser: string
  moreLinksSectionTitle: string
  backButton: string
  mockPageNotice: string
  onboardingSkip: string
  onboardingNext: string
  onboardingStart: string
  onboardingStep1Title: string
  onboardingStep1Desc: string
  onboardingStep2Title: string
  onboardingStep2Desc: string
  onboardingStep3Title: string
  onboardingStep3Desc: string
  mineHeroTitle: string
  mineHeroSubtitle: string
  mineRateLabel: string
  mineTimeRemaining: string
  mineBalanceLabel: string
  mineStartButton: string
  mineBoostButton: string
  mineBoostActive: string
  mineReferralTitle: string
  mineReferralSubtitle: string
  mineSessionEnded: string
  minePerHour: string
  mineInProgress: string
  appearanceSectionTitle: string
  themeLight: string
  themeDark: string
  themeSystem: string
  categoriesLabel: string
  newChat: string
  closeLabel: string
  statusOnline: string
  errorBadge: string
  aiGreetingMessage: string
  balanceTrendLabel: string
  bentoMineTitle: string
  bentoMineSubtitle: string
  bentoKycTitle: string
  bentoKycVerified: string
  bentoKycPending: string
  bentoDappsTitle: string
  bentoDappsSubtitle: string
  linksSectionSubtitle: string
  statsSectionTitle: string
  settingsPrompt: string
  reportPlaceholder: string
  reportSubmit: string
  reportSubmitting: string
  reportSuccess: string
  reportTicketLabel: string
  tabLearn: string
  learnSubtitle: string
  disclaimer: string
  languageMenuLabel: string
}

export const LANGUAGE_LABELS: Record<AppLanguage, string> = Object.fromEntries(
  APP_LANGUAGES.map((l) => [l.code, l.nativeName]),
) as Record<AppLanguage, string>

const CORE_TRANSLATIONS: Record<Language, Dictionary> = {
  th: {
    greeting: "สวัสดี",
    subtitle: "PiFix",
    quickActionsLabel: "เมนูด่วน",
    placeholder: "พิมพ์ข้อความ...",
    retry: "เชื่อมต่อใหม่",
    readyToAssist: "พร้อมให้บริการคุณ",
    sources: "แหล่งอ้างอิง",
    thinking: "กำลังคิด",
    pointsLabel: "แต้มสะสม",
    toggleTo: "EN",
    noResponse: "ไม่ได้รับการตอบกลับจากเซิร์ฟเวอร์",
    tabDashboard: "หน้าหลัก",
    tabChat: "แชท",
    tabMine: "ขุด Pi",
    tabHistory: "ประวัติ",
    tabProfile: "โปรไฟล์",
    mainActionsLabel: "ปุ่มใช้งานหลัก",
    startChatCta: "เริ่มแชทกับ AI",
    recentActivity: "กิจกรรมล่าสุด",
    noRecentActivity: "ยังไม่มีประวัติการสนทนา",
    viewAll: "ดูทั้งหมด",
    historyTitle: "ประวัติการสนทนา",
    historyEmpty: "ยังไม่มีข้อความ เริ่มแชทกับ AI ได้เลย",
    profileTitle: "โปรไฟล์",
    profileRole: "นักขุด Pi Network",
  statsPoints: "แต้มสะสม",
  statsMessages: "ข้อความทั้งหมด",
  experienceSectionTitle: "ระดับความเข้าใจ",
  experienceBeginner: "มือใหม่",
  experienceAdvanced: "ขั้นสูง",
  experienceBeginnerDesc: "คำตอบแบบเข้าใจง่าย ภาษาไม่ซับซ้อน",
  experienceAdvancedDesc: "คำตอบเชิงเทคนิค เจาะลึกรายละเอียด",
  languageSectionTitle: "ภาษา",
    aboutSectionTitle: "เกี่ยวกับแอป",
    linksSectionTitle: "ลิงก์ที่เป็นประโยชน์",
    linkWhitepaper: "Pi Whitepaper",
    linkSupportFaq: "Support & FAQ",
    linkCodeOfConduct: "Community Code of Conduct",
    linkTerms: "Terms of Service",
    linkAppStudio: "Pi App Studio Community",
    linkHome: "Minepi.com",
    linkBlog: "Pi Blog",
    linkKyb: "KYB List",
    linkSafetyCenter: "Safety Center",
    linkNodePortal: "Pi Node Portal",
    linkPiBrowser: "Pi Browser",
    moreLinksSectionTitle: "ลิงก์เพิ่มเติม",
    backButton: "กลับ",
    mockPageNotice: "นี่คือหน้าตัวอย่าง กดปุ่มด้านล่างเพื่อเปิดหน้าจริงในแท็บใหม่",
    onboardingSkip: "ข้าม",
    onboardingNext: "ถัดไป",
    onboardingStart: "เริ่มใช้งาน",
    onboardingStep1Title: "ยินดีต้อนรับสู่ PiFix",
    onboardingStep1Desc: "ผู้ช่วย AI ส่วนตัวสำหรับ Pi Network ของคุณ พร้อมให้บริการทุกเมื่อ",
    onboardingStep2Title: "ถามได้ทุกเรื่องเกี่ยวกับ Pi",
    onboardingStep2Desc: "Mining, KYC, KYB, Ecosystem และคำถามอื่น ๆ เกี่ยวกับ Pi Network",
    onboardingStep3Title: "สะสมแต้มทุกการใช้งาน",
    onboardingStep3Desc: "แชทกับ AI แต่ละครั้งจะได้รับแต้มสะสมอัตโนมัติ",
    mineHeroTitle: "ขุด Pi",
    mineHeroSubtitle: "รอบการขุด 24 ชั่วโมง",
    mineRateLabel: "อัตราการขุด",
    mineTimeRemaining: "เวลาที่เหลือ",
    mineBalanceLabel: "ยอดคงเหลือ",
    mineStartButton: "เริ่มขุด",
    mineBoostButton: "เพิ่มพลังขุด",
    mineBoostActive: "กำลังเพิ่มพลัง",
    mineReferralTitle: "ทีมผู้แนะนำ",
    mineReferralSubtitle: "สมาชิกในทีมของคุณ",
    mineSessionEnded: "รอบการขุดเสร็จสิ้น กดเริ่มใหม่อีกครั้ง",
    minePerHour: "π/ชม.",
  mineInProgress: "กำลังขุดอยู่",
    appearanceSectionTitle: "ธีมการแสดงผล",
    themeLight: "สว่าง",
    themeDark: "มืด",
    themeSystem: "ตามระบบ",
    categoriesLabel: "หมวดหมู่คำถาม",
    newChat: "แชทใหม่",
    closeLabel: "ปิด",
    statusOnline: "พร้อมให้บริการ",
    errorBadge: "เกิดข้อผิดพลาด",
    aiGreetingMessage: "มีอะไรให้ช่วยเกี่ยวกับ Pi Network วันนี้ไหมครับ?",
    balanceTrendLabel: "กำลังเพิ่มขึ้น",
    bentoMineTitle: "ขุด Pi",
    bentoMineSubtitle: "แตะเพื่อเริ่ม/ดูสถานะ",
    bentoKycTitle: "KYC Badge",
    bentoKycVerified: "ยืนยันตัวตนแล้ว",
    bentoKycPending: "ยังไม่ได้ยืนยัน",
    bentoDappsTitle: "Ecosystem DApps",
    bentoDappsSubtitle: "สำรวจแอปในระบบ Pi",
    linksSectionSubtitle: "ลิงก์ทางการและบุ๊กมาร์ก",
    statsSectionTitle: "สถิติของคุณ",
    settingsPrompt: "เลือกภาษาที่ต้องการใช้งาน",
    reportPlaceholder: "อธิบายปัญหาที่พบ...",
    reportSubmit: "ส่งรายงาน",
    reportSubmitting: "กำลังส่ง...",
    reportSuccess: "ได้รับรายงานของคุณแล้ว ทีมงานจะตรวจสอบโดยเร็วที่สุด",
    reportTicketLabel: "หมายเลขรายงาน",
    tabLearn: "เรียนรู้",
    learnSubtitle: "ความรู้ Pi Network ฉบับย่อ",
    disclaimer: "เพื่อการศึกษาเท่านั้น ไม่ใช่คำแนะนำการลงทุน",
    languageMenuLabel: "ภาษา",
  },
  vi: {
    greeting: "Xin chào",
    subtitle: "PiFix",
    quickActionsLabel: "Thao tác nhanh",
    placeholder: "Nhập tin nhắn...",
    retry: "Kết nối lại",
    readyToAssist: "Sẵn sàng hỗ trợ bạn",
    sources: "Nguồn tham khảo",
    thinking: "Đang suy nghĩ",
    pointsLabel: "Điểm",
    toggleTo: "TH",
    noResponse: "Không nhận được phản hồi từ máy chủ.",
    tabDashboard: "Trang chủ",
    tabChat: "Trò chuyện",
    tabMine: "Đào Pi",
    tabHistory: "Lịch sử",
    tabProfile: "Hồ sơ",
    mainActionsLabel: "Tác vụ chính",
    startChatCta: "Bắt đầu trò chuyện với AI",
    recentActivity: "Hoạt động gần đây",
    noRecentActivity: "Chưa có cuộc trò chuyện nào.",
    viewAll: "Xem tất cả",
    historyTitle: "Lịch sử trò chuyện",
    historyEmpty: "Chưa có tin nhắn nào. Hãy bắt đầu trò chuyện với AI.",
    profileTitle: "Hồ sơ",
    profileRole: "Thợ đào Pi Network đã xác minh",
  statsPoints: "Điểm",
  statsMessages: "Tổng số tin nhắn",
  experienceSectionTitle: "Mức độ kinh nghiệm",
  experienceBeginner: "Người mới",
  experienceAdvanced: "Nâng cao",
  experienceBeginnerDesc: "Câu trả lời đơn giản, dễ hiểu",
  experienceAdvancedDesc: "Câu trả lời kỹ thuật, chuyên sâu",
  languageSectionTitle: "Ngôn ngữ",
    aboutSectionTitle: "Về ứng dụng này",
    linksSectionTitle: "Liên kết hữu ích",
    linkWhitepaper: "Pi Whitepaper",
    linkSupportFaq: "Support & FAQ",
    linkCodeOfConduct: "Community Code of Conduct",
    linkTerms: "Terms of Service",
    linkAppStudio: "Pi App Studio Community",
    linkHome: "Minepi.com",
    linkBlog: "Pi Blog",
    linkKyb: "Danh sách KYB",
    linkSafetyCenter: "Trung tâm an toàn",
    linkNodePortal: "Pi Node Portal",
    linkPiBrowser: "Pi Browser",
    moreLinksSectionTitle: "Liên kết khác",
    backButton: "Quay lại",
    mockPageNotice: "Đây là trang xem trước. Nhấn nút bên dưới để mở trang thật trong tab mới.",
    onboardingSkip: "Bỏ qua",
    onboardingNext: "Tiếp theo",
    onboardingStart: "Bắt đầu",
    onboardingStep1Title: "Chào mừng đến với PiFix",
    onboardingStep1Desc: "Trợ lý AI cá nhân cho Pi Network của bạn, luôn sẵn sàng hỗ trợ.",
    onboardingStep2Title: "Hỏi bất cứ điều gì về Pi",
    onboardingStep2Desc: "Khai thác, KYC, KYB, hệ sinh thái và các câu hỏi khác về Pi Network.",
    onboardingStep3Title: "Tích điểm mỗi lần sử dụng",
    onboardingStep3Desc: "Mỗi lần trò chuyện với AI, bạn sẽ tự động nhận được điểm.",
    mineHeroTitle: "Khai thác Pi",
    mineHeroSubtitle: "Phiên khai thác 24 giờ",
    mineRateLabel: "Tốc độ khai thác",
    mineTimeRemaining: "Thời gian còn lại",
    mineBalanceLabel: "Số dư",
    mineStartButton: "Bắt đầu khai thác",
    mineBoostButton: "Tăng tốc",
    mineBoostActive: "Đang tăng tốc",
    mineReferralTitle: "Nhóm giới thiệu",
    mineReferralSubtitle: "Thành viên trong nhóm của bạn",
    mineSessionEnded: "Phiên khai thác đã kết thúc. Nhấn để bắt đầu lại.",
    minePerHour: "π/giờ",
  mineInProgress: "Đang khai thác",
    appearanceSectionTitle: "Giao diện",
    themeLight: "Sáng",
    themeDark: "Tối",
    themeSystem: "Theo hệ thống",
    categoriesLabel: "Danh mục câu hỏi",
    newChat: "Trò chuyện mới",
    closeLabel: "Đóng",
    statusOnline: "Sẵn sàng hỗ trợ",
    errorBadge: "Đã xảy ra lỗi",
    aiGreetingMessage: "Hôm nay tôi có thể giúp gì cho bạn về Pi Network?",
    balanceTrendLabel: "Đang tăng",
    bentoMineTitle: "Đào Pi",
    bentoMineSubtitle: "Chạm để bắt đầu / xem trạng thái",
    bentoKycTitle: "Huy hiệu KYC",
    bentoKycVerified: "Đã xác minh",
    bentoKycPending: "Chưa xác minh",
    bentoDappsTitle: "Hệ sinh thái DApps",
    bentoDappsSubtitle: "Khám phá các ứng dụng Pi",
    linksSectionSubtitle: "Liên kết chính thức & dấu trang",
    statsSectionTitle: "Thống kê của bạn",
    settingsPrompt: "Chọn ngôn ngữ bạn muốn sử dụng",
    reportPlaceholder: "Mô tả sự cố bạn gặp phải...",
    reportSubmit: "Gửi báo cáo",
    reportSubmitting: "Đang gửi...",
    reportSuccess: "Đã nhận được báo cáo của bạn. Đội ngũ sẽ xem xét sớm nhất có thể.",
    reportTicketLabel: "Mã báo cáo",
    tabLearn: "Học",
    learnSubtitle: "Kiến thức Pi Network trong vài phút",
    disclaimer: "Chỉ nhằm mục đích giáo dục, không phải lời khuyên đầu tư.",
    languageMenuLabel: "Ngôn ngữ",
  },
  en: {
    greeting: "Hello",
    subtitle: "PiFix",
    quickActionsLabel: "Quick Actions",
    placeholder: "Type a message...",
    retry: "Retry Connection",
    readyToAssist: "Ready to assist you",
    sources: "Sources",
    thinking: "Thinking",
    pointsLabel: "Points",
    toggleTo: "TH",
    noResponse: "No response from backend.",
    tabDashboard: "Home",
    tabChat: "Chat",
    tabMine: "Mine",
    tabHistory: "History",
    tabProfile: "Profile",
    mainActionsLabel: "Main Actions",
    startChatCta: "Start chatting with AI",
    recentActivity: "Recent Activity",
    noRecentActivity: "No conversations yet.",
    viewAll: "View all",
    historyTitle: "Conversation History",
    historyEmpty: "No messages yet. Start chatting with the AI.",
    profileTitle: "Profile",
    profileRole: "Verified Pi Network Miner",
  statsPoints: "Points",
  statsMessages: "Total Messages",
  experienceSectionTitle: "Experience Level",
  experienceBeginner: "Beginner",
  experienceAdvanced: "Advanced",
  experienceBeginnerDesc: "Simple, plain-language answers",
  experienceAdvancedDesc: "Technical, in-depth answers",
  languageSectionTitle: "Language",
    aboutSectionTitle: "About This App",
    linksSectionTitle: "Useful Links",
    linkWhitepaper: "Pi Whitepaper",
    linkSupportFaq: "Support & FAQ",
    linkCodeOfConduct: "Community Code of Conduct",
    linkTerms: "Terms of Service",
    linkAppStudio: "Pi App Studio Community",
    linkHome: "Minepi.com",
    linkBlog: "Pi Blog",
    linkKyb: "KYB List",
    linkSafetyCenter: "Safety Center",
    linkNodePortal: "Pi Node Portal",
    linkPiBrowser: "Pi Browser",
    moreLinksSectionTitle: "More Links",
    backButton: "Back",
    mockPageNotice: "This is a preview page. Tap the button below to open the real page in a new tab.",
    onboardingSkip: "Skip",
    onboardingNext: "Next",
    onboardingStart: "Get Started",
    onboardingStep1Title: "Welcome to PiFix",
    onboardingStep1Desc: "Your personal AI assistant for Pi Network, ready to help anytime.",
    onboardingStep2Title: "Ask anything about Pi",
    onboardingStep2Desc: "Mining, KYC, KYB, Ecosystem, and any other Pi Network questions.",
    onboardingStep3Title: "Earn points as you go",
    onboardingStep3Desc: "Every chat with the AI automatically earns you points.",
    mineHeroTitle: "Mine Pi",
    mineHeroSubtitle: "24-hour mining session",
    mineRateLabel: "Mining rate",
    mineTimeRemaining: "Time remaining",
    mineBalanceLabel: "Balance",
    mineStartButton: "Start Mining",
    mineBoostButton: "Boost",
    mineBoostActive: "Boost active",
    mineReferralTitle: "Referral Team",
    mineReferralSubtitle: "Your team members",
    mineSessionEnded: "Session complete. Tap to start again.",
    minePerHour: "π/h",
  mineInProgress: "Mining in progress",
    appearanceSectionTitle: "Appearance",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    categoriesLabel: "Knowledge Categories",
    newChat: "New chat",
    closeLabel: "Close",
    statusOnline: "Ready to help",
    errorBadge: "Something went wrong",
    aiGreetingMessage: "How can I help with Pi Network today?",
    balanceTrendLabel: "Trending up",
    bentoMineTitle: "Mine Pi",
    bentoMineSubtitle: "Tap to start / view status",
    bentoKycTitle: "KYC Badge",
    bentoKycVerified: "Verified",
    bentoKycPending: "Not verified",
    bentoDappsTitle: "Ecosystem DApps",
    bentoDappsSubtitle: "Explore the Pi ecosystem",
    linksSectionSubtitle: "Official links & bookmarks",
    statsSectionTitle: "Your stats",
    settingsPrompt: "Choose the language you'd like to use",
    reportPlaceholder: "Describe the issue you're running into...",
    reportSubmit: "Send report",
    reportSubmitting: "Sending...",
    reportSuccess: "Your report has been received. Our team will review it as soon as possible.",
    reportTicketLabel: "Report ID",
    tabLearn: "Learn",
    learnSubtitle: "Pi Network education in minutes",
    disclaimer: "For education only, not investment advice.",
    languageMenuLabel: "Language",
  },
}

// Partial dictionaries: brand and product names (Pi, PiFix, KYC, KYB,
// Passphrase, Pi Browser, Pi Network...) are intentionally left in Latin
// script, and any key not listed here falls back to English in t().
const EXTRA_TRANSLATIONS: Record<Exclude<AppLanguage, Language>, Partial<Dictionary>> = {
  zh: {
    greeting: "你好",
    quickActionsLabel: "快捷操作",
    placeholder: "输入消息...",
    retry: "重新连接",
    readyToAssist: "随时为你服务",
    sources: "参考来源",
    thinking: "思考中",
    pointsLabel: "积分",
    noResponse: "服务器没有响应。",
    tabDashboard: "首页",
    tabChat: "聊天",
    tabMine: "挖矿",
    tabHistory: "历史",
    tabProfile: "我的",
    tabLearn: "学习",
    learnSubtitle: "几分钟了解 Pi Network",
    mainActionsLabel: "主要操作",
    startChatCta: "开始与 AI 聊天",
    recentActivity: "最近活动",
    noRecentActivity: "还没有对话。",
    viewAll: "查看全部",
    historyTitle: "对话历史",
    historyEmpty: "还没有消息。开始与 AI 聊天吧。",
    profileTitle: "个人资料",
    profileRole: "已验证的 Pi Network 矿工",
    statsPoints: "积分",
    statsMessages: "消息总数",
    experienceSectionTitle: "经验水平",
    experienceBeginner: "新手",
    experienceAdvanced: "进阶",
    experienceBeginnerDesc: "简单易懂的回答",
    experienceAdvancedDesc: "技术性的深入回答",
    languageSectionTitle: "语言",
    languageMenuLabel: "语言",
    aboutSectionTitle: "关于本应用",
    linksSectionTitle: "实用链接",
    linkKyb: "KYB 列表",
    linkSafetyCenter: "安全中心",
    moreLinksSectionTitle: "更多链接",
    backButton: "返回",
    mockPageNotice: "这是预览页面。点击下方按钮在新标签页中打开真实页面。",
    onboardingSkip: "跳过",
    onboardingNext: "下一步",
    onboardingStart: "开始使用",
    onboardingStep1Title: "欢迎使用 PiFix",
    onboardingStep1Desc: "你的 Pi Network 个人 AI 助手，随时为你服务。",
    onboardingStep2Title: "关于 Pi 的任何问题都可以问",
    onboardingStep2Desc: "挖矿、KYC、KYB、生态系统以及其他 Pi Network 问题。",
    onboardingStep3Title: "边用边得积分",
    onboardingStep3Desc: "每次与 AI 聊天都会自动获得积分。",
    mineHeroTitle: "挖 Pi",
    mineHeroSubtitle: "24 小时挖矿周期",
    mineRateLabel: "挖矿速率",
    mineTimeRemaining: "剩余时间",
    mineBalanceLabel: "余额",
    mineStartButton: "开始挖矿",
    mineBoostButton: "加速",
    mineBoostActive: "加速中",
    mineReferralTitle: "推荐团队",
    mineReferralSubtitle: "你的团队成员",
    mineSessionEnded: "本轮已结束。点击重新开始。",
    minePerHour: "π/小时",
    mineInProgress: "挖矿进行中",
    appearanceSectionTitle: "外观",
    themeLight: "浅色",
    themeDark: "深色",
    themeSystem: "跟随系统",
    categoriesLabel: "知识分类",
    newChat: "新对话",
    closeLabel: "关闭",
    statusOnline: "随时可用",
    errorBadge: "出错了",
    aiGreetingMessage: "今天有什么关于 Pi Network 的问题我可以帮你？",
    balanceTrendLabel: "上升中",
    bentoMineTitle: "挖 Pi",
    bentoMineSubtitle: "点击开始 / 查看状态",
    bentoKycTitle: "KYC 徽章",
    bentoKycVerified: "已验证",
    bentoKycPending: "未验证",
    bentoDappsTitle: "生态系统 DApps",
    bentoDappsSubtitle: "探索 Pi 生态系统",
    linksSectionSubtitle: "官方链接和书签",
    statsSectionTitle: "你的统计",
    settingsPrompt: "选择你想使用的语言",
    reportPlaceholder: "请描述你遇到的问题...",
    reportSubmit: "发送报告",
    reportSubmitting: "发送中...",
    reportSuccess: "已收到你的报告，我们会尽快处理。",
    reportTicketLabel: "报告编号",
    disclaimer: "仅供教育用途，不构成投资建议。",
  },
  fil: {
    greeting: "Kumusta",
    quickActionsLabel: "Mabilis na Aksyon",
    placeholder: "Mag-type ng mensahe...",
    retry: "Kumonekta Muli",
    readyToAssist: "Handang tumulong sa iyo",
    sources: "Mga Pinagmulan",
    thinking: "Nag-iisip",
    pointsLabel: "Puntos",
    noResponse: "Walang sagot mula sa server.",
    tabDashboard: "Home",
    tabChat: "Chat",
    tabMine: "Mine",
    tabHistory: "Kasaysayan",
    tabProfile: "Ako",
    tabLearn: "Matuto",
    learnSubtitle: "Pi Network sa loob ng ilang minuto",
    mainActionsLabel: "Mga Pangunahing Aksyon",
    startChatCta: "Makipag-chat sa AI",
    recentActivity: "Kamakailang Aktibidad",
    noRecentActivity: "Wala pang usapan.",
    viewAll: "Tingnan lahat",
    historyTitle: "Kasaysayan ng Usapan",
    historyEmpty: "Wala pang mensahe. Magsimulang makipag-chat sa AI.",
    profileTitle: "Profile",
    profileRole: "Na-verify na Pi Network Miner",
    statsPoints: "Puntos",
    statsMessages: "Kabuuang Mensahe",
    experienceSectionTitle: "Antas ng Karanasan",
    experienceBeginner: "Baguhan",
    experienceAdvanced: "Advanced",
    experienceBeginnerDesc: "Simple at madaling intindihing sagot",
    experienceAdvancedDesc: "Teknikal at malalimang sagot",
    languageSectionTitle: "Wika",
    languageMenuLabel: "Wika",
    aboutSectionTitle: "Tungkol sa App na Ito",
    linksSectionTitle: "Mga Kapaki-pakinabang na Link",
    linkKyb: "Listahan ng KYB",
    linkSafetyCenter: "Safety Center",
    moreLinksSectionTitle: "Iba pang Link",
    backButton: "Bumalik",
    mockPageNotice: "Ito ay preview na pahina. Pindutin ang button sa ibaba para buksan ang totoong pahina sa bagong tab.",
    onboardingSkip: "Laktawan",
    onboardingNext: "Susunod",
    onboardingStart: "Magsimula",
    onboardingStep1Title: "Maligayang pagdating sa PiFix",
    onboardingStep1Desc: "Ang personal mong AI assistant para sa Pi Network, handang tumulong anumang oras.",
    onboardingStep2Title: "Magtanong ng kahit ano tungkol sa Pi",
    onboardingStep2Desc: "Mining, KYC, KYB, Ecosystem, at iba pang tanong tungkol sa Pi Network.",
    onboardingStep3Title: "Kumita ng puntos habang ginagamit",
    onboardingStep3Desc: "Bawat chat sa AI ay awtomatikong may puntos.",
    mineHeroTitle: "Mag-mine ng Pi",
    mineHeroSubtitle: "24-oras na mining session",
    mineRateLabel: "Mining rate",
    mineTimeRemaining: "Natitirang oras",
    mineBalanceLabel: "Balanse",
    mineStartButton: "Simulan ang Mining",
    mineBoostButton: "Boost",
    mineBoostActive: "Aktibo ang boost",
    mineReferralTitle: "Referral Team",
    mineReferralSubtitle: "Mga miyembro ng iyong team",
    mineSessionEnded: "Tapos na ang session. Pindutin para magsimula ulit.",
    minePerHour: "π/oras",
    mineInProgress: "Nagmi-mine",
    appearanceSectionTitle: "Hitsura",
    themeLight: "Maliwanag",
    themeDark: "Madilim",
    themeSystem: "Ayon sa system",
    categoriesLabel: "Mga Kategorya ng Kaalaman",
    newChat: "Bagong chat",
    closeLabel: "Isara",
    statusOnline: "Handang tumulong",
    errorBadge: "May nangyaring mali",
    aiGreetingMessage: "Paano kita matutulungan sa Pi Network ngayon?",
    balanceTrendLabel: "Tumataas",
    bentoMineTitle: "Mag-mine ng Pi",
    bentoMineSubtitle: "Pindutin para magsimula / tingnan ang status",
    bentoKycTitle: "KYC Badge",
    bentoKycVerified: "Na-verify",
    bentoKycPending: "Hindi pa na-verify",
    bentoDappsSubtitle: "Galugarin ang Pi ecosystem",
    linksSectionSubtitle: "Mga opisyal na link at bookmark",
    statsSectionTitle: "Iyong mga istatistika",
    settingsPrompt: "Piliin ang wikang gusto mong gamitin",
    reportPlaceholder: "Ilarawan ang problemang nararanasan mo...",
    reportSubmit: "Ipadala ang ulat",
    reportSubmitting: "Ipinapadala...",
    reportSuccess: "Natanggap na ang iyong ulat. Susuriin ito ng aming team sa lalong madaling panahon.",
    reportTicketLabel: "Report ID",
    disclaimer: "Para sa edukasyon lamang, hindi payo sa pamumuhunan.",
  },
  id: {
    greeting: "Halo",
    quickActionsLabel: "Aksi Cepat",
    placeholder: "Ketik pesan...",
    retry: "Sambungkan Ulang",
    readyToAssist: "Siap membantu Anda",
    sources: "Sumber",
    thinking: "Berpikir",
    pointsLabel: "Poin",
    noResponse: "Tidak ada respons dari server.",
    tabDashboard: "Beranda",
    tabChat: "Chat",
    tabMine: "Mining",
    tabHistory: "Riwayat",
    tabProfile: "Saya",
    tabLearn: "Belajar",
    learnSubtitle: "Pelajari Pi Network dalam beberapa menit",
    mainActionsLabel: "Aksi Utama",
    startChatCta: "Mulai chat dengan AI",
    recentActivity: "Aktivitas Terbaru",
    noRecentActivity: "Belum ada percakapan.",
    viewAll: "Lihat semua",
    historyTitle: "Riwayat Percakapan",
    historyEmpty: "Belum ada pesan. Mulai chat dengan AI.",
    profileTitle: "Profil",
    profileRole: "Penambang Pi Network Terverifikasi",
    statsPoints: "Poin",
    statsMessages: "Total Pesan",
    experienceSectionTitle: "Tingkat Pengalaman",
    experienceBeginner: "Pemula",
    experienceAdvanced: "Lanjutan",
    experienceBeginnerDesc: "Jawaban sederhana dan mudah dipahami",
    experienceAdvancedDesc: "Jawaban teknis dan mendalam",
    languageSectionTitle: "Bahasa",
    languageMenuLabel: "Bahasa",
    aboutSectionTitle: "Tentang Aplikasi Ini",
    linksSectionTitle: "Tautan Berguna",
    linkKyb: "Daftar KYB",
    linkSafetyCenter: "Pusat Keamanan",
    moreLinksSectionTitle: "Tautan Lainnya",
    backButton: "Kembali",
    mockPageNotice: "Ini halaman pratinjau. Ketuk tombol di bawah untuk membuka halaman asli di tab baru.",
    onboardingSkip: "Lewati",
    onboardingNext: "Berikutnya",
    onboardingStart: "Mulai",
    onboardingStep1Title: "Selamat datang di PiFix",
    onboardingStep1Desc: "Asisten AI pribadi Anda untuk Pi Network, siap membantu kapan saja.",
    onboardingStep2Title: "Tanyakan apa saja tentang Pi",
    onboardingStep2Desc: "Mining, KYC, KYB, Ekosistem, dan pertanyaan lain tentang Pi Network.",
    onboardingStep3Title: "Kumpulkan poin saat menggunakan",
    onboardingStep3Desc: "Setiap chat dengan AI otomatis memberi Anda poin.",
    mineHeroTitle: "Tambang Pi",
    mineHeroSubtitle: "Sesi mining 24 jam",
    mineRateLabel: "Laju mining",
    mineTimeRemaining: "Sisa waktu",
    mineBalanceLabel: "Saldo",
    mineStartButton: "Mulai Mining",
    mineBoostButton: "Boost",
    mineBoostActive: "Boost aktif",
    mineReferralTitle: "Tim Referral",
    mineReferralSubtitle: "Anggota tim Anda",
    mineSessionEnded: "Sesi selesai. Ketuk untuk memulai lagi.",
    minePerHour: "π/jam",
    mineInProgress: "Mining berlangsung",
    appearanceSectionTitle: "Tampilan",
    themeLight: "Terang",
    themeDark: "Gelap",
    themeSystem: "Ikuti sistem",
    categoriesLabel: "Kategori Pengetahuan",
    newChat: "Chat baru",
    closeLabel: "Tutup",
    statusOnline: "Siap membantu",
    errorBadge: "Terjadi kesalahan",
    aiGreetingMessage: "Apa yang bisa saya bantu tentang Pi Network hari ini?",
    balanceTrendLabel: "Naik",
    bentoMineTitle: "Tambang Pi",
    bentoMineSubtitle: "Ketuk untuk mulai / lihat status",
    bentoKycTitle: "Lencana KYC",
    bentoKycVerified: "Terverifikasi",
    bentoKycPending: "Belum terverifikasi",
    bentoDappsTitle: "DApps Ekosistem",
    bentoDappsSubtitle: "Jelajahi ekosistem Pi",
    linksSectionSubtitle: "Tautan resmi & bookmark",
    statsSectionTitle: "Statistik Anda",
    settingsPrompt: "Pilih bahasa yang ingin Anda gunakan",
    reportPlaceholder: "Jelaskan masalah yang Anda alami...",
    reportSubmit: "Kirim laporan",
    reportSubmitting: "Mengirim...",
    reportSuccess: "Laporan Anda sudah diterima. Tim kami akan segera meninjaunya.",
    reportTicketLabel: "ID Laporan",
    disclaimer: "Hanya untuk edukasi, bukan saran investasi.",
  },
  ar: {
    greeting: "مرحباً",
    quickActionsLabel: "إجراءات سريعة",
    placeholder: "اكتب رسالة...",
    retry: "إعادة الاتصال",
    readyToAssist: "جاهز لمساعدتك",
    sources: "المصادر",
    thinking: "جارٍ التفكير",
    pointsLabel: "النقاط",
    noResponse: "لا يوجد رد من الخادم.",
    tabDashboard: "الرئيسية",
    tabChat: "الدردشة",
    tabMine: "التعدين",
    tabHistory: "السجل",
    tabProfile: "حسابي",
    tabLearn: "تعلّم",
    learnSubtitle: "تعرّف على Pi Network في دقائق",
    mainActionsLabel: "الإجراءات الرئيسية",
    startChatCta: "ابدأ الدردشة مع الذكاء الاصطناعي",
    recentActivity: "النشاط الأخير",
    noRecentActivity: "لا توجد محادثات بعد.",
    viewAll: "عرض الكل",
    historyTitle: "سجل المحادثات",
    historyEmpty: "لا توجد رسائل بعد. ابدأ الدردشة مع الذكاء الاصطناعي.",
    profileTitle: "الملف الشخصي",
    profileRole: "معدّن Pi Network موثّق",
    statsPoints: "النقاط",
    statsMessages: "إجمالي الرسائل",
    experienceSectionTitle: "مستوى الخبرة",
    experienceBeginner: "مبتدئ",
    experienceAdvanced: "متقدم",
    experienceBeginnerDesc: "إجابات بسيطة وسهلة الفهم",
    experienceAdvancedDesc: "إجابات تقنية ومفصّلة",
    languageSectionTitle: "اللغة",
    languageMenuLabel: "اللغة",
    aboutSectionTitle: "حول هذا التطبيق",
    linksSectionTitle: "روابط مفيدة",
    linkKyb: "قائمة KYB",
    linkSafetyCenter: "مركز الأمان",
    moreLinksSectionTitle: "روابط إضافية",
    backButton: "رجوع",
    mockPageNotice: "هذه صفحة معاينة. اضغط الزر أدناه لفتح الصفحة الحقيقية في علامة تبويب جديدة.",
    onboardingSkip: "تخطي",
    onboardingNext: "التالي",
    onboardingStart: "ابدأ",
    onboardingStep1Title: "مرحباً بك في PiFix",
    onboardingStep1Desc: "مساعدك الشخصي بالذكاء الاصطناعي لـ Pi Network، جاهز لمساعدتك في أي وقت.",
    onboardingStep2Title: "اسأل أي شيء عن Pi",
    onboardingStep2Desc: "التعدين، KYC، KYB، المنظومة، وأي أسئلة أخرى عن Pi Network.",
    onboardingStep3Title: "اكسب النقاط أثناء الاستخدام",
    onboardingStep3Desc: "كل محادثة مع الذكاء الاصطناعي تمنحك نقاطاً تلقائياً.",
    mineHeroTitle: "تعدين Pi",
    mineHeroSubtitle: "جلسة تعدين مدتها 24 ساعة",
    mineRateLabel: "معدل التعدين",
    mineTimeRemaining: "الوقت المتبقي",
    mineBalanceLabel: "الرصيد",
    mineStartButton: "ابدأ التعدين",
    mineBoostButton: "تعزيز",
    mineBoostActive: "التعزيز نشط",
    mineReferralTitle: "فريق الإحالة",
    mineReferralSubtitle: "أعضاء فريقك",
    mineSessionEnded: "انتهت الجلسة. اضغط للبدء من جديد.",
    minePerHour: "π/ساعة",
    mineInProgress: "التعدين جارٍ",
    appearanceSectionTitle: "المظهر",
    themeLight: "فاتح",
    themeDark: "داكن",
    themeSystem: "حسب النظام",
    categoriesLabel: "فئات المعرفة",
    newChat: "محادثة جديدة",
    closeLabel: "إغلاق",
    statusOnline: "جاهز للمساعدة",
    errorBadge: "حدث خطأ ما",
    aiGreetingMessage: "كيف يمكنني مساعدتك في Pi Network اليوم؟",
    balanceTrendLabel: "في ارتفاع",
    bentoMineTitle: "تعدين Pi",
    bentoMineSubtitle: "اضغط للبدء / عرض الحالة",
    bentoKycTitle: "شارة KYC",
    bentoKycVerified: "موثّق",
    bentoKycPending: "غير موثّق",
    bentoDappsTitle: "تطبيقات DApps",
    bentoDappsSubtitle: "استكشف منظومة Pi",
    linksSectionSubtitle: "الروابط الرسمية والإشارات المرجعية",
    statsSectionTitle: "إحصاءاتك",
    settingsPrompt: "اختر اللغة التي تريد استخدامها",
    reportPlaceholder: "صف المشكلة التي تواجهها...",
    reportSubmit: "إرسال البلاغ",
    reportSubmitting: "جارٍ الإرسال...",
    reportSuccess: "تم استلام بلاغك. سيراجعه فريقنا في أقرب وقت.",
    reportTicketLabel: "رقم البلاغ",
    disclaimer: "للأغراض التعليمية فقط، وليس نصيحة استثمارية.",
  },
  hi: {
    greeting: "नमस्ते",
    quickActionsLabel: "त्वरित कार्य",
    placeholder: "संदेश लिखें...",
    retry: "फिर से कनेक्ट करें",
    readyToAssist: "आपकी सहायता के लिए तैयार",
    sources: "स्रोत",
    thinking: "सोच रहा है",
    pointsLabel: "अंक",
    noResponse: "सर्वर से कोई उत्तर नहीं मिला।",
    tabDashboard: "होम",
    tabChat: "चैट",
    tabMine: "माइन",
    tabHistory: "इतिहास",
    tabProfile: "मैं",
    tabLearn: "सीखें",
    learnSubtitle: "कुछ ही मिनटों में Pi Network सीखें",
    mainActionsLabel: "मुख्य कार्य",
    startChatCta: "AI से चैट शुरू करें",
    recentActivity: "हाल की गतिविधि",
    noRecentActivity: "अभी कोई बातचीत नहीं है।",
    viewAll: "सभी देखें",
    historyTitle: "बातचीत का इतिहास",
    historyEmpty: "अभी कोई संदेश नहीं है। AI से चैट शुरू करें।",
    profileTitle: "प्रोफ़ाइल",
    profileRole: "सत्यापित Pi Network माइनर",
    statsPoints: "अंक",
    statsMessages: "कुल संदेश",
    experienceSectionTitle: "अनुभव स्तर",
    experienceBeginner: "शुरुआती",
    experienceAdvanced: "उन्नत",
    experienceBeginnerDesc: "सरल और आसान भाषा में उत्तर",
    experienceAdvancedDesc: "तकनीकी और विस्तृत उत्तर",
    languageSectionTitle: "भाषा",
    languageMenuLabel: "भाषा",
    aboutSectionTitle: "इस ऐप के बारे में",
    linksSectionTitle: "उपयोगी लिंक",
    linkKyb: "KYB सूची",
    linkSafetyCenter: "सुरक्षा केंद्र",
    moreLinksSectionTitle: "और लिंक",
    backButton: "वापस",
    mockPageNotice: "यह एक प्रीव्यू पेज है। असली पेज नए टैब में खोलने के लिए नीचे दिया बटन दबाएँ।",
    onboardingSkip: "छोड़ें",
    onboardingNext: "आगे",
    onboardingStart: "शुरू करें",
    onboardingStep1Title: "PiFix में आपका स्वागत है",
    onboardingStep1Desc: "Pi Network के लिए आपका निजी AI सहायक, हर समय मदद के लिए तैयार।",
    onboardingStep2Title: "Pi के बारे में कुछ भी पूछें",
    onboardingStep2Desc: "माइनिंग, KYC, KYB, इकोसिस्टम और Pi Network से जुड़े अन्य प्रश्न।",
    onboardingStep3Title: "उपयोग के साथ अंक कमाएँ",
    onboardingStep3Desc: "AI के साथ हर चैट पर आपको अपने-आप अंक मिलते हैं।",
    mineHeroTitle: "Pi माइन करें",
    mineHeroSubtitle: "24 घंटे का माइनिंग सत्र",
    mineRateLabel: "माइनिंग दर",
    mineTimeRemaining: "शेष समय",
    mineBalanceLabel: "बैलेंस",
    mineStartButton: "माइनिंग शुरू करें",
    mineBoostButton: "बूस्ट",
    mineBoostActive: "बूस्ट चालू है",
    mineReferralTitle: "रेफरल टीम",
    mineReferralSubtitle: "आपकी टीम के सदस्य",
    mineSessionEnded: "सत्र पूरा हुआ। फिर से शुरू करने के लिए दबाएँ।",
    minePerHour: "π/घंटा",
    mineInProgress: "माइनिंग जारी है",
    appearanceSectionTitle: "दिखावट",
    themeLight: "हल्का",
    themeDark: "गहरा",
    themeSystem: "सिस्टम के अनुसार",
    categoriesLabel: "ज्ञान श्रेणियाँ",
    newChat: "नई चैट",
    closeLabel: "बंद करें",
    statusOnline: "मदद के लिए तैयार",
    errorBadge: "कुछ गलत हो गया",
    aiGreetingMessage: "आज मैं Pi Network के बारे में आपकी कैसे मदद कर सकता हूँ?",
    balanceTrendLabel: "बढ़ रहा है",
    bentoMineTitle: "Pi माइन करें",
    bentoMineSubtitle: "शुरू करने / स्थिति देखने के लिए दबाएँ",
    bentoKycTitle: "KYC बैज",
    bentoKycVerified: "सत्यापित",
    bentoKycPending: "सत्यापित नहीं",
    bentoDappsTitle: "इकोसिस्टम DApps",
    bentoDappsSubtitle: "Pi इकोसिस्टम देखें",
    linksSectionSubtitle: "आधिकारिक लिंक और बुकमार्क",
    statsSectionTitle: "आपके आँकड़े",
    settingsPrompt: "वह भाषा चुनें जिसका आप उपयोग करना चाहते हैं",
    reportPlaceholder: "जो समस्या आ रही है उसका वर्णन करें...",
    reportSubmit: "रिपोर्ट भेजें",
    reportSubmitting: "भेजा जा रहा है...",
    reportSuccess: "आपकी रिपोर्ट मिल गई है। हमारी टीम जल्द से जल्द इसकी समीक्षा करेगी।",
    reportTicketLabel: "रिपोर्ट आईडी",
    disclaimer: "केवल शिक्षा के लिए, निवेश सलाह नहीं।",
  },
  ru: {
    greeting: "Здравствуйте",
    quickActionsLabel: "Быстрые действия",
    placeholder: "Введите сообщение...",
    retry: "Подключиться снова",
    readyToAssist: "Готов помочь вам",
    sources: "Источники",
    thinking: "Думаю",
    pointsLabel: "Баллы",
    noResponse: "Нет ответа от сервера.",
    tabDashboard: "Главная",
    tabChat: "Чат",
    tabMine: "Майнинг",
    tabHistory: "История",
    tabProfile: "Я",
    tabLearn: "Учёба",
    learnSubtitle: "Pi Network за несколько минут",
    mainActionsLabel: "Основные действия",
    startChatCta: "Начать чат с ИИ",
    recentActivity: "Недавняя активность",
    noRecentActivity: "Пока нет разговоров.",
    viewAll: "Показать все",
    historyTitle: "История разговоров",
    historyEmpty: "Пока нет сообщений. Начните чат с ИИ.",
    profileTitle: "Профиль",
    profileRole: "Проверенный майнер Pi Network",
    statsPoints: "Баллы",
    statsMessages: "Всего сообщений",
    experienceSectionTitle: "Уровень опыта",
    experienceBeginner: "Новичок",
    experienceAdvanced: "Продвинутый",
    experienceBeginnerDesc: "Простые и понятные ответы",
    experienceAdvancedDesc: "Технические и подробные ответы",
    languageSectionTitle: "Язык",
    languageMenuLabel: "Язык",
    aboutSectionTitle: "Об этом приложении",
    linksSectionTitle: "Полезные ссылки",
    linkKyb: "Список KYB",
    linkSafetyCenter: "Центр безопасности",
    moreLinksSectionTitle: "Другие ссылки",
    backButton: "Назад",
    mockPageNotice: "Это страница предпросмотра. Нажмите кнопку ниже, чтобы открыть настоящую страницу в новой вкладке.",
    onboardingSkip: "Пропустить",
    onboardingNext: "Далее",
    onboardingStart: "Начать",
    onboardingStep1Title: "Добро пожаловать в PiFix",
    onboardingStep1Desc: "Ваш личный ИИ-помощник по Pi Network, всегда готовый помочь.",
    onboardingStep2Title: "Спрашивайте что угодно о Pi",
    onboardingStep2Desc: "Майнинг, KYC, KYB, экосистема и другие вопросы о Pi Network.",
    onboardingStep3Title: "Получайте баллы за использование",
    onboardingStep3Desc: "Каждый чат с ИИ автоматически приносит вам баллы.",
    mineHeroTitle: "Майнинг Pi",
    mineHeroSubtitle: "24-часовая сессия майнинга",
    mineRateLabel: "Скорость майнинга",
    mineTimeRemaining: "Осталось времени",
    mineBalanceLabel: "Баланс",
    mineStartButton: "Начать майнинг",
    mineBoostButton: "Буст",
    mineBoostActive: "Буст активен",
    mineReferralTitle: "Реферальная команда",
    mineReferralSubtitle: "Участники вашей команды",
    mineSessionEnded: "Сессия завершена. Нажмите, чтобы начать снова.",
    minePerHour: "π/ч",
    mineInProgress: "Майнинг идёт",
    appearanceSectionTitle: "Оформление",
    themeLight: "Светлая",
    themeDark: "Тёмная",
    themeSystem: "Как в системе",
    categoriesLabel: "Категории знаний",
    newChat: "Новый чат",
    closeLabel: "Закрыть",
    statusOnline: "Готов помочь",
    errorBadge: "Что-то пошло не так",
    aiGreetingMessage: "Чем я могу помочь вам с Pi Network сегодня?",
    balanceTrendLabel: "Растёт",
    bentoMineTitle: "Майнинг Pi",
    bentoMineSubtitle: "Нажмите, чтобы начать / посмотреть статус",
    bentoKycTitle: "Значок KYC",
    bentoKycVerified: "Подтверждено",
    bentoKycPending: "Не подтверждено",
    bentoDappsTitle: "DApps экосистемы",
    bentoDappsSubtitle: "Изучите экосистему Pi",
    linksSectionSubtitle: "Официальные ссылки и закладки",
    statsSectionTitle: "Ваша статистика",
    settingsPrompt: "Выберите язык, который хотите использовать",
    reportPlaceholder: "Опишите возникшую проблему...",
    reportSubmit: "Отправить отчёт",
    reportSubmitting: "Отправка...",
    reportSuccess: "Ваш отчёт получен. Наша команда рассмотрит его как можно скорее.",
    reportTicketLabel: "Номер отчёта",
    disclaimer: "Только для образования, не является инвестиционным советом.",
  },
}

export const TRANSLATIONS: Record<AppLanguage, Partial<Dictionary>> = {
  ...CORE_TRANSLATIONS,
  ...EXTRA_TRANSLATIONS,
}

// Looks up a UI string. The `language` argument is the screen's content
// language; when the active UI language is one of the extra languages that
// maps onto it (e.g. Chinese -> "en"), the active language wins. Missing
// keys always fall back to English, so a string can never render empty.
export function t(language: Language, key: keyof Dictionary): string {
  const effective = contentLang(activeLanguage) === language ? activeLanguage : language
  return TRANSLATIONS[effective]?.[key] ?? CORE_TRANSLATIONS.en[key] ?? ""
}
